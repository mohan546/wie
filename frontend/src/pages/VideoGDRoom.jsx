import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from '../api/axios';
import {
    Video,
    VideoOff,
    Mic,
    MicOff,
    PhoneOff,
    Users,
    MessageSquare,
    Settings,
    Maximize2,
    Minimize2
} from 'lucide-react';

// ICE servers for WebRTC (using free STUN servers)
const ICE_SERVERS = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
    ]
};

function VideoGDRoom() {
    const { id: roomId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { socket, isConnected } = useSocket();

    // Room state
    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Media state
    const [localStream, setLocalStream] = useState(null);
    const [isVideoEnabled, setIsVideoEnabled] = useState(true);
    const [isAudioEnabled, setIsAudioEnabled] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Peers state
    const [peers, setPeers] = useState({}); // { odId: { stream, username, videoEnabled, audioEnabled } }
    const peerConnectionsRef = useRef({}); // { odId: RTCPeerConnection }

    // Refs
    const localVideoRef = useRef(null);
    const containerRef = useRef(null);

    // Fetch room details
    useEffect(() => {
        const fetchRoom = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`/gd/${roomId}`);
                if (response.data.success) {
                    setRoom(response.data.room);
                } else {
                    setError('Room not found');
                }
            } catch (err) {
                console.error('Error fetching room:', err);
                setError('Failed to load room');
            } finally {
                setLoading(false);
            }
        };

        fetchRoom();
    }, [roomId]);

    // Initialize local media stream
    useEffect(() => {
        const initMedia = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                });
                setLocalStream(stream);

                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error('Error accessing media devices:', err);
                setError('Could not access camera/microphone. Please check permissions.');
            }
        };

        initMedia();

        return () => {
            // Cleanup: stop all tracks
            if (localStream) {
                localStream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    // Create peer connection for a user
    const createPeerConnection = useCallback((userId) => {
        if (peerConnectionsRef.current[userId]) {
            return peerConnectionsRef.current[userId];
        }

        const pc = new RTCPeerConnection(ICE_SERVERS);

        // Add local tracks
        if (localStream) {
            localStream.getTracks().forEach(track => {
                pc.addTrack(track, localStream);
            });
        }

        // Handle ICE candidates
        pc.onicecandidate = (event) => {
            if (event.candidate && socket) {
                socket.emit('gd:ice-candidate', {
                    roomId,
                    targetUserId: userId,
                    candidate: event.candidate
                });
            }
        };

        // Handle remote stream
        pc.ontrack = (event) => {
            const [remoteStream] = event.streams;
            setPeers(prev => ({
                ...prev,
                [userId]: {
                    ...prev[userId],
                    stream: remoteStream
                }
            }));
        };

        // Handle connection state changes
        pc.onconnectionstatechange = () => {
            console.log(`Connection state with ${userId}:`, pc.connectionState);
            if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
                // Handle reconnection if needed
            }
        };

        peerConnectionsRef.current[userId] = pc;
        return pc;
    }, [localStream, socket, roomId]);

    // Handle incoming offer
    const handleOffer = useCallback(async ({ fromUserId, offer }) => {
        console.log('Received offer from:', fromUserId);
        const pc = createPeerConnection(fromUserId);

        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.emit('gd:answer', {
            roomId,
            targetUserId: fromUserId,
            answer
        });
    }, [createPeerConnection, socket, roomId]);

    // Handle incoming answer
    const handleAnswer = useCallback(async ({ fromUserId, answer }) => {
        console.log('Received answer from:', fromUserId);
        const pc = peerConnectionsRef.current[fromUserId];
        if (pc) {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
        }
    }, []);

    // Handle incoming ICE candidate
    const handleIceCandidate = useCallback(async ({ fromUserId, candidate }) => {
        const pc = peerConnectionsRef.current[fromUserId];
        if (pc && candidate) {
            try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (err) {
                console.error('Error adding ICE candidate:', err);
            }
        }
    }, []);

    // Handle new user joining
    const handleUserJoined = useCallback(async ({ userId }) => {
        console.log('User joined:', userId);

        // Add to peers list
        setPeers(prev => ({
            ...prev,
            [userId]: { stream: null, videoEnabled: true, audioEnabled: true }
        }));

        // Create offer for the new user
        const pc = createPeerConnection(userId);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        socket.emit('gd:offer', {
            roomId,
            targetUserId: userId,
            offer
        });
    }, [createPeerConnection, socket, roomId]);

    // Handle user leaving
    const handleUserLeft = useCallback(({ userId }) => {
        console.log('User left:', userId);

        // Close peer connection
        if (peerConnectionsRef.current[userId]) {
            peerConnectionsRef.current[userId].close();
            delete peerConnectionsRef.current[userId];
        }

        // Remove from peers list
        setPeers(prev => {
            const newPeers = { ...prev };
            delete newPeers[userId];
            return newPeers;
        });
    }, []);

    // Handle media toggle from other users
    const handleMediaToggled = useCallback(({ userId, mediaType, enabled }) => {
        setPeers(prev => ({
            ...prev,
            [userId]: {
                ...prev[userId],
                [`${mediaType}Enabled`]: enabled
            }
        }));
    }, []);

    // Socket event listeners
    useEffect(() => {
        if (!socket || !isConnected || !localStream) return;

        // Join the room
        socket.emit('gd:join-room', { roomId });

        // Set up event listeners
        socket.on('gd:user-joined', handleUserJoined);
        socket.on('gd:user-left', handleUserLeft);
        socket.on('gd:offer', handleOffer);
        socket.on('gd:answer', handleAnswer);
        socket.on('gd:ice-candidate', handleIceCandidate);
        socket.on('gd:media-toggled', handleMediaToggled);

        return () => {
            // Cleanup
            socket.emit('gd:leave-room', { roomId });
            socket.off('gd:user-joined', handleUserJoined);
            socket.off('gd:user-left', handleUserLeft);
            socket.off('gd:offer', handleOffer);
            socket.off('gd:answer', handleAnswer);
            socket.off('gd:ice-candidate', handleIceCandidate);
            socket.off('gd:media-toggled', handleMediaToggled);

            // Close all peer connections
            Object.values(peerConnectionsRef.current).forEach(pc => pc.close());
            peerConnectionsRef.current = {};
        };
    }, [socket, isConnected, localStream, roomId, handleUserJoined, handleUserLeft, handleOffer, handleAnswer, handleIceCandidate, handleMediaToggled]);

    // Toggle video
    const toggleVideo = () => {
        if (localStream) {
            const videoTrack = localStream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsVideoEnabled(videoTrack.enabled);

                if (socket) {
                    socket.emit('gd:toggle-media', {
                        roomId,
                        mediaType: 'video',
                        enabled: videoTrack.enabled
                    });
                }
            }
        }
    };

    // Toggle audio
    const toggleAudio = () => {
        if (localStream) {
            const audioTrack = localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsAudioEnabled(audioTrack.enabled);

                if (socket) {
                    socket.emit('gd:toggle-media', {
                        roomId,
                        mediaType: 'audio',
                        enabled: audioTrack.enabled
                    });
                }
            }
        }
    };

    // Leave room
    const leaveRoom = () => {
        // Stop local stream
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
        }

        // Navigate back
        navigate(-1);
    };

    // Toggle fullscreen
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            containerRef.current?.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    // Calculate grid layout based on peer count
    const getPeerCount = () => Object.keys(peers).length + 1; // +1 for local
    const getGridClass = () => {
        const count = getPeerCount();
        if (count <= 1) return 'grid-cols-1';
        if (count <= 2) return 'grid-cols-2';
        if (count <= 4) return 'grid-cols-2';
        if (count <= 6) return 'grid-cols-3';
        return 'grid-cols-4';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-400 text-xl mb-4">{error}</p>
                    <button
                        onClick={() => navigate(-1)}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="min-h-screen bg-gray-900 flex flex-col">
            {/* Header */}
            <div className="h-16 bg-gray-800 flex items-center justify-between px-6 border-b border-gray-700">
                <div className="flex items-center gap-4">
                    <h1 className="text-white font-semibold text-lg">{room?.topic || 'Group Discussion'}</h1>
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <Users size={16} />
                        <span>{getPeerCount()} participants</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={toggleFullscreen}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                    >
                        {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                    </button>
                </div>
            </div>

            {/* Video Grid */}
            <div className="flex-1 p-4 overflow-hidden">
                <div className={`grid ${getGridClass()} gap-4 h-full`}>
                    {/* Local Video */}
                    <div className="relative bg-gray-800 rounded-xl overflow-hidden aspect-video">
                        <video
                            ref={localVideoRef}
                            autoPlay
                            muted
                            playsInline
                            className={`w-full h-full object-cover ${!isVideoEnabled ? 'hidden' : ''}`}
                        />
                        {!isVideoEnabled && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
                                <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
                                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                                </div>
                            </div>
                        )}
                        <div className="absolute bottom-3 left-3 flex items-center gap-2">
                            <span className="px-3 py-1 bg-black/50 text-white text-sm rounded-full">
                                You {!isAudioEnabled && '(Muted)'}
                            </span>
                        </div>
                    </div>

                    {/* Remote Videos */}
                    {Object.entries(peers).map(([odId, peer]) => (
                        <div key={odId} className="relative bg-gray-800 rounded-xl overflow-hidden aspect-video">
                            {peer.stream ? (
                                <video
                                    autoPlay
                                    playsInline
                                    ref={(el) => {
                                        if (el && peer.stream) {
                                            el.srcObject = peer.stream;
                                        }
                                    }}
                                    className={`w-full h-full object-cover ${!peer.videoEnabled ? 'hidden' : ''}`}
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
                                    <div className="animate-pulse text-gray-400">Connecting...</div>
                                </div>
                            )}
                            {peer.stream && !peer.videoEnabled && (
                                <div className="absolute inset-0 flex items-center justify-center bg-gray-700">
                                    <div className="w-20 h-20 rounded-full bg-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                                        P
                                    </div>
                                </div>
                            )}
                            <div className="absolute bottom-3 left-3 flex items-center gap-2">
                                <span className="px-3 py-1 bg-black/50 text-white text-sm rounded-full">
                                    Participant {!peer.audioEnabled && '(Muted)'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Controls */}
            <div className="h-20 bg-gray-800 flex items-center justify-center gap-4 border-t border-gray-700">
                <button
                    onClick={toggleAudio}
                    className={`p-4 rounded-full transition-colors ${isAudioEnabled
                            ? 'bg-gray-700 text-white hover:bg-gray-600'
                            : 'bg-red-500 text-white hover:bg-red-600'
                        }`}
                    title={isAudioEnabled ? 'Mute' : 'Unmute'}
                >
                    {isAudioEnabled ? <Mic size={24} /> : <MicOff size={24} />}
                </button>

                <button
                    onClick={toggleVideo}
                    className={`p-4 rounded-full transition-colors ${isVideoEnabled
                            ? 'bg-gray-700 text-white hover:bg-gray-600'
                            : 'bg-red-500 text-white hover:bg-red-600'
                        }`}
                    title={isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
                >
                    {isVideoEnabled ? <Video size={24} /> : <VideoOff size={24} />}
                </button>

                <button
                    onClick={leaveRoom}
                    className="p-4 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors"
                    title="Leave room"
                >
                    <PhoneOff size={24} />
                </button>
            </div>
        </div>
    );
}

export default VideoGDRoom;
