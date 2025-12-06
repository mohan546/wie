import React, { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { useNavigate } from 'react-router-dom';

const ToastNotification = () => {
  const [toasts, setToasts] = useState([]);
  const { notifications } = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    if (notifications.length > 0) {
      const latestNotification = notifications[0];
      addToast(latestNotification);
    }
  }, [notifications]);

  const addToast = (notification) => {
    const toastId = Date.now();
    const newToast = {
      id: toastId,
      ...notification
    };

    setToasts(prev => [...prev, newToast]);

    // Auto-dismiss after 6 seconds
    setTimeout(() => {
      removeToast(toastId);
    }, 6000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const handleToastClick = (toast) => {
    if (toast.actionUrl) {
      navigate(toast.actionUrl);
    }
    removeToast(toast.id);
  };

  const getIconByType = (type) => {
    switch (type) {
      case 'pitch_request':
        return '🚀';
      case 'message':
        return '💬';
      case 'work_assigned':
        return '📋';
      case 'work_submitted':
        return '✅';
      case 'work_completed':
        return '🎉';
      case 'funding_approved':
        return '💰';
      case 'funding_rejected':
        return '📉';
      case 'new_work_posted':
        return '💼';
      default:
        return '🔔';
    }
  };

  const getGradientByType = (type) => {
    switch (type) {
      case 'pitch_request':
      case 'new_work_posted':
        return 'from-indigo-500 to-purple-600';
      case 'message':
        return 'from-blue-500 to-cyan-600';
      case 'work_assigned':
      case 'work_submitted':
        return 'from-amber-500 to-orange-600';
      case 'work_completed':
      case 'funding_approved':
        return 'from-emerald-500 to-green-600';
      case 'funding_rejected':
        return 'from-red-500 to-rose-600';
      default:
        return 'from-gray-500 to-slate-600';
    }
  };

  return (
    <div className="fixed top-20 right-6 z-[9999] flex flex-col gap-3 pointer-events-none max-w-md">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => handleToastClick(toast)}
          className="pointer-events-auto transform transition-all duration-300 ease-out hover:scale-[1.02] cursor-pointer"
          style={{
            animation: 'slideInRight 0.3s ease-out'
          }}
        >
          <div className={`bg-gradient-to-r ${getGradientByType(toast.type)} shadow-2xl rounded-[14px] p-4 backdrop-blur-sm border border-white/20`}>
            <div className="flex items-start gap-3">
              <div className="bg-white/20 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">{getIconByType(toast.type)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-white font-semibold text-sm mb-1">
                  {toast.title}
                </h4>
                <p className="text-white/90 text-xs leading-relaxed line-clamp-2">
                  {toast.message}
                </p>
                {toast.messagePreview && (
                  <p className="text-white/70 text-xs italic mt-1 line-clamp-1">
                    "{toast.messagePreview}"
                  </p>
                )}
                {toast.sender && (
                  <p className="text-white/60 text-xs mt-1">
                    From: {toast.sender.name || toast.sender.username}
                  </p>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeToast(toast.id);
                }}
                className="flex-shrink-0 text-white/80 hover:text-white transition-colors hover:bg-white/10 rounded-full p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ))}

      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(120%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default ToastNotification;
