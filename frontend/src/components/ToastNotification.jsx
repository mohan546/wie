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

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      removeToast(toastId);
    }, 5000);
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
      default:
        return '🔔';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-50 dark:bg-red-900/20';
      case 'low':
        return 'border-l-gray-400 bg-gray-50 dark:bg-gray-800';
      default:
        return 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/20';
    }
  };

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => handleToastClick(toast)}
          className={`
            border-l-4 rounded-lg shadow-lg p-4 cursor-pointer
            transform transition-all duration-300 ease-in-out
            hover:scale-105 hover:shadow-xl
            ${getPriorityColor(toast.priority)}
          `}
          style={{
            animation: 'slideInRight 0.3s ease-out'
          }}
        >
          <div className="flex items-start space-x-3">
            <div className="text-2xl flex-shrink-0">
              {getIconByType(toast.type)}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                {toast.title}
              </h4>
              <p className="text-xs text-gray-700 dark:text-gray-300 line-clamp-2">
                {toast.message}
              </p>
              {toast.messagePreview && (
                <p className="text-xs text-gray-600 dark:text-gray-400 italic mt-1">
                  "{toast.messagePreview}"
                </p>
              )}
              {toast.sender && (
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  From: {toast.sender.name || toast.sender.username}
                </p>
              )}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeToast(toast.id);
              }}
              className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      ))}

      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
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
