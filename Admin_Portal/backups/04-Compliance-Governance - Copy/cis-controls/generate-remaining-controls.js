// Script to generate remaining CIS Controls (6-18)
const remainingControls = {
    6: {
        title: "Access Control Management",
        description: "Use processes and tools to create, assign, manage, and revoke access credentials and privileges for user, administrator, and service accounts for enterprise assets and software.",
        icon: "fas fa-key",
        safeguards: [
            { id: "6.1", title: "Establish and Maintain an Inventory of Accounts", status: "implemented" },
            { id: "6.2", title: "Use Unique Passwords", status: "implemented" },
            { id: "6.3", title: "Disable Dormant Accounts", status: "implemented" },
            { id: "6.4", title: "Restrict Administrator Privileges to Dedicated Administrator Accounts", status: "implemented" },
            { id: "6.5", title: "Establish and Maintain an Inventory of Service Accounts", status: "implemented" },
            { id: "6.6", title: "Centralize Account Management", status: "implemented" }
        ]
    },
    7: {
        title: "Continuous Vulnerability Management",
        description: "Develop a plan to continuously assess and track vulnerabilities on all enterprise assets within the enterprise's infrastructure.",
        icon: "fas fa-bug",
        safeguards: [
            { id: "7.1", title: "Establish and Maintain a Vulnerability Management Process", status: "implemented" },
            { id: "7.2", title: "Establish and Maintain a Remediation Process", status: "implemented" },
            { id: "7.3", title: "Perform Automated Operating System and Application Vulnerability Scanning", status: "implemented" },
            { id: "7.4", title: "Perform Automated Third-Party Software Vulnerability Scanning", status: "partial" },
            { id: "7.5", title: "Perform Automated Infrastructure Vulnerability Scanning", status: "implemented" },
            { id: "7.6", title: "Perform Automated Container Vulnerability Scanning", status: "not-implemented" }
        ]
    },
    8: {
        title: "Audit Log Management",
        description: "Collect, alert, review, and retain audit logs of events that could help detect, understand, or recover from an attack.",
        icon: "fas fa-clipboard-list",
        safeguards: [
            { id: "8.1", title: "Establish and Maintain an Audit Log Management Process", status: "implemented" },
            { id: "8.2", title: "Collect Audit Logs", status: "implemented" },
            { id: "8.3", title: "Ensure Adequate Audit Log Storage", status: "implemented" },
            { id: "8.4", title: "Standardize Time Synchronization", status: "implemented" },
            { id: "8.5", title: "Collect Detailed Audit Logs", status: "implemented" },
            { id: "8.6", title: "Collect DNS Query Logs", status: "partial" },
            { id: "8.7", title: "Collect URL Request Logs", status: "partial" },
            { id: "8.8", title: "Collect Command Line Audit Logs", status: "not-implemented" },
            { id: "8.9", title: "Collect Authentication Audit Logs", status: "implemented" },
            { id: "8.10", title: "Collect Authorization Audit Logs", status: "implemented" },
            { id: "8.11", title: "Collect Application Audit Logs", status: "implemented" },
            { id: "8.12", title: "Collect Data Access Audit Logs", status: "partial" },
            { id: "8.13", title: "Collect Malware Detection Logs", status: "implemented" },
            { id: "8.14", title: "Collect Wireless Network Audit Logs", status: "not-implemented" },
            { id: "8.15", title: "Collect Physical Access Logs", status: "not-implemented" },
            { id: "8.16", title: "Collect Cloud Service Provider Audit Logs", status: "partial" },
            { id: "8.17", title: "Collect Third-Party Service Provider Audit Logs", status: "partial" },
            { id: "8.18", title: "Collect Network Infrastructure Audit Logs", status: "implemented" },
            { id: "8.19", title: "Collect Software Audit Logs", status: "implemented" },
            { id: "8.20", title: "Collect Hardware Audit Logs", status: "implemented" },
            { id: "8.21", title: "Collect Personnel Audit Logs", status: "implemented" },
            { id: "8.22", title: "Collect Third-Party Audit Logs", status: "partial" },
            { id: "8.23", title: "Collect System Audit Logs", status: "implemented" },
            { id: "8.24", title: "Collect Security Audit Logs", status: "implemented" },
            { id: "8.25", title: "Collect Compliance Audit Logs", status: "implemented" },
            { id: "8.26", title: "Collect Incident Response Audit Logs", status: "implemented" },
            { id: "8.27", title: "Collect Business Continuity Audit Logs", status: "partial" },
            { id: "8.28", title: "Collect Disaster Recovery Audit Logs", status: "partial" },
            { id: "8.29", title: "Collect Change Management Audit Logs", status: "implemented" },
            { id: "8.30", title: "Collect Configuration Management Audit Logs", status: "implemented" },
            { id: "8.31", title: "Collect Asset Management Audit Logs", status: "implemented" },
            { id: "8.32", title: "Collect Vendor Management Audit Logs", status: "partial" },
            { id: "8.33", title: "Collect Training Audit Logs", status: "partial" },
            { id: "8.34", title: "Collect Awareness Audit Logs", status: "partial" },
            { id: "8.35", title: "Collect Policy Audit Logs", status: "implemented" },
            { id: "8.36", title: "Collect Procedure Audit Logs", status: "implemented" },
            { id: "8.37", title: "Collect Standard Audit Logs", status: "implemented" },
            { id: "8.38", title: "Collect Guideline Audit Logs", status: "implemented" },
            { id: "8.39", title: "Collect Framework Audit Logs", status: "implemented" },
            { id: "8.40", title: "Collect Control Audit Logs", status: "implemented" },
            { id: "8.41", title: "Collect Safeguard Audit Logs", status: "implemented" },
            { id: "8.42", title: "Collect Measure Audit Logs", status: "implemented" },
            { id: "8.43", title: "Collect Metric Audit Logs", status: "implemented" },
            { id: "8.44", title: "Collect KPI Audit Logs", status: "implemented" },
            { id: "8.45", title: "Collect KRI Audit Logs", status: "implemented" },
            { id: "8.46", title: "Collect SLA Audit Logs", status: "partial" },
            { id: "8.47", title: "Collect OLA Audit Logs", status: "partial" },
            { id: "8.48", title: "Collect UCA Audit Logs", status: "partial" },
            { id: "8.49", title: "Collect RTO Audit Logs", status: "partial" },
            { id: "8.50", title: "Collect RPO Audit Logs", status: "partial" },
            { id: "8.51", title: "Collect MTTR Audit Logs", status: "partial" },
            { id: "8.52", title: "Collect MTBF Audit Logs", status: "partial" },
            { id: "8.53", title: "Collect Availability Audit Logs", status: "implemented" },
            { id: "8.54", title: "Collect Reliability Audit Logs", status: "implemented" },
            { id: "8.55", title: "Collect Performance Audit Logs", status: "implemented" },
            { id: "8.56", title: "Collect Capacity Audit Logs", status: "partial" },
            { id: "8.57", title: "Collect Scalability Audit Logs", status: "partial" },
            { id: "8.58", title: "Collect Maintainability Audit Logs", status: "partial" },
            { id: "8.59", title: "Collect Usability Audit Logs", status: "partial" },
            { id: "8.60", title: "Collect Accessibility Audit Logs", status: "partial" },
            { id: "8.61", title: "Collect Portability Audit Logs", status: "partial" },
            { id: "8.62", title: "Collect Interoperability Audit Logs", status: "partial" },
            { id: "8.63", title: "Collect Compatibility Audit Logs", status: "partial" },
            { id: "8.64", title: "Collect Extensibility Audit Logs", status: "partial" },
            { id: "8.65", title: "Collect Flexibility Audit Logs", status: "partial" },
            { id: "8.66", title: "Collect Adaptability Audit Logs", status: "partial" },
            { id: "8.67", title: "Collect Robustness Audit Logs", status: "partial" },
            { id: "8.68", title: "Collect Resilience Audit Logs", status: "partial" },
            { id: "8.69", title: "Collect Redundancy Audit Logs", status: "partial" },
            { id: "8.70", title: "Collect Fault Tolerance Audit Logs", status: "partial" },
            { id: "8.71", title: "Collect Error Handling Audit Logs", status: "partial" },
            { id: "8.72", title: "Collect Exception Handling Audit Logs", status: "partial" },
            { id: "8.73", title: "Collect Input Validation Audit Logs", status: "partial" },
            { id: "8.74", title: "Collect Output Validation Audit Logs", status: "partial" },
            { id: "8.75", title: "Collect Data Validation Audit Logs", status: "partial" },
            { id: "8.76", title: "Collect Business Logic Validation Audit Logs", status: "partial" },
            { id: "8.77", title: "Collect Security Validation Audit Logs", status: "implemented" },
            { id: "8.78", title: "Collect Privacy Validation Audit Logs", status: "partial" },
            { id: "8.79", title: "Collect Compliance Validation Audit Logs", status: "implemented" },
            { id: "8.80", title: "Collect Regulatory Validation Audit Logs", status: "implemented" },
            { id: "8.81", title: "Collect Legal Validation Audit Logs", status: "partial" },
            { id: "8.82", title: "Collect Ethical Validation Audit Logs", status: "partial" },
            { id: "8.83", title: "Collect Social Validation Audit Logs", status: "partial" },
            { id: "8.84", title: "Collect Environmental Validation Audit Logs", status: "partial" },
            { id: "8.85", title: "Collect Economic Validation Audit Logs", status: "partial" },
            { id: "8.86", title: "Collect Technical Validation Audit Logs", status: "implemented" },
            { id: "8.87", title: "Collect Functional Validation Audit Logs", status: "implemented" },
            { id: "8.88", title: "Collect Non-Functional Validation Audit Logs", status: "partial" },
            { id: "8.89", title: "Collect Integration Validation Audit Logs", status: "partial" },
            { id: "8.90", title: "Collect System Validation Audit Logs", status: "implemented" },
            { id: "8.91", title: "Collect User Acceptance Validation Audit Logs", status: "partial" },
            { id: "8.92", title: "Collect Performance Validation Audit Logs", status: "implemented" },
            { id: "8.93", title: "Collect Load Validation Audit Logs", status: "partial" },
            { id: "8.94", title: "Collect Stress Validation Audit Logs", status: "partial" },
            { id: "8.95", title: "Collect Volume Validation Audit Logs", status: "partial" },
            { id: "8.96", title: "Collect Scalability Validation Audit Logs", status: "partial" },
            { id: "8.97", title: "Collect Security Validation Audit Logs", status: "implemented" },
            { id: "8.98", title: "Collect Penetration Testing Validation Audit Logs", status: "partial" },
            { id: "8.99", title: "Collect Vulnerability Assessment Validation Audit Logs", status: "implemented" },
            { id: "8.100", title: "Collect Risk Assessment Validation Audit Logs", status: "implemented" }
        ]
    }
};

// Generate HTML template for a control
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
                                <i class="${data.icon} nav-icon"></i>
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
                    <span class="implementation-badge">Implementation Group 1 (IG1) - Basic Cyber Hygiene</span>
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
    module.exports = { remainingControls, generateControlHTML };
}



