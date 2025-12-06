// Modern Confirmation Dialog Utility
// Provides beautiful, animated confirmation dialogs to replace window.confirm

const createConfirmDialog = ({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'info' }) => {
  return new Promise((resolve) => {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm';
    overlay.style.animation = 'fadeIn 0.2s ease-out';

    const typeStyles = {
      danger: {
        gradient: 'from-red-500 to-rose-600',
        icon: '⚠️',
        confirmBtn: 'bg-red-600 hover:bg-red-700',
      },
      success: {
        gradient: 'from-emerald-500 to-green-600',
        icon: '✓',
        confirmBtn: 'bg-emerald-600 hover:bg-emerald-700',
      },
      info: {
        gradient: 'from-blue-500 to-indigo-600',
        icon: 'ℹ️',
        confirmBtn: 'bg-indigo-600 hover:bg-indigo-700',
      },
      warning: {
        gradient: 'from-amber-500 to-orange-600',
        icon: '⚠️',
        confirmBtn: 'bg-amber-600 hover:bg-amber-700',
      }
    };

    const style = typeStyles[type] || typeStyles.info;

    overlay.innerHTML = `
      <div class="bg-white dark:bg-gray-800 rounded-[20px] shadow-2xl max-w-md w-full mx-4 overflow-hidden transform transition-all" style="animation: slideInUp 0.3s ease-out">
        <!-- Header with gradient -->
        <div class="bg-gradient-to-r ${style.gradient} p-6 text-white">
          <div class="flex items-center gap-3">
            <div class="text-4xl">${style.icon}</div>
            <h3 class="text-xl font-bold">${title}</h3>
          </div>
        </div>
        
        <!-- Content -->
        <div class="p-6">
          <p class="text-gray-700 dark:text-gray-300 text-base leading-relaxed">${message}</p>
        </div>
        
        <!-- Actions -->
        <div class="flex gap-3 p-6 pt-0">
          <button 
            id="confirm-cancel"
            class="flex-1 px-6 py-3 rounded-[12px] font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            ${cancelText}
          </button>
          <button 
            id="confirm-ok"
            class="flex-1 px-6 py-3 rounded-[12px] font-medium text-white ${style.confirmBtn} transition-colors shadow-lg"
          >
            ${confirmText}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const handleConfirm = () => {
      overlay.style.animation = 'fadeOut 0.2s ease-in';
      setTimeout(() => {
        overlay.remove();
        resolve(true);
      }, 200);
    };

    const handleCancel = () => {
      overlay.style.animation = 'fadeOut 0.2s ease-in';
      setTimeout(() => {
        overlay.remove();
        resolve(false);
      }, 200);
    };

    // Event listeners
    overlay.querySelector('#confirm-ok').addEventListener('click', handleConfirm);
    overlay.querySelector('#confirm-cancel').addEventListener('click', handleCancel);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) handleCancel();
    });

    // Keyboard support
    const handleKeydown = (e) => {
      if (e.key === 'Enter') {
        handleConfirm();
        document.removeEventListener('keydown', handleKeydown);
      } else if (e.key === 'Escape') {
        handleCancel();
        document.removeEventListener('keydown', handleKeydown);
      }
    };
    document.addEventListener('keydown', handleKeydown);
  });
};

// Add required animations
if (typeof document !== 'undefined') {
  const styleId = 'confirm-dialog-animations';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
      }
      
      @keyframes slideInUp {
        from {
          transform: translateY(20px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(style);
  }
}

export const confirm = {
  danger: (title, message, confirmText, cancelText) => 
    createConfirmDialog({ title, message, confirmText, cancelText, type: 'danger' }),
  
  success: (title, message, confirmText, cancelText) => 
    createConfirmDialog({ title, message, confirmText, cancelText, type: 'success' }),
  
  info: (title, message, confirmText, cancelText) => 
    createConfirmDialog({ title, message, confirmText, cancelText, type: 'info' }),
  
  warning: (title, message, confirmText, cancelText) => 
    createConfirmDialog({ title, message, confirmText, cancelText, type: 'warning' }),
};

export default confirm;
