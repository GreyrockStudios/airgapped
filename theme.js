/* ==========================================================================
   Air-Gapped AI Platform - Theme Management & Common Functions
   ========================================================================== */

// Theme Management
class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.init();
    }

    init() {
        // Apply saved theme
        this.applyTheme(this.currentTheme);
        
        // Add theme toggle event listeners
        this.addThemeToggleListeners();
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.currentTheme = theme;
        localStorage.setItem('theme', theme);
        
        // Update theme toggle button icon
        this.updateThemeToggleIcon();
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
    }

    updateThemeToggleIcon() {
        const themeToggles = document.querySelectorAll('.theme-toggle');
        themeToggles.forEach(toggle => {
            const icon = toggle.querySelector('.theme-icon');
            if (icon) {
                if (this.currentTheme === 'dark') {
                    // Show sun icon for dark mode
                    icon.innerHTML = `
                        <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
                    `;
                } else {
                    // Show moon icon for light mode
                    icon.innerHTML = `
                        <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z"/>
                    `;
                }
            }
        });
    }

    addThemeToggleListeners() {
        const themeToggles = document.querySelectorAll('.theme-toggle');
        themeToggles.forEach(toggle => {
            toggle.addEventListener('click', () => this.toggleTheme());
        });
    }
}

// Sidebar Management
class SidebarManager {
    constructor() {
        this.isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
        this.init();
    }

    init() {
        this.applySidebarState();
        this.addSidebarListeners();
    }

    applySidebarState() {
        const sidebarContainer = document.querySelector('.sidebar-container');
        const mainContent = document.querySelector('.main-content');
        
        if (this.isCollapsed) {
            sidebarContainer?.classList.add('collapsed');
            mainContent?.classList.add('sidebar-collapsed');
        }
    }

    addSidebarListeners() {
        const sidebarToggles = document.querySelectorAll('.sidebar-toggle');
        const mobileMenuToggles = document.querySelectorAll('.mobile-menu-toggle');

        sidebarToggles.forEach(toggle => {
            toggle.addEventListener('click', () => this.toggleSidebar());
        });

        mobileMenuToggles.forEach(toggle => {
            toggle.addEventListener('click', () => this.toggleMobileMenu());
        });
    }

    toggleSidebar() {
        const sidebarContainer = document.querySelector('.sidebar-container');
        const mainContent = document.querySelector('.main-content');
        
        this.isCollapsed = !this.isCollapsed;
        localStorage.setItem('sidebarCollapsed', this.isCollapsed);

        if (this.isCollapsed) {
            sidebarContainer?.classList.add('collapsed');
            mainContent?.classList.add('sidebar-collapsed');
        } else {
            sidebarContainer?.classList.remove('collapsed');
            mainContent?.classList.remove('sidebar-collapsed');
        }
    }

    toggleMobileMenu() {
        const sidebarNav = document.querySelector('.sidebar-nav');
        sidebarNav?.classList.toggle('open');
    }
}

// Modal & Popup Management
class ModalManager {
    constructor() {
        this.init();
    }

    init() {
        this.addModalListeners();
    }

    addModalListeners() {
        // Close modal on overlay click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                this.closeModal(e.target);
            }
        });

        // Close modal on close button click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-close') || e.target.classList.contains('drawer-close')) {
                const modal = e.target.closest('.modal-overlay, .drawer');
                if (modal) {
                    this.closeModal(modal);
                }
            }
        });

        // Close modal on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const openModal = document.querySelector('.modal-overlay.show, .drawer.show');
                if (openModal) {
                    this.closeModal(openModal);
                }
            }
        });
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }

    closeModal(modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }

    closeAllModals() {
        const modals = document.querySelectorAll('.modal-overlay.show, .drawer.show');
        modals.forEach(modal => this.closeModal(modal));
    }

    // Create and show a simple modal
    showModal(options = {}) {
        const {
            title = 'Modal Title',
            content = 'Modal content goes here...',
            size = 'md', // sm, md, lg, xl, full
            showClose = true,
            showFooter = true,
            footerButtons = [],
            onClose = null
        } = options;

        const modalId = 'dynamic-modal-' + Date.now();
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = modalId;

        const sizeClass = size !== 'md' ? `modal-${size}` : '';
        
        modal.innerHTML = `
            <div class="modal ${sizeClass}">
                <div class="modal-header">
                    <div>
                        <h2 class="modal-title">${title}</h2>
                    </div>
                    ${showClose ? '<button class="modal-close">&times;</button>' : ''}
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                ${showFooter ? `
                    <div class="modal-footer">
                        ${footerButtons.map((btn, index) => `
                            <button class="btn btn-${btn.type || 'secondary'}" data-button-index="${index}">
                                ${btn.text}
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;

        document.body.appendChild(modal);
        
        // Add button event listeners
        if (showFooter && footerButtons.length > 0) {
            const buttons = modal.querySelectorAll('[data-button-index]');
            buttons.forEach((button, index) => {
                const btnConfig = footerButtons[index];
                if (btnConfig.onClick && typeof btnConfig.onClick === 'function') {
                    button.addEventListener('click', btnConfig.onClick);
                }
            });
        }
        
        // Show modal
        setTimeout(() => modal.classList.add('show'), 10);
        
        // Add close handler
        if (onClose) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                    onClose();
                }
            });
        }

        return modal;
    }

    // Show confirmation dialog
    confirm(options = {}) {
        console.log('confirm called with options:', options);
        
        const {
            title = 'Confirm Action',
            message = 'Are you sure you want to proceed?',
            confirmText = 'Confirm',
            cancelText = 'Cancel',
            confirmType = 'primary',
            cancelType = 'secondary'
        } = options;

        return new Promise((resolve) => {
            const modalId = 'confirm-modal-' + Date.now();
            const modal = this.showModal({
                title,
                content: `<p>${message}</p>`,
                size: 'sm',
                footerButtons: [
                    {
                        text: cancelText,
                        type: cancelType,
                        onClick: () => {
                            this.closeModal(modal);
                            resolve(false);
                        }
                    },
                    {
                        text: confirmText,
                        type: confirmType,
                        onClick: () => {
                            this.closeModal(modal);
                            resolve(true);
                        }
                    }
                ],
                onClose: () => resolve(false)
            });
        });
    }

    // Show alert dialog
    alert(options = {}) {
        console.log('alert called with options:', options);
        
        const {
            title = 'Alert',
            message = 'Alert message',
            buttonText = 'OK',
            buttonType = 'primary'
        } = options;

        return new Promise((resolve) => {
            const modal = this.showModal({
                title,
                content: `<p>${message}</p>`,
                size: 'sm',
                footerButtons: [
                    {
                        text: buttonText,
                        type: buttonType,
                        onClick: () => {
                            this.closeModal(modal);
                            resolve();
                        }
                    }
                ],
                onClose: () => resolve()
            });
        });
    }
}

// Simple Popup Management
class PopupManager {
    constructor() {
        this.currentPopup = null;
        this.init();
    }

    init() {
        this.addPopupListeners();
    }

    addPopupListeners() {
        // Close popup when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.popup') && !e.target.closest('[data-popup-trigger]')) {
                this.closePopup();
            }
        });

        // Close popup on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closePopup();
            }
        });
    }

    showPopup(element, content, position = 'bottom') {
        // Close any existing popup
        this.closePopup();

        // Create popup element
        const popup = document.createElement('div');
        popup.className = 'popup';
        popup.innerHTML = `
            <div class="popup-content">
                ${content}
                <button class="popup-close" onclick="window.popupManager.closePopup()">&times;</button>
            </div>
        `;

        // Add to body first so we can measure it
        document.body.appendChild(popup);

        // Get element position
        const rect = element.getBoundingClientRect();
        
        // Calculate position - simpler approach
        let left, top;
        const offset = 8;
        
        // Get popup dimensions after it's added to DOM
        const popupRect = popup.getBoundingClientRect();
        
        switch (position) {
            case 'top':
                left = rect.left + (rect.width / 2) - (popupRect.width / 2);
                top = rect.top - popupRect.height - offset;
                break;
            case 'bottom':
                left = rect.left + (rect.width / 2) - (popupRect.width / 2);
                top = rect.bottom + offset;
                break;
            case 'left':
                left = rect.left - popupRect.width - offset;
                top = rect.top + (rect.height / 2) - (popupRect.height / 2);
                break;
            case 'right':
                left = rect.right + offset;
                top = rect.top + (rect.height / 2) - (popupRect.height / 2);
                break;
            default:
                left = rect.left + (rect.width / 2) - (popupRect.width / 2);
                top = rect.bottom + offset;
        }

        // Apply position
        popup.style.left = left + 'px';
        popup.style.top = top + 'px';

        // Store reference and show
        this.currentPopup = popup;
        
        // Small delay to ensure positioning is applied
        setTimeout(() => {
            popup.classList.add('show');
        }, 10);

        return popup;
    }

    closePopup() {
        if (this.currentPopup) {
            this.currentPopup.remove();
            this.currentPopup = null;
        }
    }
}

// Form Validation
class FormValidator {
    static validateRequired(value) {
        return value && value.trim().length > 0;
    }

    static validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    static validatePassword(password) {
        return password && password.length >= 8;
    }

    static showFieldError(field, message) {
        const errorElement = field.parentNode.querySelector('.field-error') || 
                           this.createErrorElement(field);
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        field.classList.add('error');
    }

    static hideFieldError(field) {
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.style.display = 'none';
        }
        field.classList.remove('error');
    }

    static createErrorElement(field) {
        const errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.style.color = 'var(--error-color)';
        errorElement.style.fontSize = 'var(--font-size-xs)';
        errorElement.style.marginTop = '0.25rem';
        field.parentNode.appendChild(errorElement);
        return errorElement;
    }
}

// Notification System
class NotificationManager {
    constructor() {
        this.init();
    }

    init() {
        this.createNotificationContainer();
    }

    createNotificationContainer() {
        if (!document.getElementById('notification-container')) {
            const container = document.createElement('div');
            container.id = 'notification-container';
            container.style.cssText = `
                position: fixed;
                top: 80px;
                right: 20px;
                z-index: var(--z-index-tooltip);
                max-width: 400px;
            `;
            document.body.appendChild(container);
        }
    }

    show(message, type = 'info', duration = 5000) {
        const notification = this.createNotification(message, type);
        const container = document.getElementById('notification-container');
        
        container.appendChild(notification);
        
        // Trigger animation
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Auto remove
        if (duration > 0) {
            setTimeout(() => this.remove(notification), duration);
        }
        
        return notification;
    }

    createNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            background: var(--background-elevated);
            border: 1px solid var(--border-light);
            border-left: 4px solid var(--${type}-color);
            border-radius: var(--border-radius-md);
            padding: 1rem;
            margin-bottom: 0.5rem;
            box-shadow: var(--shadow-md);
            transform: translateX(100%);
            opacity: 0;
            transition: all var(--transition-normal);
            max-width: 400px;
        `;
        
        notification.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div style="flex: 1;">
                    <div style="font-weight: 600; color: var(--text-primary); margin-bottom: 0.25rem;">
                        ${this.getTypeTitle(type)}
                    </div>
                    <div style="color: var(--text-secondary); font-size: var(--font-size-sm);">
                        ${message}
                    </div>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" 
                        style="background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 0.25rem; margin-left: 0.5rem;">
                    ×
                </button>
            </div>
        `;
        
        return notification;
    }

    getTypeTitle(type) {
        const titles = {
            success: 'Success',
            warning: 'Warning',
            error: 'Error',
            info: 'Information'
        };
        return titles[type] || 'Notification';
    }

    remove(notification) {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }

    success(message, duration) {
        return this.show(message, 'success', duration);
    }

    warning(message, duration) {
        return this.show(message, 'warning', duration);
    }

    error(message, duration) {
        return this.show(message, 'error', duration);
    }

    info(message, duration) {
        return this.show(message, 'info', duration);
    }
}

// Utility Functions
const Utils = {
    // Debounce function calls
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Throttle function calls
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Format date
    formatDate(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        
        return new Intl.DateTimeFormat('en-US', { ...defaultOptions, ...options }).format(date);
    },

    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    // Generate random ID
    generateId(length = 8) {
        return Math.random().toString(36).substring(2, length + 2);
    },

    // Copy to clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                document.body.removeChild(textArea);
                return true;
            } catch (fallbackErr) {
                document.body.removeChild(textArea);
                return false;
            }
        }
    }
};

// Initialize all managers when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme management
    window.themeManager = new ThemeManager();
    
    // Initialize sidebar management
    window.sidebarManager = new SidebarManager();
    
    // Initialize modal management
    window.modalManager = new ModalManager();
    
    // Initialize popup management
    window.popupManager = new PopupManager();
    
    // Initialize notification system
    window.notifications = new NotificationManager();
    
    // Make utility functions globally available
    window.Utils = Utils;
    window.FormValidator = FormValidator;
    
    // Make managers globally available for debugging
    console.log('All managers initialized:', {
        themeManager: window.themeManager,
        sidebarManager: window.sidebarManager,
        modalManager: window.modalManager,
        popupManager: window.popupManager,
        notifications: window.notifications
    });
    
    // Add global click listener to close user dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.user-menu') && !e.target.closest('.user-profile')) {
            document.querySelectorAll('.user-dropdown').forEach(dropdown => {
                dropdown.classList.remove('show');
            });
        }
    });
});

// Global functions for backward compatibility
window.toggleTheme = () => window.themeManager?.toggleTheme();
window.toggleUserMenu = () => {
    // Close all other dropdowns first
    document.querySelectorAll('.user-dropdown').forEach(d => {
        d.classList.remove('show');
    });
    
    // Find the first user dropdown and toggle it
    const dropdown = document.querySelector('.user-dropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
        console.log('Toggling dropdown:', dropdown.classList.contains('show') ? 'show' : 'hide');
    }
};
window.toggleSidebar = () => window.sidebarManager?.toggleSidebar();
window.showNotification = (message, type, duration) => window.notifications?.show(message, type, duration);
