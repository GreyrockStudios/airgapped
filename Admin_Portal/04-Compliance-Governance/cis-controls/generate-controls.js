// CIS Controls v8 Generator Script
const controlsData = {
    3: {
        title: "Data Protection",
        description: "Develop processes and technical controls to identify, classify, securely handle, retain, and dispose of data.",
        ig: "IG1",
        safeguards: [
            { id: "3.1", title: "Establish and Maintain a Data Management Process", status: "implemented" },
            { id: "3.2", title: "Establish and Maintain a Data Inventory", status: "implemented" },
            { id: "3.3", title: "Configure Data Access Control Lists", status: "implemented" },
            { id: "3.4", title: "Enforce Data Retention", status: "implemented" },
            { id: "3.5", title: "Securely Dispose of Data", status: "implemented" },
            { id: "3.6", title: "Encrypt Data on End-User Devices", status: "implemented" },
            { id: "3.7", title: "Establish and Maintain a Data Classification Scheme", status: "partial" },
            { id: "3.8", title: "Document Data Flows", status: "partial" },
            { id: "3.9", title: "Encrypt Data on Removable Media", status: "implemented" },
            { id: "3.10", title: "Encrypt Sensitive Data in Transit", status: "implemented" },
            { id: "3.11", title: "Encrypt Sensitive Data at Rest", status: "implemented" },
            { id: "3.12", title: "Segment Data Processing and Storage Based on Sensitivity", status: "partial" },
            { id: "3.13", title: "Deploy a Data Loss Prevention Solution", status: "not-implemented" },
            { id: "3.14", title: "Log Sensitive Data Access", status: "not-implemented" }
        ],
        compliance: "86%"
    },
    4: {
        title: "Secure Configuration of Enterprise Assets and Software",
        description: "Establish and maintain the secure configuration of enterprise assets and software.",
        ig: "IG1",
        safeguards: [
            { id: "4.1", title: "Establish and Maintain a Secure Configuration Process", status: "implemented" },
            { id: "4.2", title: "Establish and Maintain a Secure Configuration Process for Network Infrastructure", status: "implemented" },
            { id: "4.3", title: "Configure Automatic Session Locking on Enterprise Assets", status: "implemented" },
            { id: "4.4", title: "Implement and Manage a Firewall on Servers", status: "implemented" },
            { id: "4.5", title: "Implement and Manage a Firewall on End-User Devices", status: "implemented" },
            { id: "4.6", title: "Securely Manage Enterprise Assets and Software", status: "implemented" },
            { id: "4.7", title: "Manage Default Accounts on Enterprise Assets and Software", status: "implemented" },
            { id: "4.8", title: "Uninstall or Disable Unnecessary Services on Enterprise Assets and Software", status: "partial" },
            { id: "4.9", title: "Configure Trusted DNS Servers on Enterprise Assets", status: "implemented" },
            { id: "4.10", title: "Enforce Automatic Device Lockout on Portable End-User Devices", status: "implemented" },
            { id: "4.11", title: "Enforce Remote Wipe Capability on Portable End-User Devices", status: "implemented" },
            { id: "4.12", title: "Separate Enterprise Workspaces on Mobile End-User Devices", status: "not-implemented" }
        ],
        compliance: "92%"
    },
    5: {
        title: "Account Management",
        description: "Use processes and tools to assign and manage authorization to credentials for user accounts.",
        ig: "IG1",
        safeguards: [
            { id: "5.1", title: "Establish and Maintain an Inventory of Accounts", status: "implemented" },
            { id: "5.2", title: "Use Unique Passwords", status: "implemented" },
            { id: "5.3", title: "Disable Dormant Accounts", status: "implemented" },
            { id: "5.4", title: "Restrict Administrator Privileges to Dedicated Administrator Accounts", status: "implemented" },
            { id: "5.5", title: "Establish and Maintain an Inventory of Service Accounts", status: "implemented" },
            { id: "5.6", title: "Centralize Account Management", status: "implemented" }
        ],
        compliance: "100%"
    }
};

// Generate HTML for a control
function generateControlHTML(controlNumber, data) {
    const safeguardsHTML = data.safeguards.map(safeguard => `
        <div class="safeguard-card">
            <div class="safeguard-header">
                <div class="safeguard-number">${safeguard.id}</div>
                <div class="safeguard-status ${safeguard.status}"></div>
            </div>
            <h3 class="safeguard-title">${safeguard.title}</h3>
            <div class="safeguard-actions">
                <button class="btn-safeguard btn-primary" onclick="viewSafeguardDetails('${safeguard.id}')">View Details</button>
                <button class="btn-safeguard btn-secondary" onclick="runSafeguardAssessment('${safeguard.id}')">Assess</button>
                <button class="btn-safeguard btn-secondary" onclick="viewSafeguardEvidence('${safeguard.id}')">Evidence</button>
            </div>
        </div>
    `).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CIS Control ${controlNumber} - ${data.title} | Air-Gapped AI Platform</title>
    
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Font Awesome Icons -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    
    <!-- Standardized Stylesheet -->
    <link rel="stylesheet" href="../../styles.css">
    <link rel="stylesheet" href="../admin-portal-styles.css">
    
    <style>
        .control-header {
            background: linear-gradient(135deg, var(--primary-color), var(--accent-primary));
            color: white;
            padding: 2rem;
            border-radius: 12px;
            margin-bottom: 2rem;
        }
        
        .control-number {
            font-size: 3rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
        }
        
        .control-title {
            font-size: 1.5rem;
            font-weight: 600;
            margin-bottom: 0.5rem;
        }
        
        .control-description {
            font-size: 1rem;
            color: rgba(255,255,255,0.95);
            margin-bottom: 1rem;
            line-height: 1.5;
        }
        
        .implementation-badge {
            display: inline-block;
            padding: 0.5rem 1rem;
            background: rgba(255,255,255,0.2);
            border-radius: 20px;
            font-size: 0.875rem;
            font-weight: 600;
        }
        
        .safeguards-section {
            margin-bottom: 2rem;
        }
        
        .safeguard-card {
            background: var(--background-secondary);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: 1.5rem;
            margin-bottom: 1rem;
        }
        
        .safeguard-header {
            display: flex;
            align-items: center;
            margin-bottom: 1rem;
        }
        
        .safeguard-number {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: var(--primary-color);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            margin-right: 1rem;
        }
        
        .safeguard-status {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            margin-left: auto;
        }
        
        .safeguard-status.implemented { background: var(--success-color); }
        .safeguard-status.partial { background: var(--warning-color); }
        .safeguard-status.not-implemented { background: var(--danger-color); }
        
        .safeguard-title {
            font-size: 1.1rem;
            font-weight: 600;
            margin-bottom: 0.5rem;
        }
        
        .safeguard-actions {
            display: flex;
            gap: 0.5rem;
        }
        
        .btn-safeguard {
            padding: 0.5rem 1rem;
            border-radius: 6px;
            font-size: 0.875rem;
            font-weight: 500;
            text-decoration: none;
            transition: all 0.2s ease;
            border: none;
            cursor: pointer;
        }
        
        .btn-primary { background: var(--primary-color); color: white; }
        .btn-secondary { background: var(--background-tertiary); color: var(--text-primary); border: 1px solid var(--border-color); }
    </style>
</head>
<body>
    <!-- Header -->
    <header class="top-header">
        <div class="header-left">
            <div class="logo">
                <div class="logo-icon">AI</div>
                <span class="logo-text">Air-Gapped AI - CIS Control ${controlNumber}</span>
            </div>
        </div>
        <div class="header-right">
            <div class="user-menu">
                <div class="credits">
                    <span>Credits: 2,847</span>
                </div>
                <div class="user-avatar" onclick="toggleUserMenu()">CO</div>
                <div class="user-dropdown" id="userDropdown">
                    <div class="user-info">
                        <div class="user-name">Compliance Officer</div>
                        <div class="user-role">Senior Compliance Manager</div>
                        <div class="user-status">
                            <span class="status-dot online"></span>
                            <span class="status-text">Online</span>
                        </div>
                    </div>
                    <div class="dropdown-divider"></div>
                    <a href="../../index.html" class="dropdown-item dropdown-item-danger">
                        <svg class="dropdown-icon" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
                        </svg>
                        <span>Sign Out</span>
                    </a>
                </div>
            </div>
            <button class="theme-toggle" title="Toggle Dark Mode" onclick="toggleTheme()">
                <svg class="theme-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z"/>
                </svg>
            </button>
        </div>
    </header>

    <!-- App Container -->
    <div class="app-container">
        <!-- Sidebar -->
        <div class="sidebar-container">
            <aside class="sidebar-nav">
                <div class="sidebar-header">
                    <div class="logo">
                        <div class="logo-icon">AI</div>
                        <span>Air-Gapped AI</span>
                    </div>
                    <div class="admin-badge">CIS CONTROL ${controlNumber}</div>
                </div>
                
                <nav class="nav-section">
                    <div class="nav-title">Navigation</div>
                    <ul class="nav-menu">
                        <li class="nav-item">
                            <a href="../compliance-dashboard.html" class="nav-link">
                                <i class="fas fa-clipboard-check nav-icon"></i>
                                <span>Compliance Dashboard</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a href="../cis-controls.html" class="nav-link">
                                <i class="fas fa-shield-alt nav-icon"></i>
                                <span>CIS Controls v8</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a href="#" class="nav-link active">
                                <i class="fas fa-shield-alt nav-icon"></i>
                                <span>Control ${controlNumber} - ${data.title}</span>
                            </a>
                        </li>
                    </ul>
                </nav>

                <nav class="nav-section">
                    <div class="nav-title">Quick Actions</div>
                    <ul class="nav-menu">
                        <li class="nav-item">
                            <a href="../admin-portal.html" class="nav-link">
                                <i class="fas fa-arrow-left nav-icon"></i>
                                <span>Back to Admin Portal</span>
                            </a>
                        </li>
                    </ul>
                </nav>
            </aside>
        </div>

        <!-- Main Content -->
        <div class="main-content">
            <div class="container">
                <!-- Breadcrumbs -->
                <nav class="breadcrumbs">
                    <div class="breadcrumb-item">
                        <a href="../../index.html" class="breadcrumb-link">Home</a>
                    </div>
                    <div class="breadcrumb-item">
                        <a href="../admin-portal.html" class="breadcrumb-link">Admin Portal</a>
                    </div>
                    <div class="breadcrumb-item">
                        <a href="../compliance-dashboard.html" class="breadcrumb-link">Compliance Dashboard</a>
                    </div>
                    <div class="breadcrumb-item">
                        <a href="../cis-controls.html" class="breadcrumb-link">CIS Controls v8</a>
                    </div>
                    <div class="breadcrumb-item">
                        <span class="breadcrumb-current">Control ${controlNumber} - ${data.title}</span>
                    </div>
                </nav>

                <!-- Control Header -->
                <div class="control-header">
                    <div class="control-number">${controlNumber.toString().padStart(2, '0')}</div>
                    <h1 class="control-title">${data.title}</h1>
                    <p class="control-description">${data.description}</p>
                    <span class="implementation-badge">Implementation Group ${data.ig} - ${data.ig === 'IG1' ? 'Basic Cyber Hygiene' : data.ig === 'IG2' ? 'Enhanced Controls' : 'Comprehensive'}</span>
                </div>

                <!-- Page Actions -->
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="openModal('assessmentModal')">
                        <i class="fas fa-clipboard-check"></i>
                        Run Assessment
                    </button>
                    <button class="btn btn-secondary" onclick="openModal('reportModal')">
                        <i class="fas fa-file-export"></i>
                        Generate Report
                    </button>
                </div>

                <!-- Safeguards Section -->
                <div class="safeguards-section">
                    <h2>Safeguards Implementation</h2>
                    ${safeguardsHTML}
                </div>
            </div>
        </div>
    </div>

    <!-- JavaScript -->
    <script src="../../theme.js"></script>
    <script>
        // Theme toggle function
        function toggleTheme() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('airgapped-theme', newTheme);
        }

        // User Menu Functions
        function toggleUserMenu() {
            const dropdown = document.getElementById('userDropdown');
            dropdown.classList.toggle('show');
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', function(event) {
            const dropdown = document.getElementById('userDropdown');
            const avatar = document.querySelector('.user-avatar');
            
            if (!dropdown.contains(event.target) && !avatar.contains(event.target)) {
                dropdown.classList.remove('show');
            }
        });

        // Safeguard Functions
        function viewSafeguardDetails(safeguardId) {
            showNotification(\`Opening details for Safeguard \${safeguardId}\`, 'info');
        }

        function runSafeguardAssessment(safeguardId) {
            showNotification(\`Running assessment for Safeguard \${safeguardId}\`, 'info');
        }

        function viewSafeguardEvidence(safeguardId) {
            showNotification(\`Viewing evidence for Safeguard \${safeguardId}\`, 'info');
        }

        // Notification system
        function showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.className = \`notification notification-\${type}\`;
            notification.innerHTML = \`
                <div class="notification-content">
                    <span class="notification-message">\${message}</span>
                    <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
                </div>
            \`;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 5000);
        }

        // Initialize theme
        document.addEventListener('DOMContentLoaded', function() {
            const savedTheme = localStorage.getItem('airgapped-theme') || 'dark';
            document.documentElement.setAttribute('data-theme', savedTheme);
        });
    </script>
</body>
</html>`;
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { controlsData, generateControlHTML };
}
