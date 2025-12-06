import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../api/axios';
import toast from '../utils/toast';
import prompt from '../utils/prompt';

const Messages = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [pitchDetails, setPitchDetails] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (userId) {
      openConversation(userId);
    }
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Listen for real-time messages via Socket.IO
  useEffect(() => {
    if (!socket || !activeConversation) return;

    const handleNewMessage = (messageData) => {
      // Only add message if it's part of the active conversation
      if (messageData.sender._id === activeConversation.otherUser._id || 
          messageData.sender === activeConversation.otherUser._id) {
        setMessages(prev => [...prev, messageData]);
        scrollToBottom();
      }
    };

    socket.on('message:new', handleNewMessage);

    return () => {
      socket.off('message:new', handleNewMessage);
    };
  }, [socket, activeConversation]);

  useEffect(() => {
    if (activeConversation) {
      // Mark related notifications as read when opening conversation
      markNotificationsAsRead(activeConversation.otherUser._id);
    }
  }, [activeConversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const markNotificationsAsRead = async (senderId) => {
    try {
      await api.put('/notifications/read-related', {
        senderId,
        type: 'message'
      });
      console.log('✅ Marked message notifications as read');
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await api.get('/messages/conversations');
      if (response.data.success) {
        setConversations(response.data.data);
      }
    } catch (error) {
      console.error('Fetch conversations error:', error);
    }
  };

  const openConversation = async (otherUserId) => {
    try {
      setLoading(true);
      
      // Fetch user details
      const userResponse = await api.get(`/users/search-experts?searchTerm=`);
      const allUsers = [
        ...(userResponse.data.experts || []),
      ];
      
      // Try to find user in different endpoints
      let otherUser = null;
      try {
        const vcResponse = await api.get(`/users/search-vcs`);
        allUsers.push(...(vcResponse.data.vcs || []));
      } catch (e) {}
      
      try {
        const startupResponse = await api.get(`/users/search-startups`);
        allUsers.push(...(startupResponse.data.startups || []));
      } catch (e) {}
      
      otherUser = allUsers.find(u => u._id === otherUserId);
      
      if (!otherUser) {
        // Fallback: create minimal user object
        otherUser = {
          _id: otherUserId,
          username: 'User',
          role: 'user'
        };
      }

      setActiveConversation({ otherUser });
      fetchMessages(otherUserId);
      
      // Check for pitch requests if user is VC or startup
      if (user.role === 'vc' || user.role === 'startup') {
        fetchPitchDetails(otherUserId);
      }
    } catch (error) {
      console.error('Open conversation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId, silent = false) => {
    try {
      const response = await api.get(`/messages/conversation/${otherUserId}`);
      if (response.data.success) {
        setMessages(response.data.data);
      }
    } catch (error) {
      if (!silent) {
        console.error('Fetch messages error:', error);
      }
    }
  };

  const fetchPitchDetails = async (otherUserId) => {
    try {
      const response = await api.get('/pitches');
      if (response.data.success) {
        const relevantPitch = response.data.data.find(p => 
          (p.startup._id === otherUserId || p.vc._id === otherUserId)
        );
        if (relevantPitch) {
          setPitchDetails(relevantPitch);
        }
      }
    } catch (error) {
      console.error('Fetch pitch details error:', error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !activeConversation) return;

    try {
      const response = await api.post('/messages', {
        recipient: activeConversation.otherUser._id,
        content: newMessage,
        messageType: 'text'
      });

      if (response.data.success) {
        setMessages([...messages, response.data.data]);
        setNewMessage('');
        scrollToBottom();
      }
    } catch (error) {
      console.error('Send message error:', error);
      toast.error('Failed to send message. Please try again.');
    }
  };

  const sendFundingOffer = async () => {
    const amount = await prompt.number(
      'Enter Funding Amount',
      'Please enter the funding amount you wish to offer:',
      'e.g., 100000'
    );
    if (!amount) return;

    const terms = await prompt.textarea(
      'Enter Funding Terms',
      'Please specify the terms and conditions of this funding:',
      'e.g., Equity stake, milestones, timeline...'
    );
    if (!terms) return;

    try {
      // Update pitch status
      if (pitchDetails) {
        await api.put(`/pitches/${pitchDetails._id}/status`, {
          status: 'approved',
          fundingOffered: parseFloat(amount),
          terms,
          vcResponse: `Approved with funding of $${amount}`
        });
      }

      // Send message
      await api.post('/messages', {
        recipient: activeConversation.otherUser._id,
        content: `Funding offer: $${amount}\nTerms: ${terms}`,
        messageType: 'funding_offer',
        metadata: { amount, terms }
      });

      toast.success('Funding offer sent successfully! 💰');
      fetchMessages(activeConversation.otherUser._id);
      fetchPitchDetails(activeConversation.otherUser._id);
    } catch (error) {
      console.error('Send funding offer error:', error);
      toast.error('Failed to send funding offer');
    }
  };

  const rejectPitch = async () => {
    if (!pitchDetails) return;
    
    const reason = await prompt.textarea(
      'Reject Pitch',
      'Please provide a reason for rejection (optional):',
      'e.g., Not aligned with our investment strategy...'
    );

    try {
      await api.put(`/pitches/${pitchDetails._id}/status`, {
        status: 'rejected',
        vcResponse: reason || 'Pitch declined'
      });

      toast.info('Pitch rejected');
      fetchPitchDetails(activeConversation.otherUser._id);
    } catch (error) {
      console.error('Reject pitch error:', error);
      toast.error('Failed to reject pitch');
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Conversations List */}
      <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Messages</h2>
            <button
              onClick={() => navigate(-1)}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <p>No conversations yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {conversations.map((conv) => (
                <div
                  key={conv.conversationId}
                  onClick={() => openConversation(conv.otherUser._id)}
                  className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors ${
                    activeConversation?.otherUser._id === conv.otherUser._id
                      ? 'bg-blue-50 dark:bg-blue-900/20'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {conv.otherUser.username[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {conv.otherUser.username}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="px-2 py-1 text-xs font-bold text-white bg-blue-600 rounded-full">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                        {conv.otherUser.role}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate mt-1">
                        {conv.lastMessage.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  {activeConversation.otherUser.username[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {activeConversation.otherUser.username}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                    {activeConversation.otherUser.role}
                  </p>
                </div>
              </div>

              {/* VC Actions */}
              {user.role === 'vc' && pitchDetails && pitchDetails.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    onClick={sendFundingOffer}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                  >
                    💰 Send Funds
                  </button>
                  <button
                    onClick={rejectPitch}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>

            {/* Pitch Details (if exists) */}
            {pitchDetails && (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800">
                <p className="text-sm font-medium text-yellow-900 dark:text-yellow-200">
                  💼 Pitch Request: ${pitchDetails.amountRequested.toLocaleString()} - 
                  <span className={`ml-2 px-2 py-1 rounded text-xs ${
                    pitchDetails.status === 'approved' ? 'bg-green-100 text-green-800' :
                    pitchDetails.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {pitchDetails.status}
                  </span>
                </p>
                <p className="text-xs text-yellow-800 dark:text-yellow-300 mt-1">
                  {pitchDetails.briefDescription}
                </p>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`flex ${msg.sender._id === user._id ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.sender._id === user._id
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                    }`}
                  >
                    {msg.messageType === 'funding_offer' && (
                      <div className="mb-2">
                        <p className="font-bold">💰 Funding Offer</p>
                      </div>
                    )}
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        msg.sender._id === user._id
                          ? 'text-blue-200'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {formatTime(msg.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={sendMessage} className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <svg className="w-24 h-24 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p>Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
