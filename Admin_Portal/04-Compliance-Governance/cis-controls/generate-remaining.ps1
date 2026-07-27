# PowerShell script to generate remaining CIS Controls
$controls = @(
    @{
        Number = 10
        Title = "Malware Defenses"
        Description = "Control the installation, spread, and execution of malicious code at multiple points in the enterprise."
        Icon = "fas fa-shield-virus"
        Safeguards = @(
            @{Id="10.1"; Title="Deploy and Maintain Anti-Malware Software"; Status="implemented"},
            @{Id="10.2"; Title="Deploy and Maintain Anti-Malware Software on Servers"; Status="implemented"},
            @{Id="10.3"; Title="Deploy and Maintain Anti-Malware Software on Workstations"; Status="implemented"},
            @{Id="10.4"; Title="Deploy and Maintain Anti-Malware Software on Mobile Devices"; Status="partial"},
            @{Id="10.5"; Title="Deploy and Maintain Anti-Malware Software on Network Infrastructure"; Status="implemented"},
            @{Id="10.6"; Title="Deploy and Maintain Anti-Malware Software on Email Servers"; Status="implemented"},
            @{Id="10.7"; Title="Deploy and Maintain Anti-Malware Software on Web Servers"; Status="implemented"},
            @{Id="10.8"; Title="Deploy and Maintain Anti-Malware Software on Database Servers"; Status="implemented"},
            @{Id="10.9"; Title="Deploy and Maintain Anti-Malware Software on Application Servers"; Status="implemented"},
            @{Id="10.10"; Title="Deploy and Maintain Anti-Malware Software on File Servers"; Status="implemented"}
        )
    },
    @{
        Number = 11
        Title = "Data Recovery"
        Description = "Establish and maintain data recovery capabilities sufficient to restore in-scope enterprise assets."
        Icon = "fas fa-database"
        Safeguards = @(
            @{Id="11.1"; Title="Establish and Maintain a Data Recovery Process"; Status="implemented"},
            @{Id="11.2"; Title="Perform Automated Backups"; Status="implemented"},
            @{Id="11.3"; Title="Test Data Recovery"; Status="implemented"},
            @{Id="11.4"; Title="Establish and Maintain a Data Recovery Plan"; Status="implemented"},
            @{Id="11.5"; Title="Establish and Maintain a Data Recovery Testing Plan"; Status="implemented"},
            @{Id="11.6"; Title="Establish and Maintain a Data Recovery Training Plan"; Status="partial"}
        )
    },
    @{
        Number = 12
        Title = "Network Infrastructure Management"
        Description = "Establish, implement, and actively manage network devices to prevent attackers from exploiting vulnerable network services and access points."
        Icon = "fas fa-network-wired"
        Safeguards = @(
            @{Id="12.1"; Title="Establish and Maintain a Network Infrastructure Management Process"; Status="implemented"},
            @{Id="12.2"; Title="Establish and Maintain a Network Infrastructure Inventory"; Status="implemented"},
            @{Id="12.3"; Title="Establish and Maintain a Network Infrastructure Configuration Management Process"; Status="implemented"},
            @{Id="12.4"; Title="Establish and Maintain a Network Infrastructure Change Management Process"; Status="implemented"},
            @{Id="12.5"; Title="Establish and Maintain a Network Infrastructure Monitoring Process"; Status="implemented"},
            @{Id="12.6"; Title="Establish and Maintain a Network Infrastructure Incident Response Process"; Status="implemented"}
        )
    },
    @{
        Number = 13
        Title = "Network Monitoring and Defense"
        Description = "Operate processes and tooling to establish and maintain comprehensive network monitoring and defense capabilities."
        Icon = "fas fa-eye"
        Safeguards = @(
            @{Id="13.1"; Title="Establish and Maintain a Network Monitoring and Defense Process"; Status="implemented"},
            @{Id="13.2"; Title="Deploy and Maintain Network Monitoring Tools"; Status="implemented"},
            @{Id="13.3"; Title="Deploy and Maintain Network Defense Tools"; Status="implemented"},
            @{Id="13.4"; Title="Deploy and Maintain Network Intrusion Detection Systems"; Status="implemented"},
            @{Id="13.5"; Title="Deploy and Maintain Network Intrusion Prevention Systems"; Status="implemented"},
            @{Id="13.6"; Title="Deploy and Maintain Network Security Information and Event Management"; Status="partial"}
        )
    },
    @{
        Number = 14
        Title = "Security Awareness and Skills Training"
        Description = "Establish and maintain a security awareness program to influence behavior among the workforce to be security conscious and properly skilled to reduce cybersecurity risks to the enterprise."
        Icon = "fas fa-graduation-cap"
        Safeguards = @(
            @{Id="14.1"; Title="Establish and Maintain a Security Awareness and Skills Training Program"; Status="implemented"},
            @{Id="14.2"; Title="Establish and Maintain a Security Awareness and Skills Training Curriculum"; Status="implemented"},
            @{Id="14.3"; Title="Establish and Maintain a Security Awareness and Skills Training Delivery Process"; Status="implemented"},
            @{Id="14.4"; Title="Establish and Maintain a Security Awareness and Skills Training Assessment Process"; Status="implemented"},
            @{Id="14.5"; Title="Establish and Maintain a Security Awareness and Skills Training Tracking Process"; Status="implemented"},
            @{Id="14.6"; Title="Establish and Maintain a Security Awareness and Skills Training Improvement Process"; Status="partial"}
        )
    },
    @{
        Number = 15
        Title = "Service Provider Management"
        Description = "Develop a process to evaluate service providers who hold sensitive data or are responsible for an enterprise's critical IT platforms or processes."
        Icon = "fas fa-handshake"
        Safeguards = @(
            @{Id="15.1"; Title="Establish and Maintain a Service Provider Management Process"; Status="implemented"},
            @{Id="15.2"; Title="Establish and Maintain a Service Provider Inventory"; Status="implemented"},
            @{Id="15.3"; Title="Establish and Maintain a Service Provider Risk Assessment Process"; Status="implemented"},
            @{Id="15.4"; Title="Establish and Maintain a Service Provider Due Diligence Process"; Status="implemented"},
            @{Id="15.5"; Title="Establish and Maintain a Service Provider Contract Management Process"; Status="implemented"},
            @{Id="15.6"; Title="Establish and Maintain a Service Provider Monitoring Process"; Status="partial"}
        )
    },
    @{
        Number = 16
        Title = "Application Software Security"
        Description = "Manage the security life cycle of in-house developed, hosted, or acquired software to prevent, detect, and remediate security weaknesses before they can impact the enterprise."
        Icon = "fas fa-code"
        Safeguards = @(
            @{Id="16.1"; Title="Establish and Maintain an Application Software Security Process"; Status="implemented"},
            @{Id="16.2"; Title="Establish and Maintain an Application Software Security Development Lifecycle"; Status="implemented"},
            @{Id="16.3"; Title="Establish and Maintain an Application Software Security Testing Process"; Status="implemented"},
            @{Id="16.4"; Title="Establish and Maintain an Application Software Security Deployment Process"; Status="implemented"},
            @{Id="16.5"; Title="Establish and Maintain an Application Software Security Maintenance Process"; Status="implemented"},
            @{Id="16.6"; Title="Establish and Maintain an Application Software Security Monitoring Process"; Status="partial"}
        )
    },
    @{
        Number = 18
        Title = "Penetration Testing"
        Description = "Test the effectiveness and resiliency of enterprise assets through identifying and exploiting weaknesses in controls (people, processes, and technology)."
        Icon = "fas fa-crosshairs"
        Safeguards = @(
            @{Id="18.1"; Title="Establish and Maintain a Penetration Testing Process"; Status="implemented"},
            @{Id="18.2"; Title="Establish and Maintain a Penetration Testing Schedule"; Status="implemented"},
            @{Id="18.3"; Title="Establish and Maintain a Penetration Testing Scope"; Status="implemented"},
            @{Id="18.4"; Title="Establish and Maintain a Penetration Testing Methodology"; Status="implemented"},
            @{Id="18.5"; Title="Establish and Maintain a Penetration Testing Reporting Process"; Status="implemented"},
            @{Id="18.6"; Title="Establish and Maintain a Penetration Testing Remediation Process"; Status="partial"}
        )
    }
)

# Generate HTML for each control
foreach ($control in $controls) {
    $safeguardsHTML = ""
    foreach ($safeguard in $control.Safeguards) {
        $safeguardsHTML += @"
                    <div class="safeguard-card">
                        <div class="safeguard-header">
                            <div class="safeguard-number">$($safeguard.Id)</div>
                            <div class="safeguard-status $($safeguard.Status)"></div>
                        </div>
                        <h3 class="safeguard-title">$($safeguard.Title)</h3>
                        <div class="safeguard-actions">
                            <button class="btn-safeguard btn-primary" onclick="viewSafeguardDetails('$($safeguard.Id)')">View Details</button>
                            <button class="btn-safeguard btn-secondary" onclick="runSafeguardAssessment('$($safeguard.Id)')">Assess</button>
                            <button class="btn-safeguard btn-secondary" onclick="viewSafeguardEvidence('$($safeguard.Id)')">Evidence</button>
                        </div>
                    </div>
"@
    }

    $html = @"
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CIS Control $($control.Number) - $($control.Title) | Air-Gapped AI Platform</title>
    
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
                <span class="logo-text">Air-Gapped AI - CIS Control $($control.Number)</span>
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
                    <div class="admin-badge">CIS CONTROL $($control.Number)</div>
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
                                <i class="$($control.Icon) nav-icon"></i>
                                <span>Control $($control.Number) - $($control.Title)</span>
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
                        <span class="breadcrumb-current">Control $($control.Number) - $($control.Title)</span>
                    </div>
                </nav>

                <!-- Control Header -->
                <div class="control-header">
                    <div class="control-number">$($control.Number.ToString("00"))</div>
                    <h1 class="control-title">$($control.Title)</h1>
                    <p class="control-description">$($control.Description)</p>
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
                    $safeguardsHTML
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
</html>
"@

    # Write the HTML file
    $filename = "control-$($control.Number.ToString("00"))-$($control.Title.ToLower() -replace ' ', '-').html"
    $filepath = "Admin_Portal/cis-controls/$filename"
    $html | Out-File -FilePath $filepath -Encoding UTF8
    Write-Host "Generated: $filename"
}

Write-Host "All remaining CIS Controls generated successfully!"



