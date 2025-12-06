// Modern Prompt Dialog Utility
// Provides beautiful, animated prompt dialogs to replace window.prompt

const createPromptDialog = ({ title, message, placeholder = '', defaultValue = '', type = 'text', inputType = 'input' }) => {
  return new Promise((resolve) => {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm';
    overlay.style.animation = 'fadeIn 0.2s ease-out';

    const inputElement = inputType === 'textarea' 
      ? `<textarea
          id="prompt-input"
          class="w-full px-4 py-3 rounded-[12px] border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all resize-none"
          placeholder="${placeholder}"
          rows="4"
        >${defaultValue}</textarea>`
      : `<input
          type="${type}"
          id="prompt-input"
          class="w-full px-4 py-3 rounded-[12px] border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
          placeholder="${placeholder}"
          value="${defaultValue}"
        />`;

    overlay.innerHTML = `
      <div class="bg-white dark:bg-gray-800 rounded-[20px] shadow-2xl max-w-md w-full mx-4 overflow-hidden transform transition-all" style="animation: slideInUp 0.3s ease-out">
        <!-- Header with gradient -->
        <div class="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white">
          <div class="flex items-center gap-3">
            <div class="text-3xl">✏️</div>
            <h3 class="text-xl font-bold">${title}</h3>
          </div>
        </div>
        
        <!-- Content -->
        <div class="p-6">
          <p class="text-gray-700 dark:text-gray-300 text-sm mb-4">${message}</p>
          ${inputElement}
        </div>
        
        <!-- Actions -->
        <div class="flex gap-3 p-6 pt-0">
          <button 
            id="prompt-cancel"
            class="flex-1 px-6 py-3 rounded-[12px] font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button 
            id="prompt-ok"
            class="flex-1 px-6 py-3 rounded-[12px] font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-lg"
          >
            Confirm
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const input = overlay.querySelector('#prompt-input');
    input.focus();
    if (inputType === 'input') {
      input.select();
    }

    const handleConfirm = () => {
      const value = input.value.trim();
      overlay.style.animation = 'fadeOut 0.2s ease-in';
      setTimeout(() => {
        overlay.remove();
        resolve(value || null);
      }, 200);
    };

    const handleCancel = () => {
      overlay.style.animation = 'fadeOut 0.2s ease-in';
      setTimeout(() => {
        overlay.remove();
        resolve(null);
      }, 200);
    };

    // Event listeners
    overlay.querySelector('#prompt-ok').addEventListener('click', handleConfirm);
    overlay.querySelector('#prompt-cancel').addEventListener('click', handleCancel);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) handleCancel();
    });

    // Keyboard support
    const handleKeydown = (e) => {
      if (e.key === 'Enter' && inputType !== 'textarea') {
        e.preventDefault();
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

// Add required animations (reuse from confirm if exists)
if (typeof document !== 'undefined') {
  const styleId = 'prompt-dialog-animations';
  if (!document.getElementById(styleId) && !document.getElementById('confirm-dialog-animations')) {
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

export const prompt = {
  text: (title, message, placeholder = '', defaultValue = '') => 
    createPromptDialog({ title, message, placeholder, defaultValue, type: 'text', inputType: 'input' }),
  
  number: (title, message, placeholder = '', defaultValue = '') => 
    createPromptDialog({ title, message, placeholder, defaultValue, type: 'number', inputType: 'input' }),
  
  textarea: (title, message, placeholder = '', defaultValue = '') => 
    createPromptDialog({ title, message, placeholder, defaultValue, inputType: 'textarea' }),
};

export default prompt;
