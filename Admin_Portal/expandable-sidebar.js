// Expandable Sidebar and AJAX Navigation JavaScript

// Toggle section expansion
function toggleSection(element) {
    const section = element.parentElement;
    const submenu = section.querySelector('.nav-submenu');
    const chevron = element.querySelector('.nav-chevron');
    
    if (submenu) {
        submenu.classList.toggle('expanded');
        chevron.classList.toggle('rotated');
    }
}

// Load page content via AJAX
function loadPage(pagePath) {
    // Show loading indicator
    showLoadingIndicator();
    
    // Create a new XMLHttpRequest
    const xhr = new XMLHttpRequest();
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            hideLoadingIndicator();
            
            if (xhr.status === 200) {
                // Extract the main content from the loaded page
                const parser = new DOMParser();
                const doc = parser.parseFromString(xhr.responseText, 'text/html');
                const mainContent = doc.querySelector('.main-content');
                
                if (mainContent) {
                    // Replace the current main content
                    const currentMainContent = document.querySelector('.main-content');
                    currentMainContent.innerHTML = mainContent.innerHTML;
                    
                    // Update the page title
                    const newTitle = doc.querySelector('title');
                    if (newTitle) {
                        document.title = newTitle.textContent;
                    }
                    
                    // Update active navigation
                    setActiveNavigation(pagePath);
                    
                    // Re-initialize any page-specific JavaScript
                    initializePageScripts();
                    
                    // Show success notification
                    showNotification('Page loaded successfully', 'success');
                } else {
                    showNotification('Error: Could not load page content', 'error');
                }
            } else {
                showNotification('Error loading page: ' + xhr.status, 'error');
            }
        }
    };
    
    xhr.open('GET', pagePath, true);
    xhr.send();
}

// Show loading indicator
function showLoadingIndicator() {
    const mainContent = document.querySelector('.main-content');
    const loadingHTML = `
        <div class="loading-container">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Loading page...</p>
            </div>
        </div>
    `;
    
    mainContent.innerHTML = loadingHTML;
}

// Hide loading indicator
function hideLoadingIndicator() {
    // Loading indicator will be replaced by the new content
}

// Set active navigation based on current page
function setActiveNavigation(pagePath) {
    // Remove active class from all nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    // Find and activate the current page link
    const currentPageName = pagePath.split('/').pop();
    navLinks.forEach(link => {
        const href = link.getAttribute('onclick');
        if (href && href.includes(currentPageName)) {
            link.classList.add('active');
        }
    });
}

// Initialize page-specific scripts
function initializePageScripts() {
    // Re-initialize any page-specific functionality
    // This function can be extended based on specific page needs
    
    // Re-initialize tooltips if they exist
    if (typeof initializeTooltips === 'function') {
        initializeTooltips();
    }
    
    // Re-initialize modals if they exist
    if (typeof initializeModals === 'function') {
        initializeModals();
    }
    
    // Re-initialize charts if they exist
    if (typeof initializeCharts === 'function') {
        initializeCharts();
    }
}

// Profile dropdown functions
function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    dropdown.classList.toggle('show');
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const userMenu = document.querySelector('.user-menu');
    const dropdown = document.getElementById('userDropdown');
    
    if (userMenu && dropdown && !userMenu.contains(event.target)) {
        dropdown.classList.remove('show');
    }
});

// Theme toggle
function toggleTheme() {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

// Profile modal functions
function showProfileModal() {
    showNotification('Profile modal would open here', 'info');
}

function showEditProfileModal() {
    showNotification('Edit profile modal would open here', 'info');
}

function showPreferencesModal() {
    showNotification('Preferences modal would open here', 'info');
}

function showSecurityModal() {
    showNotification('Security & 2FA modal would open here', 'info');
}

function showBillingModal() {
    showNotification('Billing modal would open here', 'info');
}

function showNotificationsModal() {
    showNotification('Notifications modal would open here', 'info');
}

function showHelpModal() {
    showNotification('Help modal would open here', 'info');
}

function showFeedbackModal() {
    showNotification('Feedback modal would open here', 'info');
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification-banner ${type}`;
    notification.innerHTML = `
        <svg class="notification-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
        <div class="notification-content">
            <div class="notification-title">${message}</div>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <svg viewBox="0 0 24 24" fill="currentColor" style="width: 1rem; height: 1rem;">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
        </button>
    `;
    
    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(notification, container.firstChild);
    }
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Initialize page on load
document.addEventListener('DOMContentLoaded', function() {
    // Set initial active navigation
    const currentPage = window.location.pathname.split('/').pop();
    setActiveNavigation(currentPage);
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.body.setAttribute('data-theme', savedTheme);
    }
    
    // Initialize any page-specific functionality
    initializePageScripts();
});
