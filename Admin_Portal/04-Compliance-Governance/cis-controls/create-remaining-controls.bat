@echo off
echo Creating remaining CIS Controls...

REM Control 11 - Data Recovery
echo Creating Control 11 - Data Recovery...
copy "control-10-malware-defenses.html" "control-11-data-recovery.html" >nul
powershell -Command "(Get-Content 'control-11-data-recovery.html') -replace 'CIS Control 10', 'CIS Control 11' -replace 'Malware Defenses', 'Data Recovery' -replace 'Control the installation, spread, and execution of malicious code', 'Establish and maintain data recovery capabilities sufficient to restore in-scope enterprise assets' -replace 'fas fa-shield-virus', 'fas fa-database' -replace 'CIS CONTROL 10', 'CIS CONTROL 11' -replace '10', '11' | Set-Content 'control-11-data-recovery.html'"

REM Control 12 - Network Infrastructure Management
echo Creating Control 12 - Network Infrastructure Management...
copy "control-10-malware-defenses.html" "control-12-network-infrastructure.html" >nul
powershell -Command "(Get-Content 'control-12-network-infrastructure.html') -replace 'CIS Control 10', 'CIS Control 12' -replace 'Malware Defenses', 'Network Infrastructure Management' -replace 'Control the installation, spread, and execution of malicious code', 'Establish, implement, and actively manage network devices to prevent attackers from exploiting vulnerable network services' -replace 'fas fa-shield-virus', 'fas fa-network-wired' -replace 'CIS CONTROL 10', 'CIS CONTROL 12' -replace '10', '12' | Set-Content 'control-12-network-infrastructure.html'"

REM Control 13 - Network Monitoring and Defense
echo Creating Control 13 - Network Monitoring and Defense...
copy "control-10-malware-defenses.html" "control-13-network-monitoring.html" >nul
powershell -Command "(Get-Content 'control-13-network-monitoring.html') -replace 'CIS Control 10', 'CIS Control 13' -replace 'Malware Defenses', 'Network Monitoring and Defense' -replace 'Control the installation, spread, and execution of malicious code', 'Operate processes and tooling to establish and maintain comprehensive network monitoring and defense capabilities' -replace 'fas fa-shield-virus', 'fas fa-eye' -replace 'CIS CONTROL 10', 'CIS CONTROL 13' -replace '10', '13' | Set-Content 'control-13-network-monitoring.html'"

REM Control 14 - Security Awareness and Skills Training
echo Creating Control 14 - Security Awareness and Skills Training...
copy "control-10-malware-defenses.html" "control-14-security-awareness.html" >nul
powershell -Command "(Get-Content 'control-14-security-awareness.html') -replace 'CIS Control 10', 'CIS Control 14' -replace 'Malware Defenses', 'Security Awareness and Skills Training' -replace 'Control the installation, spread, and execution of malicious code', 'Establish and maintain a security awareness program to influence behavior among the workforce to be security conscious' -replace 'fas fa-shield-virus', 'fas fa-graduation-cap' -replace 'CIS CONTROL 10', 'CIS CONTROL 14' -replace '10', '14' | Set-Content 'control-14-security-awareness.html'"

REM Control 15 - Service Provider Management
echo Creating Control 15 - Service Provider Management...
copy "control-10-malware-defenses.html" "control-15-service-provider.html" >nul
powershell -Command "(Get-Content 'control-15-service-provider.html') -replace 'CIS Control 10', 'CIS Control 15' -replace 'Malware Defenses', 'Service Provider Management' -replace 'Control the installation, spread, and execution of malicious code', 'Develop a process to evaluate service providers who hold sensitive data or are responsible for critical IT platforms' -replace 'fas fa-shield-virus', 'fas fa-handshake' -replace 'CIS CONTROL 10', 'CIS CONTROL 15' -replace '10', '15' | Set-Content 'control-15-service-provider.html'"

REM Control 16 - Application Software Security
echo Creating Control 16 - Application Software Security...
copy "control-10-malware-defenses.html" "control-16-application-security.html" >nul
powershell -Command "(Get-Content 'control-16-application-security.html') -replace 'CIS Control 10', 'CIS Control 16' -replace 'Malware Defenses', 'Application Software Security' -replace 'Control the installation, spread, and execution of malicious code', 'Manage the security life cycle of in-house developed, hosted, or acquired software to prevent, detect, and remediate security weaknesses' -replace 'fas fa-shield-virus', 'fas fa-code' -replace 'CIS CONTROL 10', 'CIS CONTROL 16' -replace '10', '16' | Set-Content 'control-16-application-security.html'"

REM Control 18 - Penetration Testing
echo Creating Control 18 - Penetration Testing...
copy "control-10-malware-defenses.html" "control-18-penetration-testing.html" >nul
powershell -Command "(Get-Content 'control-18-penetration-testing.html') -replace 'CIS Control 10', 'CIS Control 18' -replace 'Malware Defenses', 'Penetration Testing' -replace 'Control the installation, spread, and execution of malicious code', 'Test the effectiveness and resiliency of enterprise assets through identifying and exploiting weaknesses in controls' -replace 'fas fa-shield-virus', 'fas fa-crosshairs' -replace 'CIS CONTROL 10', 'CIS CONTROL 18' -replace '10', '18' | Set-Content 'control-18-penetration-testing.html'"

echo All remaining CIS Controls created successfully!
pause



