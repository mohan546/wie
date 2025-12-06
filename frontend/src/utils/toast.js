// Modern Toast Notification Utility
// Provides beautiful, animated toast notifications to replace basic alerts

const createToastContainer = () => {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed top-20 right-6 z-[9999] flex flex-col gap-3 pointer-events-none';
    container.style.maxWidth = '420px';
    document.body.appendChild(container);
  }
  return container;
};

const getToastStyles = (type) => {
  const styles = {
    success: {
      gradient: 'from-emerald-500 to-green-600',
      icon: '✓',
      iconBg: 'bg-white/20',
      shadow: 'shadow-emerald-500/50',
    },
    error: {
      gradient: 'from-red-500 to-rose-600',
      icon: '✕',
      iconBg: 'bg-white/20',
      shadow: 'shadow-red-500/50',
    },
    warning: {
      gradient: 'from-amber-500 to-orange-600',
      icon: '⚠',
      iconBg: 'bg-white/20',
      shadow: 'shadow-amber-500/50',
    },
    info: {
      gradient: 'from-blue-500 to-indigo-600',
      icon: 'ℹ',
      iconBg: 'bg-white/20',
      shadow: 'shadow-blue-500/50',
    },
  };
  return styles[type] || styles.info;
};

export const toast = {
  success: (message, duration = 4000) => showToast(message, 'success', duration),
  error: (message, duration = 5000) => showToast(message, 'error', duration),
  warning: (message, duration = 4500) => showToast(message, 'warning', duration),
  info: (message, duration = 4000) => showToast(message, 'info', duration),
};

const showToast = (message, type = 'info', duration = 4000) => {
  const container = createToastContainer();
  const style = getToastStyles(type);
  const toastId = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const toast = document.createElement('div');
  toast.id = toastId;
  toast.className = 'pointer-events-auto transform transition-all duration-300 ease-out';
  toast.style.animation = 'slideInRight 0.3s ease-out';

  toast.innerHTML = `
    <div class="bg-gradient-to-r ${style.gradient} ${style.shadow} shadow-xl rounded-[14px] p-4 flex items-center gap-3 min-w-[300px] backdrop-blur-sm border border-white/10">
      <div class="${style.iconBg} rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0">
        <span class="text-white text-xl font-bold">${style.icon}</span>
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-white font-medium text-sm leading-relaxed break-words">${message}</p>
      </div>
      <button 
        onclick="this.closest('.transform').remove()" 
        class="text-white/80 hover:text-white transition-colors flex-shrink-0 hover:bg-white/10 rounded-full p-1"
        aria-label="Close"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  `;

  container.appendChild(toast);

  // Play notification sound
  try {
    const audio = new Audio('/notification.mp3');
    audio.volume = 0.3;
    audio.play().catch(() => {}); // Ignore errors if audio can't play
  } catch (e) {}

  // Auto dismiss
  setTimeout(() => {
    dismissToast(toastId);
  }, duration);

  return toastId;
};

const dismissToast = (toastId) => {
  const toast = document.getElementById(toastId);
  if (toast) {
    toast.style.animation = 'slideOutRight 0.3s ease-in';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(150%)';
    setTimeout(() => {
      toast.remove();
      // Clean up container if empty
      const container = document.getElementById('toast-container');
      if (container && container.children.length === 0) {
        container.remove();
      }
    }, 300);
  }
};

// Add required animations to document
if (typeof document !== 'undefined') {
  const styleId = 'toast-animations';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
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
      
      @keyframes slideOutRight {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(150%);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }
}

export default toast;
