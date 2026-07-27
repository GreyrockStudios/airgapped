import type { ComplianceTopicConfig } from './ComplianceTopicPage';

/**
 * Compliance topic page configurations.
 * All 28+ pages are defined here and rendered via the shared ComplianceTopicPage.
 * Topic content is grounded in the Admin_Portal mockup HTML files.
 */

// Helper: short page intro for the description field
const d = (s: string) => s;

/* ============================================================
 * FINTRAC — 17 topic pages
 * ============================================================ */
export const fintracConfigs: Record<string, ComplianceTopicConfig> = {
  '24-hour-rule': {
    topic: 'FINTRAC 24-Hour Rule',
    category: 'fintrac',
    icon: 'fa-clock',
    description: d('Comprehensive 24-hour rule compliance system for Large Cash and Virtual Currency transaction reports. Track report deadlines, violations, and remediation.'),
    badge: 'Active System — Updated January 2024',
    alert: {
      type: 'info',
      message: '24-Hour Rule Requirements: All Large Cash Transaction Reports (LCTR) and Large Virtual Currency Transaction Reports (VCTR) must be submitted to FINTRAC within 24 hours of the transaction, with immediate reporting required for transactions exceeding $10,000 CAD.',
    },
    stats: [
      { label: 'Total Transactions', value: '2,847', icon: 'fa-exchange-alt', color: 'blue' },
      { label: 'Compliant Reports', value: '2,756', icon: 'fa-check-circle', color: 'green' },
      { label: 'Pending Reports', value: '67', icon: 'fa-hourglass-half', color: 'amber' },
      { label: 'Rule Violations', value: '24', icon: 'fa-exclamation-triangle', color: 'red' },
    ],
    cards: [
      { title: 'Real-time Monitoring', subtitle: 'Live Transaction Tracking', icon: 'fa-eye', risk: 'high', description: 'Real-time monitoring of all transactions to ensure 24-hour rule compliance and immediate alerting for violations.', features: ['Real-time transaction monitoring', 'Automated compliance checking', 'Immediate violation alerts', 'Compliance status tracking'], action: { label: 'Access Monitoring', primary: true } },
      { title: 'Threshold Monitoring', subtitle: 'Amount-based Alerts', icon: 'fa-chart-line', risk: 'high', description: 'Automated monitoring of transaction thresholds to identify transactions requiring immediate 24-hour rule compliance.', features: ['Automated threshold detection', 'Amount-based alerting', 'Compliance deadline tracking', 'Violation prevention'], action: { label: 'Access Monitoring', primary: true } },
      { title: 'Deadline Tracking', subtitle: 'Time-based Compliance', icon: 'fa-clock', risk: 'medium', description: 'Comprehensive deadline tracking and management to ensure all reports are submitted within the 24-hour requirement.', features: ['Deadline calculation and tracking', 'Automated reminder systems', 'Escalation procedures', 'Compliance validation'], action: { label: 'Access Tracking', primary: true } },
      { title: 'Violation Detection', subtitle: 'Compliance Enforcement', icon: 'fa-exclamation-triangle', risk: 'high', description: 'Automated detection and alerting of 24-hour rule violations with immediate escalation and remediation procedures.', features: ['Automated violation detection', 'Immediate alert generation', 'Escalation procedures', 'Remediation tracking'], action: { label: 'Access Detection', primary: true } },
      { title: 'Compliance Reporting', subtitle: 'Performance Metrics', icon: 'fa-chart-bar', risk: 'medium', description: 'Comprehensive reporting and analytics on 24-hour rule compliance performance and violation trends.', features: ['Compliance performance metrics', 'Violation trend analysis', 'Performance dashboards', 'Regulatory reporting'], action: { label: 'View Reports', primary: true } },
      { title: 'Remediation Tracking', subtitle: 'Corrective Actions', icon: 'fa-tools', risk: 'medium', description: 'Implementation of corrective actions and remediation measures to address 24-hour rule violations.', features: ['Corrective action plans', 'Remediation tracking', 'Effectiveness assessment', 'Documentation management'], action: { label: 'Manage Remediation', primary: true } },
    ],
    rows: [
      { id: 'TRX-2847', title: 'Large Cash Transaction - $24,500', status: 'compliant', category: 'LCTR', owner: 'Compliance Officer', details: 'Individual cash deposit', meta: 'Reported 4h 12m' },
      { id: 'TRX-2846', title: 'Virtual Currency - $15,200', status: 'compliant', category: 'VCTR', owner: 'Compliance Officer', details: 'BTC purchase', meta: 'Reported 8h 47m' },
      { id: 'TRX-2845', title: 'Large Cash Transaction - $11,800', status: 'pending', category: 'LCTR', owner: 'Risk Manager', details: 'Awaiting documentation', meta: 'Due in 14h 23m' },
      { id: 'TRX-2844', title: 'Cash Transaction - $10,500', status: 'non_compliant', category: 'LCTR', owner: 'Compliance Officer', details: 'Late reporting — escalated', meta: 'Overdue 3h 12m' },
    ],
  },

  'assessment-compliance': {
    topic: 'FINTRAC Assessment Compliance',
    category: 'fintrac',
    icon: 'fa-clipboard-check',
    description: d('Real-time compliance monitoring dashboard providing comprehensive overview of FINTRAC compliance status and metrics.'),
    badge: 'Real-Time Assessment',
    stats: [
      { label: 'Overall Score', value: '94%', icon: 'fa-chart-line', color: 'green' },
      { label: 'Active Assessments', value: '12', icon: 'fa-tasks', color: 'blue' },
      { label: 'Findings', value: '3', icon: 'fa-exclamation-circle', color: 'amber' },
      { label: 'Last Review', value: '15d', icon: 'fa-history', color: 'purple' },
    ],
    cards: [
      { title: 'Policy Compliance', subtitle: 'FINTRAC Requirements', icon: 'fa-file-contract', risk: 'low', description: 'Comprehensive monitoring of policy compliance, including adherence to FINTRAC requirements and regulatory obligations.', features: ['Policy mapping', 'Compliance verification', 'Real-time tracking', 'Automated alerts'], action: { label: 'View Policies', primary: true } },
      { title: 'Procedure Compliance', subtitle: 'Process Adherence', icon: 'fa-cogs', risk: 'medium', description: 'Monitoring of procedure compliance, ensuring adherence to established processes and regulatory requirements.', features: ['Procedure tracking', 'Process verification', 'Variance detection', 'Corrective actions'], action: { label: 'View Procedures', primary: true } },
      { title: 'Risk Assessment', subtitle: 'Compliance Risk', icon: 'fa-shield-alt', risk: 'low', description: 'Continuous risk assessment to identify compliance risks and emerging threats to FINTRAC compliance.', features: ['Risk scoring', 'Threat identification', 'Mitigation planning', 'Risk reporting'], action: { label: 'Run Assessment', primary: true } },
      { title: 'Training Compliance', subtitle: 'Staff Awareness', icon: 'fa-graduation-cap', risk: 'low', description: 'Monitoring of training compliance to ensure all staff complete required FINTRAC training programs.', features: ['Training tracking', 'Certification management', 'Completion rates', 'Renewal reminders'], action: { label: 'View Training', primary: true } },
    ],
    notes: [
      'Quarterly compliance assessments are required under PCMLTFR section 156.',
      'All assessment findings must be documented and tracked to closure.',
      'Senior management must review assessment results annually.',
    ],
  },

  'beneficial-ownership': {
    topic: 'FINTRAC Beneficial Ownership',
    category: 'fintrac',
    icon: 'fa-users-cog',
    description: d('Identify and verify beneficial owners of entities per PCMLTFR requirements. Track ownership chains, threshold detection, and ongoing monitoring.'),
    badge: 'Updated 2024-06-15',
    stats: [
      { label: 'Entities Tracked', value: '847', icon: 'fa-building', color: 'blue' },
      { label: 'Beneficial Owners', value: '2,341', icon: 'fa-user-tie', color: 'purple' },
      { label: 'Verified', value: '2,189', icon: 'fa-check-circle', color: 'green' },
      { label: 'Pending Review', value: '152', icon: 'fa-clock', color: 'amber' },
    ],
    cards: [
      { title: 'Corporate Registry Lookup', subtitle: 'Government Records', icon: 'fa-landmark', risk: 'low', description: 'Verification of beneficial ownership through official corporate registry databases and government records.', features: ['Provincial registry access', 'Federal corporation data', 'Historical ownership changes', 'Automated verification'], action: { label: 'Search Registry', primary: true } },
      { title: 'Document Verification', subtitle: 'Corporate Filings', icon: 'fa-file-alt', risk: 'low', description: 'Verification of beneficial ownership through official corporate documents and legal filings.', features: ['Articles of incorporation', 'Annual returns', 'Director resolutions', 'Shareholder agreements'], action: { label: 'Verify Documents', primary: true } },
      { title: 'Third-Party Databases', subtitle: 'Commercial Sources', icon: 'fa-database', risk: 'medium', description: 'Verification of beneficial ownership through third-party databases and commercial sources.', features: ['Dun & Bradstreet', 'Refinitiv World-Check', 'Local KYC vendors', 'Cross-reference validation'], action: { label: 'Query Databases', primary: true } },
      { title: '25% Threshold Detection', subtitle: 'Ownership Triggers', icon: 'fa-percentage', risk: 'medium', description: 'Automated detection of beneficial ownership thresholds (25% or more) triggering enhanced due diligence.', features: ['Threshold monitoring', 'Chain analysis', 'Multi-layer detection', 'Real-time alerts'], action: { label: 'View Thresholds', primary: true } },
    ],
    notes: [
      'A beneficial owner is any individual who owns or controls 25% or more of an entity.',
      'Records must be kept for 5 years after the business relationship ends.',
      'Reasonable measures must be taken to confirm beneficial ownership identity.',
    ],
  },

  'business-relationships': {
    topic: 'FINTRAC Business Relationships',
    category: 'fintrac',
    icon: 'fa-handshake',
    description: d('Manage client, business partner, and vendor relationships with ongoing monitoring, periodic reviews, and risk assessment.'),
    stats: [
      { label: 'Active Relationships', value: '1,243', icon: 'fa-handshake', color: 'blue' },
      { label: 'High Risk', value: '38', icon: 'fa-exclamation-circle', color: 'red' },
      { label: 'Under Review', value: '67', icon: 'fa-search', color: 'amber' },
      { label: 'Avg. Tenure', value: '4.2y', icon: 'fa-calendar', color: 'green' },
    ],
    cards: [
      { title: 'Client Relationships', subtitle: 'Individual & Corporate', icon: 'fa-user-friends', risk: 'low', description: 'Management of individual and corporate client relationships including onboarding, verification, and ongoing monitoring.', features: ['Client onboarding', 'KYC verification', 'Ongoing monitoring', 'Periodic reviews'], action: { label: 'Manage Clients', primary: true } },
      { title: 'Business Partners', subtitle: 'Strategic Alliances', icon: 'fa-briefcase', risk: 'medium', description: 'Management of strategic business partner relationships including due diligence, risk assessment, and ongoing monitoring.', features: ['Partner due diligence', 'Risk assessment', 'Contract management', 'Performance reviews'], action: { label: 'View Partners', primary: true } },
      { title: 'Third-Party Vendors', subtitle: 'Supplier Relations', icon: 'fa-truck', risk: 'medium', description: 'Management of third-party vendor relationships including supplier verification, risk assessment, and ongoing monitoring.', features: ['Vendor verification', 'Risk assessment', 'Performance tracking', 'Compliance audits'], action: { label: 'View Vendors', primary: true } },
      { title: 'Ongoing Monitoring', subtitle: 'Continuous Review', icon: 'fa-binoculars', risk: 'medium', description: 'Continuous monitoring of business relationships to identify changes in risk profile and required updates.', features: ['Risk-based monitoring', 'Event-driven reviews', 'Alert generation', 'Update tracking'], action: { label: 'View Monitoring', primary: true } },
    ],
  },

  'client-verification': {
    topic: 'Client Identity Verification',
    category: 'fintrac',
    icon: 'fa-id-card',
    description: d('Verify client identity using government-issued ID, credit bureau data, biometrics, and third-party KYC sources per PCMLTFR section 64.'),
    badge: 'Section 64 Compliant',
    stats: [
      { label: 'Verifications (YTD)', value: '4,231', icon: 'fa-user-check', color: 'blue' },
      { label: 'Success Rate', value: '98.4%', icon: 'fa-check-circle', color: 'green' },
      { label: 'Failed', value: '68', icon: 'fa-times-circle', color: 'red' },
      { label: 'Avg. Time', value: '3.2m', icon: 'fa-stopwatch', color: 'purple' },
    ],
    cards: [
      { title: 'Government ID Verification', subtitle: 'Primary Documents', icon: 'fa-id-card', risk: 'low', description: 'Verify client identity using government-issued identification documents such as driver\'s license, passport, or provincial ID card.', features: ['Driver\'s license', 'Passport verification', 'Provincial ID cards', 'Document authenticity'], action: { label: 'Verify ID', primary: true } },
      { title: 'Credit Bureau Verification', subtitle: 'Financial History', icon: 'fa-credit-card', risk: 'low', description: 'Verify client identity through credit bureau information and financial history validation.', features: ['Equifax', 'TransUnion', 'Address history', 'Identity confirmation'], action: { label: 'Query Bureau', primary: true } },
      { title: 'Biometric Verification', subtitle: 'Identity Matching', icon: 'fa-fingerprint', risk: 'low', description: 'Verify client identity using biometric data such as fingerprints, facial recognition, or voice recognition.', features: ['Facial recognition', 'Fingerprint matching', 'Voice biometrics', 'Liveness detection'], action: { label: 'Configure Biometrics', primary: true } },
      { title: 'Third-Party KYC', subtitle: 'Vendor Verification', icon: 'fa-shield-alt', risk: 'medium', description: 'Verify client identity through trusted third-party KYC service providers and digital identity networks.', features: ['Digital identity networks', 'KYC utilities', 'Cross-border verification', 'Sanctions screening'], action: { label: 'View KYC', primary: true } },
    ],
  },

  compliance: {
    topic: 'FINTRAC Compliance',
    category: 'fintrac',
    icon: 'fa-university',
    description: d('Financial Transactions and Reports Analysis Centre of Canada — Anti-Money Laundering and Anti-Terrorist Financing compliance for mortgage administrators, brokers, and lenders.'),
    badge: 'FINTRAC Oversight',
    stats: [
      { label: 'Programs', value: '17', icon: 'fa-list', color: 'blue' },
      { label: 'Active Reports', value: '142', icon: 'fa-file-alt', color: 'green' },
      { label: 'Compliance Score', value: '94%', icon: 'fa-chart-line', color: 'emerald' },
      { label: 'Findings Open', value: '3', icon: 'fa-exclamation-triangle', color: 'amber' },
    ],
    cards: [
      { title: 'AML Compliance', subtitle: 'Anti-Money Laundering', icon: 'fa-shield-alt', risk: 'low', description: 'Comprehensive AML compliance program covering all PCMLTFR requirements.', features: ['Program documentation', 'Risk assessment', 'Training records', 'Audit trail'], action: { label: 'View Program', primary: true } },
      { title: 'ATF Compliance', subtitle: 'Anti-Terrorist Financing', icon: 'fa-flag', risk: 'low', description: 'Anti-terrorist financing compliance aligned with PCMLTFR and OSFI guidelines.', features: ['Terrorist financing risk', 'Sanctions screening', 'Listed persons', 'UN sanctions'], action: { label: 'View Program', primary: true } },
      { title: 'Mortgage Brokers', subtitle: 'Sector-Specific', icon: 'fa-home', risk: 'medium', description: 'Mortgage broker compliance program per FINTRAC sector-specific guidance.', features: ['Mortgage broker guidance', 'Sector risk profile', 'Reporting obligations', 'Record keeping'], action: { label: 'View Requirements', primary: true } },
      { title: 'Administrators & Lenders', subtitle: 'Sector-Specific', icon: 'fa-landmark', risk: 'medium', description: 'Mortgage administrator and lender compliance per FINTRAC sector-specific guidance.', features: ['Administrator guidance', 'Lender guidance', 'Sector obligations', 'Compliance monitoring'], action: { label: 'View Requirements', primary: true } },
    ],
  },

  'compliance-program': {
    topic: 'FINTRAC Compliance Program',
    category: 'fintrac',
    icon: 'fa-book',
    description: d('Maintain a 6-pillar compliance program per PCMLTFR section 156: policies/procedures, risk assessment, training, monitoring, reporting, and independent review.'),
    badge: 'Section 156 — 6 Pillars',
    stats: [
      { label: 'Pillars', value: '6', icon: 'fa-th-large', color: 'blue' },
      { label: 'Compliant Pillars', value: '5', icon: 'fa-check-circle', color: 'green' },
      { label: 'Compliance Rate', value: '94%', icon: 'fa-chart-line', color: 'emerald' },
      { label: 'Last Review', value: '32d', icon: 'fa-calendar', color: 'purple' },
    ],
    cards: [
      { title: 'Client Verification', subtitle: 'Module 1', icon: 'fa-user-check', risk: 'low', description: 'Verify client identity and conduct due diligence to ensure compliance with FINTRAC requirements for mortgage administrators, brokers, and lenders.', features: ['Identity verification', 'Due diligence', 'Beneficial ownership', 'Third-party determination'], action: { label: 'View Module', primary: true } },
      { title: 'Business Relationships', subtitle: 'Module 2', icon: 'fa-handshake', risk: 'low', description: 'Manage business relationships with ongoing monitoring and periodic reviews to ensure continued compliance and risk management.', features: ['Onboarding', 'Ongoing monitoring', 'Periodic reviews', 'Risk assessment'], action: { label: 'View Module', primary: true } },
      { title: 'Beneficial Ownership', subtitle: 'Module 3', icon: 'fa-users-cog', risk: 'low', description: 'Verify beneficial ownership of corporate clients and ensure compliance with ownership disclosure requirements.', features: ['25% threshold', 'Corporate registries', 'Document verification', 'Ongoing monitoring'], action: { label: 'View Module', primary: true } },
      { title: 'Record Keeping', subtitle: 'Module 4', icon: 'fa-archive', risk: 'low', description: 'Maintain comprehensive records of all client transactions, verification, and compliance activities for minimum 5 years.', features: ['5-year retention', 'Secure storage', 'Retrieval procedures', 'Destruction controls'], action: { label: 'View Module', primary: true } },
      { title: 'Reporting Obligations', subtitle: 'Module 5', icon: 'fa-file-export', risk: 'medium', description: 'Submit required reports to FINTRAC including LCTR, VCTR, STR, and listed person reports within prescribed timeframes.', features: ['LCTR/VCTR', 'STR reporting', 'Listed persons', '24-hour rule'], action: { label: 'View Module', primary: true } },
      { title: 'Independent Review', subtitle: 'Module 6', icon: 'fa-balance-scale', risk: 'low', description: 'Conduct independent review of compliance program effectiveness at least every 2 years per regulatory requirement.', features: ['Biennial review', 'Internal audit', 'External assessor', 'Findings remediation'], action: { label: 'View Module', primary: true } },
    ],
  },

  'fsra-integration': {
    topic: 'FINTRAC-FSRA Integration',
    category: 'fintrac',
    icon: 'fa-link',
    description: d('Coordinate reporting and compliance between FINTRAC (federal AML/ATF) and FSRA (Ontario mortgage sector regulation) to avoid duplication and ensure complete coverage.'),
    stats: [
      { label: 'Joint Reports', value: '47', icon: 'fa-file-alt', color: 'blue' },
      { label: 'Compliance Rate', value: '96%', icon: 'fa-chart-line', color: 'green' },
      { label: 'Cross-References', value: '128', icon: 'fa-exchange-alt', color: 'purple' },
      { label: 'Discrepancies', value: '2', icon: 'fa-exclamation-triangle', color: 'amber' },
    ],
    cards: [
      { title: 'Reporting Coordination', subtitle: 'Dual Filing', icon: 'fa-paper-plane', risk: 'low', description: 'Coordinate reporting between FINTRAC and FSRA to ensure required reports are filed with both regulators.', features: ['Dual submission', 'Shared records', 'Reporting calendar', 'Confirmation tracking'], action: { label: 'View Coordination', primary: true } },
      { title: 'Data Sharing', subtitle: 'Inter-agency', icon: 'fa-share-alt', risk: 'low', description: 'Secure data sharing between FINTRAC and FSRA systems for compliance reporting and risk monitoring.', features: ['Secure channels', 'Data alignment', 'Audit trail', 'Privacy controls'], action: { label: 'View Sharing', primary: true } },
      { title: 'Joint Audits', subtitle: 'Coordinated Reviews', icon: 'fa-clipboard-list', risk: 'medium', description: 'Coordinate audit activities between FINTRAC and FSRA to minimize duplication and reduce compliance burden.', features: ['Audit scheduling', 'Shared findings', 'Remediation tracking', 'Joint reviews'], action: { label: 'View Audits', primary: true } },
      { title: 'Regulatory Updates', subtitle: 'Change Management', icon: 'fa-bell', risk: 'low', description: 'Track regulatory updates from both FINTRAC and FSRA to ensure compliance program alignment with current requirements.', features: ['Change tracking', 'Impact analysis', 'Implementation', 'Communication'], action: { label: 'View Updates', primary: true } },
    ],
  },

  'large-cash-reports': {
    topic: 'Large Cash Transaction Reports',
    category: 'fintrac',
    icon: 'fa-money-bill-wave',
    description: d('Detect and report cash transactions of $10,000 CAD or more to FINTRAC per PCMLTFR section 7. Includes automated detection, manual review, and pattern analysis.'),
    badge: 'Threshold: $10,000 CAD',
    stats: [
      { label: 'LCTRs (YTD)', value: '847', icon: 'fa-file-alt', color: 'blue' },
      { label: 'Auto-Detected', value: '792', icon: 'fa-robot', color: 'purple' },
      { label: 'Filed', value: '847', icon: 'fa-check-circle', color: 'green' },
      { label: 'Avg. Amount', value: '$18.4K', icon: 'fa-dollar-sign', color: 'emerald' },
    ],
    cards: [
      { title: 'Automated Detection', subtitle: 'Real-Time Monitoring', icon: 'fa-robot', risk: 'low', description: 'Automated monitoring systems that detect cash transactions meeting or exceeding the $10,000 CAD threshold in real-time.', features: ['Real-time threshold detection', 'Aggregation rules', 'Multi-transaction tracking', 'Instant alerts'], action: { label: 'View Detection', primary: true } },
      { title: 'Manual Review', subtitle: 'Analyst Workflow', icon: 'fa-user-search', risk: 'low', description: 'Manual review processes where trained staff examine cash transactions to identify those requiring LCTR reporting.', features: ['Review queue', 'Documentation check', 'Approval workflow', 'Quality assurance'], action: { label: 'Start Review', primary: true } },
      { title: 'Pattern Analysis', subtitle: 'Structuring Detection', icon: 'fa-project-diagram', risk: 'medium', description: 'Analysis of cash transaction patterns to identify potential structuring or other suspicious activities.', features: ['Smurfing detection', 'Pattern recognition', 'Cross-reference checks', 'Suspicious activity flag'], action: { label: 'View Patterns', primary: true } },
      { title: 'Filing & Submission', subtitle: 'FINTRAC F2R', icon: 'fa-paper-plane', risk: 'low', description: 'Submit LCTR filings to FINTRAC via F2R (Future Reporting) system with required transaction details.', features: ['F2R integration', 'Required fields', 'Receipt confirmation', 'Archive'], action: { label: 'Submit Report', primary: true } },
    ],
  },

  'listed-person-reports': {
    topic: 'FINTRAC Listed Person Reports',
    category: 'fintrac',
    icon: 'fa-user-slash',
    description: d('Report property and transactions involving listed persons per PCMLTFR section 7.1. Includes sanctions screening, property transactions, and financial activity monitoring.'),
    badge: 'Section 7.1',
    alert: {
      type: 'warning',
      message: 'Ministerial Directives add additional listed persons beyond the standard sanctions lists. Ensure all current directives are reflected in your screening process.',
    },
    stats: [
      { label: 'List Hits', value: '12', icon: 'fa-bullseye', color: 'red' },
      { label: 'Properties Monitored', value: '47', icon: 'fa-home', color: 'blue' },
      { label: 'False Positives', value: '8', icon: 'fa-times', color: 'amber' },
      { label: 'Reports Filed', value: '4', icon: 'fa-paper-plane', color: 'green' },
    ],
    cards: [
      { title: 'Sanctions Screening', subtitle: 'List Monitoring', icon: 'fa-list-alt', risk: 'low', description: 'Automated monitoring of sanctions lists and watchlists to identify transactions involving listed persons or entities.', features: ['Real-time screening', 'Multiple sanctions lists', 'PEP integration', 'Update alerts'], action: { label: 'View Screening', primary: true } },
      { title: 'Property Transactions', subtitle: 'Real Estate', icon: 'fa-home', risk: 'medium', description: 'Comprehensive screening of property transactions to identify involvement of listed persons or entities.', features: ['Property records', 'Buyer/seller screening', 'Beneficial owner check', 'Transaction monitoring'], action: { label: 'View Properties', primary: true } },
      { title: 'Financial Activity', subtitle: 'Transaction Monitoring', icon: 'fa-chart-line', risk: 'medium', description: 'Monitoring of financial activities and transactions to identify involvement of listed persons or entities.', features: ['Transaction screening', 'Cross-account tracking', 'Threshold alerts', 'Audit trail'], action: { label: 'View Activity', primary: true } },
      { title: 'Directive Tracking', subtitle: 'Ministerial Updates', icon: 'fa-gavel', risk: 'medium', description: 'Track current Ministerial Directives and ensure screening reflects all listed persons per current regulations.', features: ['Directive updates', 'Effective dates', 'Impact analysis', 'Compliance status'], action: { label: 'View Directives', primary: true } },
    ],
  },

  'ministerial-directives': {
    topic: 'FINTRAC Ministerial Directives',
    category: 'fintrac',
    icon: 'fa-gavel',
    description: d('Comply with all Ministerial Directives issued under PCMLTFR. Track directives, application requirements, and ongoing compliance monitoring.'),
    badge: 'Regulatory Updates',
    stats: [
      { label: 'Active Directives', value: '7', icon: 'fa-gavel', color: 'blue' },
      { label: 'Compliant', value: '6', icon: 'fa-check-circle', color: 'green' },
      { label: 'Under Review', value: '1', icon: 'fa-search', color: 'amber' },
      { label: 'Last Update', value: '14d', icon: 'fa-calendar', color: 'purple' },
    ],
    cards: [
      { title: 'Directives Overview', subtitle: 'Active List', icon: 'fa-list', risk: 'low', description: 'Comprehensive overview of all active ministerial directives, including requirements, deadlines, and compliance status.', features: ['All directives', 'Effective dates', 'Requirements', 'Compliance status'], action: { label: 'View Directives', primary: true } },
      { title: 'Application Process', subtitle: 'Implementation', icon: 'fa-cogs', risk: 'low', description: 'Systematic application of ministerial directives to ensure compliance with regulatory requirements and obligations.', features: ['Implementation workflow', 'Process mapping', 'Training', 'Verification'], action: { label: 'Apply Directive', primary: true } },
      { title: 'Compliance Monitoring', subtitle: 'Ongoing Tracking', icon: 'fa-binoculars', risk: 'medium', description: 'Continuous monitoring of compliance with ministerial directives to ensure ongoing adherence to regulatory requirements.', features: ['Continuous monitoring', 'Alert generation', 'Reporting', 'Audit support'], action: { label: 'View Monitoring', primary: true } },
      { title: 'Update Tracking', subtitle: 'Change Management', icon: 'fa-sync', risk: 'low', description: 'Track updates and amendments to ministerial directives to ensure compliance program reflects current requirements.', features: ['Version control', 'Change tracking', 'Notifications', 'Impact analysis'], action: { label: 'Track Updates', primary: true } },
    ],
  },

  'penalties-management': {
    topic: 'FINTRAC Penalties Management',
    category: 'fintrac',
    icon: 'fa-exclamation-circle',
    description: d('Track and manage FINTRAC administrative monetary penalties (AMPs), violations, and enforcement actions. Includes prevention monitoring and remediation.'),
    badge: 'Enforcement Tracking',
    stats: [
      { label: 'AMPs (YTD)', value: '0', icon: 'fa-dollar-sign', color: 'green' },
      { label: 'Violations', value: '2', icon: 'fa-exclamation-circle', color: 'amber' },
      { label: 'Resolved', value: '1', icon: 'fa-check-circle', color: 'green' },
      { label: 'Prevention Score', value: '92%', icon: 'fa-shield-alt', color: 'emerald' },
    ],
    cards: [
      { title: 'AMPs Tracking', subtitle: 'Penalty Records', icon: 'fa-dollar-sign', risk: 'low', description: 'Comprehensive tracking and management of FINTRAC administrative monetary penalties, including assessment details, violation types, and penalty amounts.', features: ['Penalty records', 'Amount tracking', 'Status monitoring', 'Payment tracking'], action: { label: 'View AMPs', primary: true } },
      { title: 'Violations Tracking', subtitle: 'Enforcement Cases', icon: 'fa-exclamation-triangle', risk: 'medium', description: 'Systematic tracking and management of FINTRAC violations that may result in administrative monetary penalties, including violation types and severity.', features: ['Violation records', 'Severity scoring', 'Case management', 'Resolution tracking'], action: { label: 'View Violations', primary: true } },
      { title: 'Prevention Monitoring', subtitle: 'Proactive Controls', icon: 'fa-shield-alt', risk: 'low', description: 'Continuous monitoring of compliance activities to prevent violations and reduce the risk of administrative monetary penalties.', features: ['Proactive monitoring', 'Risk indicators', 'Early warning', 'Mitigation actions'], action: { label: 'Run Monitoring', primary: true } },
      { title: 'Remediation', subtitle: 'Corrective Actions', icon: 'fa-tools', risk: 'medium', description: 'Implement corrective actions and remediation measures to address identified violations and prevent recurrence.', features: ['Action plans', 'Implementation tracking', 'Effectiveness assessment', 'Documentation'], action: { label: 'Manage Remediation', primary: true } },
    ],
  },

  'pep-screening': {
    topic: 'PEP Screening',
    category: 'fintrac',
    icon: 'fa-user-tie',
    description: d('Screen clients for Politically Exposed Persons (PEPs) including domestic, foreign, international organization heads, and family members per enhanced due diligence requirements.'),
    badge: 'Enhanced Due Diligence',
    stats: [
      { label: 'PEP Screenings (YTD)', value: '4,231', icon: 'fa-search', color: 'blue' },
      { label: 'PEP Matches', value: '47', icon: 'fa-bullseye', color: 'amber' },
      { label: 'False Positives', value: '23', icon: 'fa-times', color: 'purple' },
      { label: 'Enhanced Review', value: '24', icon: 'fa-search-plus', color: 'red' },
    ],
    cards: [
      { title: 'Domestic PEPs', subtitle: 'Canadian Officials', icon: 'fa-flag', risk: 'low', description: 'Screen against official government databases of politically exposed persons from Canada including federal, provincial, and municipal levels.', features: ['Federal officials', 'Provincial officials', 'Municipal officials', 'Judicial officers'], action: { label: 'Screen Domestic', primary: true } },
      { title: 'Foreign PEPs', subtitle: 'International Officials', icon: 'fa-globe', risk: 'medium', description: 'Screen against foreign government databases of politically exposed persons from countries where the client has connections.', features: ['Foreign officials', 'Diplomatic corps', 'Heads of state', 'Government ministers'], action: { label: 'Screen Foreign', primary: true } },
      { title: 'International Organizations', subtitle: 'UN, World Bank, IMF', icon: 'fa-university', risk: 'low', description: 'Screen for heads of international organizations including UN, World Bank, IMF, and other major international bodies.', features: ['UN agencies', 'World Bank', 'IMF', 'Regional development banks'], action: { label: 'Screen IOs', primary: true } },
      { title: 'Family Members', subtitle: 'Close Associates', icon: 'fa-users', risk: 'medium', description: 'Screen for family members of PEPs including spouses, children, parents, and siblings who may be subject to enhanced due diligence.', features: ['Spouses', 'Children', 'Parents', 'Close associates'], action: { label: 'Screen Family', primary: true } },
    ],
    notes: [
      'Enhanced due diligence is required for all PEP relationships regardless of risk score.',
      'Source of wealth and source of funds must be documented for PEP relationships.',
      'Senior management approval is required before onboarding PEP relationships.',
    ],
  },

  'record-keeping': {
    topic: 'FINTRAC Record Keeping',
    category: 'fintrac',
    icon: 'fa-archive',
    description: d('Maintain all required records for minimum 5 years per PCMLTFR section 6. Includes client ID, transactions, business relationships, and risk assessments.'),
    badge: 'Section 6 — 5 Year Retention',
    stats: [
      { label: 'Records', value: '128,492', icon: 'fa-folder-open', color: 'blue' },
      { label: 'Retention Rate', value: '100%', icon: 'fa-check-circle', color: 'green' },
      { label: 'Storage Used', value: '847GB', icon: 'fa-hdd', color: 'purple' },
      { label: 'Retrievals (YTD)', value: '342', icon: 'fa-search', color: 'amber' },
    ],
    cards: [
      { title: 'Client Identification Records', subtitle: 'Identity Documentation', icon: 'fa-id-card', risk: 'low', description: 'Records of client identification and verification processes, including government-issued ID, address verification, and identity confirmation.', features: ['ID documents', 'Verification records', 'Address proof', 'Identity confirmation'], action: { label: 'View Records', primary: true } },
      { title: 'Transaction Records', subtitle: 'All Transactions', icon: 'fa-exchange-alt', risk: 'low', description: 'Comprehensive records of all transactions, including large cash transactions, virtual currency transactions, and suspicious transactions.', features: ['LCTR records', 'VCTR records', 'STR records', 'Transaction details'], action: { label: 'View Records', primary: true } },
      { title: 'Business Relationship Records', subtitle: 'Client Documentation', icon: 'fa-handshake', risk: 'low', description: 'Records of business relationships, including client onboarding, ongoing monitoring, and relationship management documentation.', features: ['Onboarding forms', 'Risk assessments', 'Monitoring notes', 'Relationship history'], action: { label: 'View Records', primary: true } },
      { title: 'Retention Management', subtitle: '5-Year Policy', icon: 'fa-calendar-check', risk: 'low', description: 'Automated retention management to ensure records are retained for 5 years and securely destroyed thereafter.', features: ['5-year retention', 'Automated deletion', 'Legal hold support', 'Audit trail'], action: { label: 'View Policy', primary: true } },
    ],
  },

  'sanctions-evasion': {
    topic: 'FINTRAC Sanctions Evasion',
    category: 'fintrac',
    icon: 'fa-ban',
    description: d('Detect and prevent sanctions evasion through pattern analysis, corporate structure analysis, and geographic risk monitoring.'),
    badge: 'Sanctions Compliance',
    alert: {
      type: 'danger',
      message: 'Sanctions evasion is a serious violation. Suspicious transactions must be reported via STR immediately. False negatives can result in significant penalties.',
    },
    stats: [
      { label: 'Sanctions Lists', value: '47', icon: 'fa-list', color: 'blue' },
      { label: 'Entities Screened', value: '12,847', icon: 'fa-building', color: 'purple' },
      { label: 'High-Risk Matches', value: '8', icon: 'fa-exclamation-circle', color: 'red' },
      { label: 'Investigations', value: '3', icon: 'fa-search', color: 'amber' },
    ],
    cards: [
      { title: 'Pattern Analysis', subtitle: 'Behavioral Detection', icon: 'fa-project-diagram', risk: 'high', description: 'Advanced pattern analysis to identify suspicious transaction patterns that may indicate sanctions evasion attempts.', features: ['Pattern recognition', 'ML-based detection', 'Anomaly detection', 'Behavioral analysis'], action: { label: 'Run Analysis', primary: true } },
      { title: 'Corporate Structure Analysis', subtitle: 'Shell Company Detection', icon: 'fa-sitemap', risk: 'high', description: 'Comprehensive analysis of corporate structures to identify shell companies and complex ownership arrangements used for sanctions evasion.', features: ['Structure mapping', 'UBO analysis', 'Shell company indicators', 'Complexity scoring'], action: { label: 'Analyze Structures', primary: true } },
      { title: 'Geographic Analysis', subtitle: 'Location-Based Risk', icon: 'fa-map-marked-alt', risk: 'medium', description: 'Geographic analysis of transactions and entities to identify potential sanctions evasion through location-based activities.', features: ['High-risk jurisdictions', 'Geographic clustering', 'Cross-border analysis', 'Sanctions geography'], action: { label: 'View Geography', primary: true } },
      { title: 'Sanctions Screening', subtitle: 'List Monitoring', icon: 'fa-list-alt', risk: 'medium', description: 'Continuous screening against updated sanctions lists including OFAC, UN, EU, and Canadian listed persons.', features: ['OFAC SDN', 'UN sanctions', 'EU sanctions', 'Canadian autonomous'], action: { label: 'Run Screening', primary: true } },
    ],
  },

  'suspicious-transaction-reports': {
    topic: 'Suspicious Transaction Reports',
    category: 'fintrac',
    icon: 'fa-search-dollar',
    description: d('Detect and report suspicious transactions to FINTRAC per PCMLTFR section 7. Includes automated monitoring, manual review, and behavioral analysis.'),
    badge: 'STR Filing',
    stats: [
      { label: 'STRs (YTD)', value: '142', icon: 'fa-file-alt', color: 'blue' },
      { label: 'Auto-Detected', value: '89', icon: 'fa-robot', color: 'purple' },
      { label: 'Filed', value: '142', icon: 'fa-check-circle', color: 'green' },
      { label: 'Avg. Time to File', value: '4.2d', icon: 'fa-stopwatch', color: 'amber' },
    ],
    cards: [
      { title: 'Automated Detection', subtitle: 'AI/ML Monitoring', icon: 'fa-robot', risk: 'low', description: 'Automated monitoring systems that use AI and machine learning to identify suspicious transaction patterns and behaviors.', features: ['ML-based detection', 'Pattern recognition', 'Real-time alerts', 'Anomaly scoring'], action: { label: 'View Detection', primary: true } },
      { title: 'Manual Review', subtitle: 'Analyst Workflow', icon: 'fa-user-search', risk: 'low', description: 'Manual review processes where trained analysts examine transactions for suspicious activity and patterns.', features: ['Review queue', 'Documentation', 'Approval workflow', 'Investigation notes'], action: { label: 'Start Review', primary: true } },
      { title: 'Behavioral Analysis', subtitle: 'Customer Profiling', icon: 'fa-user-chart', risk: 'medium', description: 'Analysis of customer behavior patterns to identify deviations from normal activity that may indicate suspicious behavior.', features: ['Behavioral baselines', 'Deviation detection', 'Risk scoring', 'Trend analysis'], action: { label: 'View Profiling', primary: true } },
      { title: 'STR Filing', subtitle: 'FINTRAC Submission', icon: 'fa-paper-plane', risk: 'low', description: 'Submit STR filings to FINTRAC via F2R system with required narrative details and supporting documentation.', features: ['F2R submission', 'Narrative templates', 'Supporting docs', 'Confirmation'], action: { label: 'Submit STR', primary: true } },
    ],
  },

  'third-party-determination': {
    topic: 'FINTRAC Third Party Determination',
    category: 'fintrac',
    icon: 'fa-user-friends',
    description: d('Determine if a transaction is being conducted on behalf of a third party per PCMLTFR section 6.1. Includes automated analysis, relationship mapping, and documentation review.'),
    badge: 'Section 6.1',
    stats: [
      { label: 'Determinations (YTD)', value: '847', icon: 'fa-search', color: 'blue' },
      { label: 'Third-Party Identified', value: '128', icon: 'fa-user-plus', color: 'amber' },
      { label: 'Verified', value: '128', icon: 'fa-check-circle', color: 'green' },
      { label: 'Enhanced Due Diligence', value: '42', icon: 'fa-search-plus', color: 'red' },
    ],
    cards: [
      { title: 'Transaction Analysis', subtitle: 'Pattern Detection', icon: 'fa-search-dollar', risk: 'low', description: 'Automated analysis of transaction patterns, amounts, and characteristics to identify potential third party involvement.', features: ['Pattern analysis', 'Amount detection', 'Multi-party indicators', 'Real-time flagging'], action: { label: 'Analyze Transactions', primary: true } },
      { title: 'Relationship Mapping', subtitle: 'Entity Connections', icon: 'fa-project-diagram', risk: 'medium', description: 'Analysis of client relationships and connections to identify potential third party involvement in transactions.', features: ['Relationship graph', 'Connection analysis', 'UBO mapping', 'Network analysis'], action: { label: 'View Relationships', primary: true } },
      { title: 'Documentation Review', subtitle: 'Record Verification', icon: 'fa-file-alt', risk: 'low', description: 'Review of transaction documentation and supporting materials to identify third party involvement.', features: ['Document review', 'Authorization records', 'Power of attorney', 'Source of funds'], action: { label: 'Review Documents', primary: true } },
      { title: 'Third-Party Verification', subtitle: 'Identification', icon: 'fa-user-check', risk: 'medium', description: 'Verification of third-party identity using same methods as client verification per regulatory requirements.', features: ['Identity verification', 'Due diligence', 'Risk assessment', 'Ongoing monitoring'], action: { label: 'Verify Third Party', primary: true } },
    ],
  },

  'virtual-currency-reports': {
    topic: 'Virtual Currency Transaction Reports',
    category: 'fintrac',
    icon: 'fa-bitcoin-sign',
    description: d('Report virtual currency transactions of $10,000 CAD or more to FINTRAC. Includes exchange monitoring, blockchain analysis, and wallet tracking.'),
    badge: 'Threshold: $10,000 CAD',
    stats: [
      { label: 'VCTRs (YTD)', value: '124', icon: 'fa-bitcoin-sign', color: 'blue' },
      { label: 'Wallets Monitored', value: '847', icon: 'fa-wallet', color: 'purple' },
      { label: 'Exchanges Tracked', value: '12', icon: 'fa-exchange-alt', color: 'amber' },
      { label: 'Suspicious Activity', value: '4', icon: 'fa-exclamation-triangle', color: 'red' },
    ],
    cards: [
      { title: 'Exchange Monitoring', subtitle: 'Virtual Currency Exchanges', icon: 'fa-exchange-alt', risk: 'medium', description: 'Monitoring of virtual currency exchange activities and transactions to identify large transactions requiring reporting.', features: ['Exchange integration', 'Real-time monitoring', 'Threshold detection', 'Transaction tracking'], action: { label: 'Monitor Exchanges', primary: true } },
      { title: 'Blockchain Analysis', subtitle: 'On-Chain Tracking', icon: 'fa-link', risk: 'medium', description: 'Advanced blockchain analysis tools to track virtual currency transactions and identify suspicious patterns.', features: ['Chain analysis', 'Wallet clustering', 'Fund tracing', 'Risk scoring'], action: { label: 'Run Blockchain Analysis', primary: true } },
      { title: 'Wallet Tracking', subtitle: 'Address Monitoring', icon: 'fa-wallet', risk: 'medium', description: 'Track identified virtual currency wallets associated with clients and monitor for large transactions.', features: ['Wallet attribution', 'Balance monitoring', 'Transaction alerts', 'Risk profiling'], action: { label: 'Track Wallets', primary: true } },
      { title: 'VCTR Filing', subtitle: 'FINTRAC Submission', icon: 'fa-paper-plane', risk: 'low', description: 'Submit VCTR filings to FINTRAC with required virtual currency transaction details including wallet addresses and exchange info.', features: ['F2R integration', 'Wallet attribution', 'Exchange details', 'Confirmation'], action: { label: 'Submit VCTR', primary: true } },
    ],
  },
};

/* ============================================================
 * FSRA — 8 topic pages (task said 10; actually 8 mockups)
 * ============================================================ */
export const fsraConfigs: Record<string, ComplianceTopicConfig> = {
  'audit-trail': {
    topic: 'FSRA Audit Trail',
    category: 'fsra',
    icon: 'fa-fingerprint',
    description: d('Compliance Monitoring and Audit Trail Management for FSRA-regulated entities. Track all compliance activities, decisions, and supporting evidence.'),
    badge: 'FSRA Audit Trail',
    stats: [
      { label: 'Audit Events', value: '24,847', icon: 'fa-list', color: 'blue' },
      { label: 'Compliance Rate', value: '96%', icon: 'fa-chart-line', color: 'green' },
      { label: 'Active Audits', value: '4', icon: 'fa-search', color: 'amber' },
      { label: 'Last Audit', value: '12d', icon: 'fa-history', color: 'purple' },
    ],
    cards: [
      { title: 'Client Identification Audits', subtitle: 'KYC Reviews', icon: 'fa-id-card', risk: 'low', description: 'Audits of client identification and verification processes to ensure compliance with FSRA requirements.', features: ['KYC verification', 'Document audits', 'Process reviews', 'Findings tracking'], action: { label: 'View Audits', primary: true } },
      { title: 'Transaction Audits', subtitle: 'Activity Reviews', icon: 'fa-exchange-alt', risk: 'low', description: 'Audit transaction monitoring and reporting processes to ensure compliance with FSRA requirements.', features: ['Transaction audits', 'Reporting reviews', 'Threshold compliance', 'Document trails'], action: { label: 'View Audits', primary: true } },
      { title: 'Compliance Program Audits', subtitle: 'Program Reviews', icon: 'fa-book', risk: 'low', description: 'Audit compliance program effectiveness including training, monitoring, and governance activities.', features: ['Program audits', 'Training reviews', 'Governance assessments', 'Effectiveness measurement'], action: { label: 'View Audits', primary: true } },
      { title: 'Audit Trail Reporting', subtitle: 'FSRA Reports', icon: 'fa-file-export', risk: 'low', description: 'Generate audit trail reports for FSRA submission with required documentation and supporting evidence.', features: ['Report generation', 'Evidence collection', 'Submission tracking', 'Archive'], action: { label: 'Generate Report', primary: true } },
    ],
  },

  compliance: {
    topic: 'FSRA Compliance',
    category: 'fsra',
    icon: 'fa-university',
    description: d('Financial Services Regulatory Authority of Ontario compliance monitoring and reporting. Covers mortgage brokers, administrators, and lenders operating in Ontario.'),
    badge: 'FSRA Oversight',
    stats: [
      { label: 'Active Programs', value: '8', icon: 'fa-list', color: 'blue' },
      { label: 'Compliance Score', value: '92%', icon: 'fa-chart-line', color: 'green' },
      { label: 'Findings Open', value: '4', icon: 'fa-exclamation-triangle', color: 'amber' },
      { label: 'Last Review', value: '8d', icon: 'fa-calendar', color: 'purple' },
    ],
    cards: [
      { title: 'Mortgage Broker Compliance', subtitle: 'Sector-Specific', icon: 'fa-home', risk: 'medium', description: 'Mortgage broker compliance per FSRA requirements including licensing, conduct, and reporting obligations.', features: ['Licensing', 'Conduct standards', 'Reporting', 'Continuing education'], action: { label: 'View Requirements', primary: true } },
      { title: 'Administrator Compliance', subtitle: 'Sector-Specific', icon: 'fa-landmark', risk: 'medium', description: 'Mortgage administrator compliance per FSRA requirements including fiduciary duties and reporting.', features: ['Fiduciary duties', 'Reporting', 'Trust accounting', 'Disclosure'], action: { label: 'View Requirements', primary: true } },
      { title: 'Lender Compliance', subtitle: 'Sector-Specific', icon: 'fa-money-bill-alt', risk: 'medium', description: 'Mortgage lender compliance per FSRA requirements including lending practices and disclosure.', features: ['Lending practices', 'Disclosure', 'Reporting', 'Risk management'], action: { label: 'View Requirements', primary: true } },
      { title: 'Conduct Standards', subtitle: 'Industry Standards', icon: 'fa-handshake', risk: 'low', description: 'Industry conduct standards per FSRA guidance including ethics, conflicts of interest, and fair treatment.', features: ['Ethics', 'Conflicts of interest', 'Fair treatment', 'Suitability'], action: { label: 'View Standards', primary: true } },
    ],
  },

  'compliance-program': {
    topic: 'FSRA Compliance Program',
    category: 'fsra',
    icon: 'fa-book',
    description: d('Maintain an effective FSRA compliance program with policies, procedures, training, monitoring, and reporting per regulatory expectations.'),
    stats: [
      { label: 'Policies', value: '34', icon: 'fa-file-contract', color: 'blue' },
      { label: 'Procedures', value: '127', icon: 'fa-list-ol', color: 'purple' },
      { label: 'Trained Staff', value: '94%', icon: 'fa-user-graduate', color: 'green' },
      { label: 'Last Review', value: '28d', icon: 'fa-calendar', color: 'amber' },
    ],
    cards: [
      { title: 'Policies', subtitle: 'Governance', icon: 'fa-file-contract', risk: 'low', description: 'Comprehensive policy framework covering all regulatory requirements and operational procedures.', features: ['Policy library', 'Version control', 'Approval workflow', 'Distribution'], action: { label: 'View Policies', primary: true } },
      { title: 'Procedures', subtitle: 'Operational', icon: 'fa-list-ol', risk: 'low', description: 'Detailed operational procedures for all compliance activities and regulatory requirements.', features: ['Procedure library', 'Step-by-step', 'Roles & responsibilities', 'Review schedule'], action: { label: 'View Procedures', primary: true } },
      { title: 'Training', subtitle: 'Staff Awareness', icon: 'fa-user-graduate', risk: 'low', description: 'Comprehensive training program for all staff on compliance requirements and procedures.', features: ['Training modules', 'Completion tracking', 'Certification', 'Renewal'], action: { label: 'View Training', primary: true } },
      { title: 'Monitoring', subtitle: 'Ongoing Oversight', icon: 'fa-binoculars', risk: 'low', description: 'Continuous monitoring of compliance activities to identify and address issues proactively.', features: ['Continuous monitoring', 'Alert generation', 'Issue tracking', 'Reporting'], action: { label: 'View Monitoring', primary: true } },
    ],
  },

  'money-laundering-compliance': {
    topic: 'FSRA Money Laundering Compliance',
    category: 'fsra',
    icon: 'fa-shield-alt',
    description: d('Money laundering compliance per FSRA requirements aligned with PCMLTFR. Includes transaction monitoring, suspicious activity reporting, and customer due diligence.'),
    badge: 'AML Compliance',
    stats: [
      { label: 'Transactions (YTD)', value: '47,234', icon: 'fa-exchange-alt', color: 'blue' },
      { label: 'Suspicious Activity', value: '47', icon: 'fa-exclamation-circle', color: 'amber' },
      { label: 'Reports Filed', value: '47', icon: 'fa-paper-plane', color: 'green' },
      { label: 'Compliance Rate', value: '94%', icon: 'fa-chart-line', color: 'emerald' },
    ],
    cards: [
      { title: 'Transaction Monitoring', subtitle: 'Activity Detection', icon: 'fa-binoculars', risk: 'low', description: 'Continuous monitoring of transactions to identify suspicious activity requiring investigation.', features: ['Real-time monitoring', 'Pattern detection', 'Threshold alerts', 'Investigation queue'], action: { label: 'View Monitoring', primary: true } },
      { title: 'Customer Due Diligence', subtitle: 'CDD/EDD', icon: 'fa-user-check', risk: 'medium', description: 'Customer due diligence including standard CDD and enhanced due diligence for high-risk customers.', features: ['CDD procedures', 'EDD for high-risk', 'Beneficial ownership', 'Ongoing monitoring'], action: { label: 'View CDD', primary: true } },
      { title: 'Suspicious Activity Reporting', subtitle: 'SAR Filing', icon: 'fa-file-export', risk: 'low', description: 'File suspicious activity reports to FINTRAC per regulatory requirements within prescribed timeframes.', features: ['SAR workflow', 'Narrative templates', 'F2R submission', 'Tracking'], action: { label: 'File SAR', primary: true } },
      { title: 'Risk Assessment', subtitle: 'ML/TF Risk', icon: 'fa-chart-pie', risk: 'medium', description: 'Comprehensive risk assessment for money laundering and terrorist financing exposure per regulatory expectations.', features: ['Risk framework', 'Customer risk', 'Geographic risk', 'Product risk'], action: { label: 'Run Assessment', primary: true } },
    ],
  },

  'record-keeping': {
    topic: 'FSRA Record Keeping',
    category: 'fsra',
    icon: 'fa-archive',
    description: d('Maintain all required records per FSRA requirements including mortgage transactions, client documentation, and compliance program records.'),
    stats: [
      { label: 'Records', value: '92,481', icon: 'fa-folder-open', color: 'blue' },
      { label: 'Retention Rate', value: '100%', icon: 'fa-check-circle', color: 'green' },
      { label: 'Mortgage Files', value: '4,847', icon: 'fa-home', color: 'purple' },
      { label: 'Retrievals (YTD)', value: '289', icon: 'fa-search', color: 'amber' },
    ],
    cards: [
      { title: 'Mortgage Transaction Records', subtitle: 'Core Files', icon: 'fa-home', risk: 'low', description: 'Mortgage transactions and related documentation including applications, approvals, and disclosures.', features: ['Application records', 'Approval documentation', 'Disclosure records', 'Closing files'], action: { label: 'View Records', primary: true } },
      { title: 'Client Records', subtitle: 'Customer Files', icon: 'fa-user-friends', risk: 'low', description: 'Client identification and verification records for all mortgage customers and counterparties.', features: ['KYC records', 'Verification docs', 'Beneficial ownership', 'Risk assessments'], action: { label: 'View Records', primary: true } },
      { title: 'Compliance Records', subtitle: 'Program Documentation', icon: 'fa-book', risk: 'low', description: 'Compliance program documentation and training records for FSRA inspection and review.', features: ['Program docs', 'Training records', 'Audit reports', 'Findings'], action: { label: 'View Records', primary: true } },
      { title: 'Retention Management', subtitle: 'Lifecycle Policy', icon: 'fa-calendar-check', risk: 'low', description: 'Automated retention management per FSRA requirements with secure storage and retrieval procedures.', features: ['Retention schedule', 'Secure storage', 'Retrieval procedures', 'Disposal controls'], action: { label: 'View Policy', primary: true } },
    ],
  },

  'reporting-obligations': {
    topic: 'FSRA Reporting Obligations',
    category: 'fsra',
    icon: 'fa-file-export',
    description: d('Meet all FSRA reporting obligations including financial returns, regulatory reports, and adverse event notifications.'),
    badge: 'Regulatory Reporting',
    stats: [
      { label: 'Reports Due (YTD)', value: '24', icon: 'fa-calendar', color: 'blue' },
      { label: 'Reports Submitted', value: '23', icon: 'fa-check-circle', color: 'green' },
      { label: 'Outstanding', value: '1', icon: 'fa-exclamation-circle', color: 'amber' },
      { label: 'On-Time Rate', value: '96%', icon: 'fa-clock', color: 'emerald' },
    ],
    cards: [
      { title: 'Financial Returns', subtitle: 'Quarterly/Annual', icon: 'fa-chart-line', risk: 'low', description: 'File financial returns with FSRA per required schedule including quarterly and annual submissions.', features: ['Schedule tracking', 'Data collection', 'Submission workflow', 'Confirmation'], action: { label: 'View Returns', primary: true } },
      { title: 'Regulatory Reports', subtitle: 'Periodic', icon: 'fa-file-export', risk: 'low', description: 'Reports of suspicious transactions to FINTRAC, large cash transactions, and other regulatory reports.', features: ['STR reporting', 'LCTR reporting', 'Compliance reports', 'Submission tracking'], action: { label: 'View Reports', primary: true } },
      { title: 'Adverse Event Notifications', subtitle: 'Real-Time', icon: 'fa-bell', risk: 'high', description: 'Notifications to FSRA of adverse events including regulatory actions, legal proceedings, and material incidents.', features: ['Event detection', 'Notification workflow', 'FSRA contact', 'Documentation'], action: { label: 'Notify FSRA', primary: true } },
      { title: 'Reporting Calendar', subtitle: 'Schedule', icon: 'fa-calendar-alt', risk: 'low', description: 'Comprehensive calendar of all reporting obligations with deadlines and responsible parties.', features: ['Calendar view', 'Deadline alerts', 'Responsibility assignment', 'Status tracking'], action: { label: 'View Calendar', primary: true } },
    ],
  },

  'risk-assessment': {
    topic: 'FSRA Risk Assessment',
    category: 'fsra',
    icon: 'fa-chart-pie',
    description: d('Conduct comprehensive risk assessment per FSRA expectations covering enterprise, operational, regulatory, and conduct risks.'),
    stats: [
      { label: 'Risk Categories', value: '12', icon: 'fa-list', color: 'blue' },
      { label: 'High Risks', value: '3', icon: 'fa-exclamation-circle', color: 'red' },
      { label: 'Mitigation Plans', value: '12', icon: 'fa-tasks', color: 'amber' },
      { label: 'Last Assessment', value: '45d', icon: 'fa-calendar', color: 'purple' },
    ],
    cards: [
      { title: 'Enterprise Risk', subtitle: 'Top-Down', icon: 'fa-building', risk: 'medium', description: 'Enterprise-wide risk assessment covering strategic, financial, operational, and reputational risks.', features: ['Strategic risk', 'Financial risk', 'Operational risk', 'Reputational risk'], action: { label: 'View Enterprise Risk', primary: true } },
      { title: 'Conduct Risk', subtitle: 'Behaviour', icon: 'fa-handshake', risk: 'medium', description: 'Conduct risk assessment covering ethics, conflicts of interest, fair treatment, and culture.', features: ['Ethics', 'Conflicts of interest', 'Fair treatment', 'Culture'], action: { label: 'View Conduct Risk', primary: true } },
      { title: 'Regulatory Risk', subtitle: 'Compliance', icon: 'fa-gavel', risk: 'low', description: 'Regulatory risk assessment covering all applicable FSRA requirements and reporting obligations.', features: ['Regulatory mapping', 'Compliance tracking', 'Change management', 'Reporting'], action: { label: 'View Regulatory Risk', primary: true } },
      { title: 'Risk Mitigation', subtitle: 'Action Plans', icon: 'fa-tasks', risk: 'medium', description: 'Risk mitigation plans with assigned owners, timelines, and effectiveness measurement.', features: ['Mitigation plans', 'Owner assignment', 'Progress tracking', 'Effectiveness measurement'], action: { label: 'View Mitigation', primary: true } },
    ],
  },

  'training-program': {
    topic: 'FSRA Training Program',
    category: 'fsra',
    icon: 'fa-user-graduate',
    description: d('Comprehensive training program for all staff on FSRA requirements, compliance procedures, and conduct standards.'),
    stats: [
      { label: 'Courses', value: '24', icon: 'fa-book', color: 'blue' },
      { label: 'Enrolled Staff', value: '142', icon: 'fa-users', color: 'purple' },
      { label: 'Completion Rate', value: '94%', icon: 'fa-check-circle', color: 'green' },
      { label: 'Avg. Score', value: '88%', icon: 'fa-chart-line', color: 'emerald' },
    ],
    cards: [
      { title: 'Money Laundering Risk', subtitle: 'Core AML', icon: 'fa-shield-alt', risk: 'low', description: 'Identifying and assessing money laundering risks in mortgage operations and customer relationships.', features: ['Risk indicators', 'Red flags', 'Reporting obligations', 'Case studies'], action: { label: 'Start Course', primary: true } },
      { title: 'Record Keeping Standards', subtitle: 'Documentation', icon: 'fa-archive', risk: 'low', description: 'Maintaining proper records and documentation for compliance, audits, and regulatory inquiries.', features: ['Record requirements', 'Retention', 'Retrieval', 'Destruction'], action: { label: 'Start Course', primary: true } },
      { title: 'Reporting Obligations', subtitle: 'Regulatory', icon: 'fa-file-export', risk: 'low', description: 'FSRA reporting obligations, deadlines, and submission procedures for all required reports.', features: ['Report types', 'Deadlines', 'Submission', 'Tracking'], action: { label: 'Start Course', primary: true } },
      { title: 'Conduct Standards', subtitle: 'Ethics', icon: 'fa-handshake', risk: 'low', description: 'Industry conduct standards, ethics, and fair treatment of customers per FSRA expectations.', features: ['Ethics', 'Fair treatment', 'Conflicts of interest', 'Suitability'], action: { label: 'Start Course', primary: true } },
    ],
  },
};

/* ============================================================
 * ISO 27001 — 1 page
 * ============================================================ */
export const iso27001Configs: Record<string, ComplianceTopicConfig> = {
  default: {
    topic: 'ISO 27001 Information Security Management System',
    category: 'iso27001',
    icon: 'fa-certificate',
    description: d('Comprehensive ISMS framework implementation and certification management for ISO 27001:2022. Covers all 93 Annex A controls across 4 themes.'),
    badge: 'ISO 27001:2022 — 93 Controls',
    alert: {
      type: 'info',
      message: 'ISO 27001:2022 organizes controls into 4 themes: Organizational (37), People (8), Physical (14), Technological (34). Statement of Applicability (SoA) is required.',
    },
    stats: [
      { label: 'Annex A Controls', value: '93', icon: 'fa-list', color: 'blue' },
      { label: 'Implemented', value: '81', icon: 'fa-check-circle', color: 'green' },
      { label: 'In Progress', value: '8', icon: 'fa-spinner', color: 'amber' },
      { label: 'Compliance Score', value: '87%', icon: 'fa-chart-line', color: 'emerald' },
    ],
    cards: [
      { title: 'Organizational Controls', subtitle: '37 Controls', icon: 'fa-building', risk: 'low', description: 'Organization-wide information security controls including policies, roles, responsibilities, and asset management.', features: ['Policies & procedures', 'Roles & responsibilities', 'Asset inventory', 'Access control'], action: { label: 'View Controls', primary: true } },
      { title: 'People Controls', subtitle: '8 Controls', icon: 'fa-users', risk: 'low', description: 'Human resource security controls including screening, awareness training, and disciplinary process.', features: ['Screening', 'Terms of employment', 'Awareness training', 'Disciplinary process'], action: { label: 'View Controls', primary: true } },
      { title: 'Physical Controls', subtitle: '14 Controls', icon: 'fa-server', risk: 'low', description: 'Physical and environmental security controls including secure areas, equipment protection, and secure disposal.', features: ['Physical security perimeter', 'Equipment protection', 'Secure disposal', 'Environmental controls'], action: { label: 'View Controls', primary: true } },
      { title: 'Technological Controls', subtitle: '34 Controls', icon: 'fa-laptop-code', risk: 'medium', description: 'Technology security controls including access control, cryptography, malware protection, and backup.', features: ['User access management', 'Cryptography', 'Malware protection', 'Backup & recovery'], action: { label: 'View Controls', primary: true } },
    ],
    rows: [
      { id: 'A.5.1', title: 'Policies for information security', status: 'implemented', owner: 'CISO', details: 'Information security policy set', meta: 'Reviewed 2026-06-15' },
      { id: 'A.5.7', title: 'Threat intelligence', status: 'implemented', owner: 'Security Operations', details: 'Threat feeds integrated', meta: 'Reviewed 2026-07-01' },
      { id: 'A.5.15', title: 'Access control', status: 'implemented', owner: 'IT Director', details: 'RBAC + least privilege', meta: 'Reviewed 2026-06-20' },
      { id: 'A.5.23', title: 'Information security for use of cloud services', status: 'implemented', owner: 'CISO', details: 'Cloud security controls', meta: 'Reviewed 2026-07-10' },
      { id: 'A.6.3', title: 'Information security awareness, education and training', status: 'implemented', owner: 'HR Director', details: 'Annual training program', meta: 'Reviewed 2026-05-20' },
      { id: 'A.8.2', title: 'Privileged access rights', status: 'implemented', owner: 'IT Director', details: 'PAM controls', meta: 'Reviewed 2026-06-15' },
      { id: 'A.8.5', title: 'Secure authentication', status: 'implemented', owner: 'IT Director', details: 'MFA enforced', meta: 'Reviewed 2026-07-01' },
      { id: 'A.8.8', title: 'Management of technical vulnerabilities', status: 'partial', owner: 'Security Operations', details: 'Vulnerability scanning in progress', meta: 'Reviewed 2026-07-15' },
      { id: 'A.8.16', title: 'Monitoring activities', status: 'implemented', owner: 'Security Operations', details: 'SIEM in place', meta: 'Reviewed 2026-07-20' },
      { id: 'A.8.24', title: 'Use of cryptography', status: 'implemented', owner: 'Security Architect', details: 'TLS 1.3 + AES-256', meta: 'Reviewed 2026-06-01' },
    ],
  },
};

/* ============================================================
 * CIS Controls — 1 landing page + 18 sub-control pages
 * ============================================================ */
export const cisConfigs: Record<string, ComplianceTopicConfig> = {
  default: {
    topic: 'CIS Critical Security Controls',
    category: 'cis',
    icon: 'fa-shield-alt',
    description: d('Center for Internet Security Critical Security Controls v8 — 18 top-level controls covering enterprise security posture from asset inventory to penetration testing.'),
    badge: 'CIS Controls v8 — 18 Controls',
    stats: [
      { label: 'Top-Level Controls', value: '18', icon: 'fa-layer-group', color: 'blue' },
      { label: 'Implemented', value: '12', icon: 'fa-check-circle', color: 'green' },
      { label: 'In Progress', value: '4', icon: 'fa-spinner', color: 'amber' },
      { label: 'Not Started', value: '2', icon: 'fa-minus-circle', color: 'red' },
    ],
    rows: [
      { id: 'CIS-1', title: 'Inventory and Control of Enterprise Assets', status: 'implemented', category: 'Inventory', owner: 'IT Director', meta: 'Reviewed 2026-06-15' },
      { id: 'CIS-2', title: 'Inventory and Control of Software Assets', status: 'partial', category: 'Inventory', owner: 'IT Director', meta: 'Reviewed 2026-04-10' },
      { id: 'CIS-3', title: 'Data Protection', status: 'implemented', category: 'Data', owner: 'DPO', meta: 'Reviewed 2026-07-01' },
      { id: 'CIS-4', title: 'Secure Configuration of Enterprise Assets and Software', status: 'implemented', category: 'Configuration', owner: 'IT Director', meta: 'Reviewed 2026-05-15' },
      { id: 'CIS-5', title: 'Account Management', status: 'implemented', category: 'Access', owner: 'IAM Lead', meta: 'Reviewed 2026-06-20' },
      { id: 'CIS-6', title: 'Access Control Management', status: 'implemented', category: 'Access', owner: 'IAM Lead', meta: 'Reviewed 2026-07-10' },
      { id: 'CIS-7', title: 'Continuous Vulnerability Management', status: 'planned', category: 'Vulnerability', owner: 'CISO', meta: 'Due 2026-09-01' },
      { id: 'CIS-8', title: 'Audit Log Management', status: 'partial', category: 'Logging', owner: 'CISO', meta: 'Reviewed 2026-07-10' },
      { id: 'CIS-9', title: 'Email and Web Browser Protections', status: 'implemented', category: 'Email/Web', owner: 'IT Director', meta: 'Reviewed 2026-06-01' },
      { id: 'CIS-10', title: 'Malware Defenses', status: 'implemented', category: 'Endpoint', owner: 'IT Director', meta: 'Reviewed 2026-05-25' },
      { id: 'CIS-11', title: 'Data Recovery', status: 'planned', category: 'Recovery', owner: 'COO', meta: 'Due 2026-10-01' },
      { id: 'CIS-12', title: 'Network Infrastructure Management', status: 'implemented', category: 'Network', owner: 'IT Director', meta: 'Reviewed 2026-06-20' },
      { id: 'CIS-13', title: 'Network Monitoring and Defense', status: 'partial', category: 'Network', owner: 'Security Operations', meta: 'Reviewed 2026-07-15' },
      { id: 'CIS-14', title: 'Security Awareness and Skills Training', status: 'implemented', category: 'Training', owner: 'HR Director', meta: 'Reviewed 2026-05-20' },
      { id: 'CIS-15', title: 'Service Provider Management', status: 'partial', category: 'Vendors', owner: 'Procurement', meta: 'Reviewed 2026-06-15' },
      { id: 'CIS-16', title: 'Application Software Security', status: 'partial', category: 'Application', owner: 'CTO', meta: 'Reviewed 2026-07-01' },
      { id: 'CIS-17', title: 'Incident Response Management', status: 'implemented', category: 'Incident', owner: 'CISO', meta: 'Reviewed 2026-06-01' },
      { id: 'CIS-18', title: 'Penetration Testing', status: 'not_started', category: 'Testing', owner: 'CISO', meta: 'Not started' },
    ],
  },

  '01-asset-inventory': {
    topic: 'CIS Control 01 — Inventory and Control of Enterprise Assets',
    category: 'cis',
    icon: 'fa-server',
    description: d('Actively manage all enterprise assets connected to the infrastructure physically, virtually, or remotely.'),
    stats: [
      { label: 'Total Assets', value: '1,247', icon: 'fa-server', color: 'blue' },
      { label: 'Active', value: '1,189', icon: 'fa-check-circle', color: 'green' },
      { label: 'Unknown', value: '12', icon: 'fa-question-circle', color: 'amber' },
      { label: 'Coverage', value: '95%', icon: 'fa-chart-pie', color: 'emerald' },
    ],
    cards: [
      { title: 'Asset Discovery', subtitle: 'Automated Detection', icon: 'fa-search', risk: 'low', description: 'Automated discovery of all network-connected assets using active and passive scanning.', features: ['Active scanning', 'Passive discovery', 'Agent-based inventory', 'Cloud asset detection'], action: { label: 'Run Discovery', primary: true } },
      { title: 'Asset Classification', subtitle: 'Criticality Tiers', icon: 'fa-tags', risk: 'low', description: 'Classify assets by criticality, data sensitivity, and business function for risk-based management.', features: ['Criticality scoring', 'Data classification', 'Business function', 'Ownership tracking'], action: { label: 'View Classification', primary: true } },
      { title: 'Unauthorized Assets', subtitle: 'Detection & Remediation', icon: 'fa-ban', risk: 'medium', description: 'Detect and address unauthorized assets on the network through continuous monitoring and remediation.', features: ['Detection alerts', 'Investigation workflow', 'Remediation procedures', 'Verification'], action: { label: 'View Alerts', primary: true } },
      { title: 'Asset Lifecycle', subtitle: 'Procurement-Retirement', icon: 'fa-sync', risk: 'low', description: 'Manage assets throughout their lifecycle from procurement to secure disposal.', features: ['Procurement workflow', 'Deployment tracking', 'Maintenance records', 'Secure disposal'], action: { label: 'View Lifecycle', primary: true } },
    ],
  },

  '02-software-inventory': {
    topic: 'CIS Control 02 — Inventory and Control of Software Assets',
    category: 'cis',
    icon: 'fa-box-open',
    description: d('Actively manage all software on the network to ensure only authorized software is installed and executed.'),
    stats: [
      { label: 'Software Titles', value: '847', icon: 'fa-box', color: 'blue' },
      { label: 'Authorized', value: '812', icon: 'fa-check-circle', color: 'green' },
      { label: 'Unauthorized', value: '35', icon: 'fa-ban', color: 'red' },
      { label: 'Coverage', value: '92%', icon: 'fa-chart-pie', color: 'emerald' },
    ],
    cards: [
      { title: 'Software Inventory', subtitle: 'Authoritative List', icon: 'fa-list-alt', risk: 'low', description: 'Maintain an authoritative list of approved software with versions and permitted use cases.', features: ['Approved list', 'Version tracking', 'License management', 'Use case documentation'], action: { label: 'View Inventory', primary: true } },
      { title: 'Software Discovery', subtitle: 'Automated Scanning', icon: 'fa-search', risk: 'low', description: 'Automated discovery of installed software across all enterprise assets.', features: ['Agent-based scanning', 'Endpoint scanning', 'Application allowlisting', 'Detection alerts'], action: { label: 'Run Discovery', primary: true } },
      { title: 'Unauthorized Software', subtitle: 'Detection & Block', icon: 'fa-ban', risk: 'medium', description: 'Detect and block unauthorized software installation and execution.', features: ['Detection alerts', 'Block enforcement', 'User notification', 'Exception workflow'], action: { label: 'View Alerts', primary: true } },
      { title: 'License Compliance', subtitle: 'Software Assets', icon: 'fa-file-contract', risk: 'low', description: 'Track software licenses to ensure compliance and avoid over-deployment.', features: ['License tracking', 'Usage monitoring', 'Renewal alerts', 'Compliance reporting'], action: { label: 'View Licenses', primary: true } },
    ],
  },

  '03-data-protection': {
    topic: 'CIS Control 03 — Data Protection',
    category: 'cis',
    icon: 'fa-database',
    description: d('Develop processes and technical controls to identify, classify, securely handle, retain, and dispose of data.'),
    stats: [
      { label: 'Data Assets', value: '4,847', icon: 'fa-database', color: 'blue' },
      { label: 'Classified', value: '4,512', icon: 'fa-tags', color: 'green' },
      { label: 'Encrypted', value: '4,847', icon: 'fa-lock', color: 'emerald' },
      { label: 'Coverage', value: '100%', icon: 'fa-chart-pie', color: 'emerald' },
    ],
    cards: [
      { title: 'Data Classification', subtitle: 'Sensitivity Tiers', icon: 'fa-tags', risk: 'low', description: 'Classify data by sensitivity level including public, internal, confidential, and restricted.', features: ['Sensitivity classification', 'Automated tagging', 'Data labeling', 'Owner assignment'], action: { label: 'View Classification', primary: true } },
      { title: 'Data Encryption', subtitle: 'At Rest & In Transit', icon: 'fa-lock', risk: 'low', description: 'Encrypt sensitive data at rest and in transit using approved cryptographic algorithms.', features: ['AES-256 encryption', 'TLS 1.3 in transit', 'Key management', 'Encryption validation'], action: { label: 'View Encryption', primary: true } },
      { title: 'Data Loss Prevention', subtitle: 'DLP Controls', icon: 'fa-shield-alt', risk: 'medium', description: 'Prevent unauthorized data exfiltration through DLP controls and monitoring.', features: ['DLP policies', 'Channel monitoring', 'Alert generation', 'Investigation'], action: { label: 'View DLP', primary: true } },
      { title: 'Data Retention', subtitle: 'Lifecycle Management', icon: 'fa-calendar-check', risk: 'low', description: 'Manage data retention and disposal per regulatory requirements and business needs.', features: ['Retention policies', 'Lifecycle management', 'Secure disposal', 'Compliance reporting'], action: { label: 'View Retention', primary: true } },
    ],
  },

  '04-secure-configuration': {
    topic: 'CIS Control 04 — Secure Configuration of Enterprise Assets and Software',
    category: 'cis',
    icon: 'fa-cogs',
    description: d('Establish and maintain the secure configuration of enterprise assets and software.'),
    stats: [
      { label: 'Configuration Baselines', value: '34', icon: 'fa-file-code', color: 'blue' },
      { label: 'Compliant Assets', value: '1,189', icon: 'fa-check-circle', color: 'green' },
      { label: 'Drift Detected', value: '23', icon: 'fa-exclamation-circle', color: 'amber' },
      { label: 'Coverage', value: '95%', icon: 'fa-chart-pie', color: 'emerald' },
    ],
    cards: [
      { title: 'Configuration Baselines', subtitle: 'Secure Standards', icon: 'fa-file-code', risk: 'low', description: 'Document and maintain secure configuration baselines for all enterprise assets and software.', features: ['Baseline documentation', 'CIS benchmarks', 'Vendor hardening', 'Version control'], action: { label: 'View Baselines', primary: true } },
      { title: 'Configuration Management', subtitle: 'Automated Enforcement', icon: 'fa-cogs', risk: 'low', description: 'Automated enforcement of secure configurations across the enterprise.', features: ['Automated enforcement', 'Drift detection', 'Remediation', 'Compliance reporting'], action: { label: 'View Management', primary: true } },
      { title: 'Configuration Drift', subtitle: 'Detection & Remediation', icon: 'fa-exclamation-triangle', risk: 'medium', description: 'Detect and remediate configuration drift to maintain secure baseline posture.', features: ['Drift detection', 'Alert generation', 'Remediation workflow', 'Verification'], action: { label: 'View Drift', primary: true } },
      { title: 'Patch Management', subtitle: 'Vulnerability Remediation', icon: 'fa-band-aid', risk: 'medium', description: 'Establish and maintain a patch management process to remediate vulnerabilities.', features: ['Patch tracking', 'Vulnerability remediation', 'Schedule management', 'Validation'], action: { label: 'View Patches', primary: true } },
    ],
  },

  '05-account-management': {
    topic: 'CIS Control 05 — Account Management',
    category: 'cis',
    icon: 'fa-user-shield',
    description: d('Use processes and tools to assign and manage authorization to credentials for user accounts.'),
    stats: [
      { label: 'Total Accounts', value: '4,847', icon: 'fa-users', color: 'blue' },
      { label: 'Active', value: '4,512', icon: 'fa-user-check', color: 'green' },
      { label: 'Disabled', value: '335', icon: 'fa-user-slash', color: 'amber' },
      { label: 'Stale (90d+)', value: '47', icon: 'fa-user-clock', color: 'red' },
    ],
    cards: [
      { title: 'Account Inventory', subtitle: 'All Identities', icon: 'fa-users', risk: 'low', description: 'Maintain an inventory of all accounts including human, service, and system accounts.', features: ['Account inventory', 'Service accounts', 'System accounts', 'Privileged accounts'], action: { label: 'View Inventory', primary: true } },
      { title: 'Account Provisioning', subtitle: 'Lifecycle', icon: 'fa-user-plus', risk: 'low', description: 'Manage account provisioning and deprovisioning throughout the identity lifecycle.', features: ['Onboarding workflow', 'Approval process', 'Deprovisioning', 'Verification'], action: { label: 'View Provisioning', primary: true } },
      { title: 'Account Reviews', subtitle: 'Periodic Audits', icon: 'fa-clipboard-check', risk: 'medium', description: 'Periodic reviews of all accounts to ensure appropriate access and identify stale accounts.', features: ['Quarterly reviews', 'Access certification', 'Stale account detection', 'Remediation'], action: { label: 'View Reviews', primary: true } },
      { title: 'Default Passwords', subtitle: 'Disable & Change', icon: 'fa-key', risk: 'medium', description: 'Disable default accounts or change default passwords to prevent unauthorized access.', features: ['Default account detection', 'Password change', 'Account disable', 'Verification'], action: { label: 'View Defaults', primary: true } },
    ],
  },

  '06-access-control': {
    topic: 'CIS Control 06 — Access Control Management',
    category: 'cis',
    icon: 'fa-lock',
    description: d('Use processes and tools to create, assign, manage, and revoke access credentials and privileges.'),
    stats: [
      { label: 'Access Grants', value: '12,847', icon: 'fa-key', color: 'blue' },
      { label: 'Active', value: '11,234', icon: 'fa-check-circle', color: 'green' },
      { label: 'Excessive', value: '128', icon: 'fa-exclamation-circle', color: 'amber' },
      { label: 'MFA Coverage', value: '98%', icon: 'fa-mobile-alt', color: 'emerald' },
    ],
    cards: [
      { title: 'Access Control Policy', subtitle: 'Governance', icon: 'fa-file-contract', risk: 'low', description: 'Establish and enforce an access control policy based on least privilege and need-to-know.', features: ['Policy documentation', 'Least privilege', 'Need-to-know', 'Role-based access'], action: { label: 'View Policy', primary: true } },
      { title: 'Multi-Factor Authentication', subtitle: 'MFA Enforcement', icon: 'fa-mobile-alt', risk: 'low', description: 'Require MFA for all privileged accounts and internet-facing systems.', features: ['MFA enforcement', 'Multiple factors', 'Phishing-resistant', 'Adaptive MFA'], action: { label: 'View MFA', primary: true } },
      { title: 'Privileged Access', subtitle: 'PAM Controls', icon: 'fa-user-shield', risk: 'medium', description: 'Manage privileged access through dedicated PAM solutions and just-in-time access.', features: ['PAM solution', 'JIT access', 'Session recording', 'Audit trail'], action: { label: 'View PAM', primary: true } },
      { title: 'Access Reviews', subtitle: 'Recertification', icon: 'fa-clipboard-check', risk: 'medium', description: 'Periodic access reviews to ensure appropriate access and identify excessive permissions.', features: ['Quarterly reviews', 'Manager certification', 'Remediation', 'Reporting'], action: { label: 'View Reviews', primary: true } },
    ],
  },

  '07-vulnerability-management': {
    topic: 'CIS Control 07 — Continuous Vulnerability Management',
    category: 'cis',
    icon: 'fa-bug',
    description: d('Develop a plan to continuously assess and track vulnerabilities on all enterprise assets.'),
    stats: [
      { label: 'CVEs Tracked', value: '47,234', icon: 'fa-bug', color: 'blue' },
      { label: 'Critical', value: '8', icon: 'fa-exclamation-circle', color: 'red' },
      { label: 'High', value: '47', icon: 'fa-exclamation-triangle', color: 'amber' },
      { label: 'Avg. Time to Remediate', value: '12d', icon: 'fa-stopwatch', color: 'purple' },
    ],
    cards: [
      { title: 'Vulnerability Scanning', subtitle: 'Automated Detection', icon: 'fa-search', risk: 'medium', description: 'Automated vulnerability scanning across all enterprise assets on a regular schedule.', features: ['Authenticated scans', 'External scans', 'Internal scans', 'Cloud scans'], action: { label: 'Run Scan', primary: true } },
      { title: 'Vulnerability Assessment', subtitle: 'Risk Prioritization', icon: 'fa-chart-pie', risk: 'medium', description: 'Assess and prioritize vulnerabilities based on risk severity and asset criticality.', features: ['Risk scoring', 'CVSS scoring', 'Exploit availability', 'Asset criticality'], action: { label: 'View Assessment', primary: true } },
      { title: 'Remediation Planning', subtitle: 'Action Management', icon: 'fa-tasks', risk: 'medium', description: 'Plan and track remediation activities for identified vulnerabilities.', features: ['Remediation plans', 'Owner assignment', 'Deadline tracking', 'Verification'], action: { label: 'View Plans', primary: true } },
      { title: 'Patch Management', subtitle: 'System Updates', icon: 'fa-band-aid', risk: 'medium', description: 'Establish and maintain a patch management process to remediate vulnerabilities.', features: ['Patch scheduling', 'Testing procedures', 'Deployment automation', 'Verification'], action: { label: 'View Patches', primary: true } },
    ],
  },

  '08-audit-logs': {
    topic: 'CIS Control 08 — Audit Log Management',
    category: 'cis',
    icon: 'fa-clipboard-list',
    description: d('Collect, alert, review, and retain audit logs of events that could help detect, understand, or recover from an attack.'),
    stats: [
      { label: 'Daily Events', value: '1.2M', icon: 'fa-list', color: 'blue' },
      { label: 'Log Sources', value: '247', icon: 'fa-server', color: 'purple' },
      { label: 'Retention', value: '365d', icon: 'fa-calendar', color: 'green' },
      { label: 'Coverage', value: '94%', icon: 'fa-chart-pie', color: 'emerald' },
    ],
    cards: [
      { title: 'Log Collection', subtitle: 'Centralized Aggregation', icon: 'fa-database', risk: 'low', description: 'Centralized collection of audit logs from all enterprise assets and systems.', features: ['Log aggregation', 'Real-time collection', 'Source coverage', 'Normalization'], action: { label: 'View Collection', primary: true } },
      { title: 'Log Retention', subtitle: '365+ Days', icon: 'fa-calendar', risk: 'low', description: 'Retain audit logs for at least 365 days or per regulatory requirements.', features: ['Long-term retention', 'Tamper protection', 'Secure storage', 'Retrieval'], action: { label: 'View Retention', primary: true } },
      { title: 'Log Monitoring', subtitle: 'SIEM & Alerts', icon: 'fa-binoculars', risk: 'medium', description: 'Continuous monitoring of audit logs through SIEM with alerting and investigation.', features: ['SIEM integration', 'Alert generation', 'Threat detection', 'Investigation'], action: { label: 'View Monitoring', primary: true } },
      { title: 'Log Analysis', subtitle: 'Forensic Capability', icon: 'fa-search', risk: 'low', description: 'Analyze audit logs for indicators of compromise, anomalies, and forensic investigation.', features: ['Forensic analysis', 'IOC detection', 'Anomaly detection', 'Timeline reconstruction'], action: { label: 'View Analysis', primary: true } },
    ],
  },

  '09-email-web-protection': {
    topic: 'CIS Control 09 — Email and Web Browser Protections',
    category: 'cis',
    icon: 'fa-globe',
    description: d('Improve protections and detections of threats from email and web vectors as they are common attack vectors.'),
    stats: [
      { label: 'Email Scanned/Day', value: '47K', icon: 'fa-envelope', color: 'blue' },
      { label: 'Blocked Threats', value: '1,247', icon: 'fa-shield-alt', color: 'green' },
      { label: 'Phishing Blocked', value: '342', icon: 'fa-fish', color: 'amber' },
      { label: 'URL Filtered', value: '12K', icon: 'fa-link', color: 'purple' },
    ],
    cards: [
      { title: 'Email Security', subtitle: 'Anti-Phishing', icon: 'fa-envelope', risk: 'medium', description: 'Email security controls including anti-phishing, anti-malware, and DMARC enforcement.', features: ['Anti-phishing', 'Anti-malware', 'DMARC/SPF/DKIM', 'Sandboxing'], action: { label: 'View Email Security', primary: true } },
      { title: 'Web Filtering', subtitle: 'URL Categorization', icon: 'fa-globe', risk: 'low', description: 'Web filtering to block access to malicious and inappropriate websites.', features: ['URL filtering', 'Category blocking', 'Malicious site detection', 'SSL inspection'], action: { label: 'View Web Filtering', primary: true } },
      { title: 'Browser Hardening', subtitle: 'Endpoint Protection', icon: 'fa-window-maximize', risk: 'low', description: 'Browser hardening through extensions, group policies, and configuration management.', features: ['Browser policies', 'Extension management', 'DNS filtering', 'Popup blocking'], action: { label: 'View Hardening', primary: true } },
      { title: 'DNS Filtering', subtitle: 'Threat Intelligence', icon: 'fa-network-wired', risk: 'low', description: 'DNS filtering to block malicious domains and prevent C2 communications.', features: ['Domain filtering', 'Threat intelligence', 'C2 blocking', 'Real-time updates'], action: { label: 'View DNS', primary: true } },
    ],
  },

  '10-malware-defenses': {
    topic: 'CIS Control 10 — Malware Defenses',
    category: 'cis',
    icon: 'fa-virus-slash',
    description: d('Prevent or control the installation, spread, and execution of malicious applications on enterprise assets.'),
    stats: [
      { label: 'Endpoints', value: '1,247', icon: 'fa-laptop', color: 'blue' },
      { label: 'Protected', value: '1,247', icon: 'fa-check-circle', color: 'green' },
      { label: 'Threats Blocked', value: '4,847', icon: 'fa-shield-alt', color: 'emerald' },
      { label: 'Coverage', value: '100%', icon: 'fa-chart-pie', color: 'emerald' },
    ],
    cards: [
      { title: 'Anti-Malware Solutions', subtitle: 'EDR Protection', icon: 'fa-shield-virus', risk: 'low', description: 'Deploy and maintain anti-malware solutions on all enterprise assets with EDR capabilities.', features: ['EDR solution', 'Real-time scanning', 'Behavioral analysis', 'Centralized management'], action: { label: 'View Solutions', primary: true } },
      { title: 'Malware Detection', subtitle: 'Multi-Layer', icon: 'fa-search', risk: 'low', description: 'Multi-layer malware detection including signature, behavioral, and machine learning approaches.', features: ['Signature detection', 'Behavioral analysis', 'ML detection', 'Sandboxing'], action: { label: 'View Detection', primary: true } },
      { title: 'Application Allowlisting', subtitle: 'Execution Control', icon: 'fa-list', risk: 'low', description: 'Application allowlisting to prevent unauthorized software execution on enterprise assets.', features: ['Allowlist management', 'Execution control', 'Default-deny', 'Exception workflow'], action: { label: 'View Allowlist', primary: true } },
      { title: 'Malware Response', subtitle: 'Incident Handling', icon: 'fa-first-aid', risk: 'medium', description: 'Documented malware response procedures with containment, eradication, and recovery steps.', features: ['Response procedures', 'Containment', 'Eradication', 'Recovery'], action: { label: 'View Response', primary: true } },
    ],
  },

  '11-data-recovery': {
    topic: 'CIS Control 11 — Data Recovery',
    category: 'cis',
    icon: 'fa-undo',
    description: d('Establish and maintain data recovery practices sufficient to restore in-scope enterprise assets to a pre-incident state.'),
    stats: [
      { label: 'Backup Coverage', value: '94%', icon: 'fa-database', color: 'blue' },
      { label: 'Recovery Tests', value: '4', icon: 'fa-vial', color: 'purple' },
      { label: 'RTO', value: '4h', icon: 'fa-stopwatch', color: 'green' },
      { label: 'RPO', value: '1h', icon: 'fa-history', color: 'amber' },
    ],
    cards: [
      { title: 'Backup Procedures', subtitle: 'Automated Backups', icon: 'fa-save', risk: 'low', description: 'Document and maintain automated backup procedures for all in-scope enterprise assets.', features: ['Automated scheduling', 'Multiple frequencies', 'Offsite storage', 'Encryption'], action: { label: 'View Backups', primary: true } },
      { title: 'Recovery Testing', subtitle: 'Periodic Validation', icon: 'fa-vial', risk: 'medium', description: 'Periodic recovery testing to validate backup integrity and recovery procedures.', features: ['Test schedule', 'Documentation', 'Validation', 'Improvement'], action: { label: 'View Tests', primary: true } },
      { title: 'Backup Protection', subtitle: 'Security Controls', icon: 'fa-shield-alt', risk: 'low', description: 'Protect backups with encryption, access controls, and immutability to prevent tampering.', features: ['Encryption at rest', 'Access controls', 'Immutable storage', 'Air-gapped copies'], action: { label: 'View Protection', primary: true } },
      { title: 'Recovery Planning', subtitle: 'DR Strategy', icon: 'fa-route', risk: 'medium', description: 'Comprehensive disaster recovery planning with defined RTOs and RPOs.', features: ['DR strategy', 'RTO/RPO targets', 'Runbooks', 'Communication'], action: { label: 'View Planning', primary: true } },
    ],
  },

  '12-network-infrastructure': {
    topic: 'CIS Control 12 — Network Infrastructure Management',
    category: 'cis',
    icon: 'fa-network-wired',
    description: d('Establish, implement, and actively manage network devices and infrastructure to prevent and monitor unauthorized access.'),
    stats: [
      { label: 'Network Devices', value: '247', icon: 'fa-server', color: 'blue' },
      { label: 'Managed', value: '247', icon: 'fa-check-circle', color: 'green' },
      { label: 'Firmware Current', value: '94%', icon: 'fa-sync', color: 'amber' },
      { label: 'Configurations', value: '34', icon: 'fa-file-code', color: 'purple' },
    ],
    cards: [
      { title: 'Network Architecture', subtitle: 'Secure Design', icon: 'fa-sitemap', risk: 'low', description: 'Secure network architecture with segmentation, defense-in-depth, and least privilege.', features: ['Network segmentation', 'DMZ architecture', 'VLAN design', 'Zero trust'], action: { label: 'View Architecture', primary: true } },
      { title: 'Network Device Management', subtitle: 'Configuration', icon: 'fa-cogs', risk: 'low', description: 'Secure configuration and management of network devices including firewalls, switches, and routers.', features: ['Device hardening', 'Configuration management', 'Firmware updates', 'Backup configs'], action: { label: 'View Management', primary: true } },
      { title: 'Firewall Management', subtitle: 'Rule Hygiene', icon: 'fa-fire', risk: 'low', description: 'Firewall rule management with regular review, cleanup, and change control.', features: ['Rule review', 'Change control', 'Rule optimization', 'Compliance reporting'], action: { label: 'View Firewall', primary: true } },
      { title: 'Wireless Security', subtitle: 'Wi-Fi Controls', icon: 'fa-wifi', risk: 'medium', description: 'Secure wireless network configuration with strong authentication and encryption.', features: ['WPA3 encryption', '802.1X authentication', 'Rogue AP detection', 'Network segmentation'], action: { label: 'View Wireless', primary: true } },
    ],
  },

  '13-network-monitoring': {
    topic: 'CIS Control 13 — Network Monitoring and Defense',
    category: 'cis',
    icon: 'fa-binoculars',
    description: d('Operate processes and tooling to establish and maintain comprehensive network monitoring and defense.'),
    stats: [
      { label: 'Traffic Volume', value: '4.2TB/d', icon: 'fa-stream', color: 'blue' },
      { label: 'Alerts/Day', value: '247', icon: 'fa-bell', color: 'amber' },
      { label: 'NDR Sensors', value: '12', icon: 'fa-satellite-dish', color: 'purple' },
      { label: 'Coverage', value: '92%', icon: 'fa-chart-pie', color: 'emerald' },
    ],
    cards: [
      { title: 'Network Detection', subtitle: 'IDS/IPS', icon: 'fa-radar', risk: 'medium', description: 'Deploy intrusion detection and prevention systems at network perimeters and critical segments.', features: ['IDS/IPS deployment', 'Signature detection', 'Anomaly detection', 'Inline blocking'], action: { label: 'View Detection', primary: true } },
      { title: 'Traffic Analysis', subtitle: 'Flow Monitoring', icon: 'fa-chart-area', risk: 'low', description: 'Network traffic analysis using flow data, packet capture, and behavioral analytics.', features: ['NetFlow analysis', 'Full packet capture', 'Behavioral analytics', 'Threat hunting'], action: { label: 'View Analysis', primary: true } },
      { title: 'Centralized Logging', subtitle: 'SIEM Integration', icon: 'fa-database', risk: 'low', description: 'Centralized logging of network events with SIEM integration for correlation and alerting.', features: ['SIEM integration', 'Event correlation', 'Threat intelligence', 'Alert generation'], action: { label: 'View Logging', primary: true } },
      { title: 'Threat Hunting', subtitle: 'Proactive', icon: 'fa-crosshairs', risk: 'medium', description: 'Proactive threat hunting to identify adversaries that may have evaded existing security controls.', features: ['Hypothesis-driven hunting', 'IOC search', 'Behavioral analysis', 'Documentation'], action: { label: 'View Hunting', primary: true } },
    ],
  },

  '14-security-awareness': {
    topic: 'CIS Control 14 — Security Awareness and Skills Training',
    category: 'cis',
    icon: 'fa-user-graduate',
    description: d('Establish and maintain a security awareness program to influence behavior among the workforce to be security conscious.'),
    stats: [
      { label: 'Staff Enrolled', value: '142', icon: 'fa-users', color: 'blue' },
      { label: 'Completion Rate', value: '94%', icon: 'fa-check-circle', color: 'green' },
      { label: 'Avg. Score', value: '88%', icon: 'fa-chart-line', color: 'emerald' },
      { label: 'Phishing Tests', value: '12', icon: 'fa-fish', color: 'amber' },
    ],
    cards: [
      { title: 'Security Awareness Program', subtitle: 'Core Training', icon: 'fa-book', risk: 'low', description: 'Comprehensive security awareness program covering phishing, social engineering, and security best practices.', features: ['Annual training', 'Phishing awareness', 'Social engineering', 'Best practices'], action: { label: 'View Program', primary: true } },
      { title: 'Phishing Simulation', subtitle: 'Real-World Testing', icon: 'fa-fish', risk: 'medium', description: 'Regular phishing simulation tests to assess workforce awareness and identify training needs.', features: ['Realistic scenarios', 'Click tracking', 'Reporting metrics', 'Targeted training'], action: { label: 'View Simulations', primary: true } },
      { title: 'Role-Based Training', subtitle: 'Specialized', icon: 'fa-user-tie', risk: 'low', description: 'Role-based security training for specialized roles including developers, admins, and executives.', features: ['Developer training', 'Admin training', 'Executive training', 'Privileged user training'], action: { label: 'View Role-Based', primary: true } },
      { title: 'Skills Assessment', subtitle: 'Competency Testing', icon: 'fa-tasks', risk: 'low', description: 'Regular skills assessment to validate security competency across the workforce.', features: ['Knowledge testing', 'Practical exercises', 'Skill validation', 'Gap analysis'], action: { label: 'View Assessment', primary: true } },
    ],
  },

  '15-service-provider': {
    topic: 'CIS Control 15 — Service Provider Management',
    category: 'cis',
    icon: 'fa-handshake',
    description: d('Develop a process to evaluate service providers who hold sensitive data or are responsible for enterprise critical IT platforms.'),
    stats: [
      { label: 'Active Vendors', value: '147', icon: 'fa-building', color: 'blue' },
      { label: 'Assessed', value: '142', icon: 'fa-check-circle', color: 'green' },
      { label: 'High Risk', value: '8', icon: 'fa-exclamation-circle', color: 'red' },
      { label: 'Contracts', value: '147', icon: 'fa-file-contract', color: 'purple' },
    ],
    cards: [
      { title: 'Vendor Inventory', subtitle: 'All Service Providers', icon: 'fa-list', risk: 'low', description: 'Maintain an inventory of all service providers with access to sensitive data or critical systems.', features: ['Vendor inventory', 'Data access tracking', 'Criticality assessment', 'Owner assignment'], action: { label: 'View Inventory', primary: true } },
      { title: 'Vendor Assessment', subtitle: 'Due Diligence', icon: 'fa-clipboard-check', risk: 'medium', description: 'Conduct security assessments of service providers prior to engagement and periodically.', features: ['Security questionnaires', 'SOC 2 review', 'Penetration test review', 'Ongoing monitoring'], action: { label: 'View Assessment', primary: true } },
      { title: 'Contract Requirements', subtitle: 'Security Clauses', icon: 'fa-file-contract', risk: 'medium', description: 'Establish security requirements in contracts including SLAs, breach notification, and audit rights.', features: ['Security clauses', 'Breach notification', 'Audit rights', 'SLAs'], action: { label: 'View Contracts', primary: true } },
      { title: 'Vendor Monitoring', subtitle: 'Ongoing', icon: 'fa-binoculars', risk: 'medium', description: 'Continuous monitoring of vendor security posture and compliance with contractual requirements.', features: ['Performance monitoring', 'Compliance tracking', 'Risk reassessment', 'Incident notification'], action: { label: 'View Monitoring', primary: true } },
    ],
  },

  '16-application-security': {
    topic: 'CIS Control 16 — Application Software Security',
    category: 'cis',
    icon: 'fa-code',
    description: d('Manage the security life cycle of in-house developed, hosted, or acquired software to prevent, detect, and remediate security weaknesses.'),
    stats: [
      { label: 'Applications', value: '47', icon: 'fa-cube', color: 'blue' },
      { label: 'SAST Scans', value: '142', icon: 'fa-search', color: 'purple' },
      { label: 'Critical Vulns', value: '3', icon: 'fa-bug', color: 'red' },
      { label: 'Coverage', value: '94%', icon: 'fa-chart-pie', color: 'emerald' },
    ],
    cards: [
      { title: 'Secure Development', subtitle: 'SDLC', icon: 'fa-code-branch', risk: 'medium', description: 'Integrate security throughout the software development lifecycle per secure SDLC practices.', features: ['Secure requirements', 'Threat modeling', 'Secure design', 'Code reviews'], action: { label: 'View SDLC', primary: true } },
      { title: 'Application Testing', subtitle: 'SAST/DAST', icon: 'fa-vial', risk: 'medium', description: 'Regular application security testing using SAST, DAST, and manual penetration testing.', features: ['SAST scanning', 'DAST scanning', 'Penetration testing', 'Remediation'], action: { label: 'View Testing', primary: true } },
      { title: 'Dependency Management', subtitle: 'SCA', icon: 'fa-boxes', risk: 'medium', description: 'Manage third-party dependencies with software composition analysis and vulnerability tracking.', features: ['SCA tools', 'Vulnerability database', 'Automated updates', 'License compliance'], action: { label: 'View Dependencies', primary: true } },
      { title: 'Runtime Protection', subtitle: 'RASP/WAF', icon: 'fa-shield-alt', risk: 'medium', description: 'Runtime application self-protection and web application firewall for in-production applications.', features: ['RASP protection', 'WAF rules', 'Bot protection', 'API protection'], action: { label: 'View Runtime', primary: true } },
    ],
  },

  '17-incident-response': {
    topic: 'CIS Control 17 — Incident Response Management',
    category: 'cis',
    icon: 'fa-first-aid',
    description: d('Establish a program to develop and maintain an incident response capability to prepare, detect, and quickly respond to an attack.'),
    stats: [
      { label: 'Incidents (YTD)', value: '23', icon: 'fa-ambulance', color: 'amber' },
      { label: 'Resolved', value: '22', icon: 'fa-check-circle', color: 'green' },
      { label: 'MTTR', value: '4.2h', icon: 'fa-stopwatch', color: 'blue' },
      { label: 'Tests/Yr', value: '4', icon: 'fa-vial', color: 'purple' },
    ],
    cards: [
      { title: 'Incident Response Plan', subtitle: 'Documentation', icon: 'fa-book', risk: 'low', description: 'Documented incident response plan with roles, responsibilities, and procedures for all attack types.', features: ['Plan documentation', 'Roles & responsibilities', 'Communication plan', 'Escalation'], action: { label: 'View Plan', primary: true } },
      { title: 'Incident Detection', subtitle: 'SOC Operations', icon: 'fa-search', risk: 'medium', description: 'Continuous detection of security incidents through SIEM, EDR, and threat intelligence.', features: ['24/7 monitoring', 'Alert triage', 'Correlation rules', 'Threat intelligence'], action: { label: 'View Detection', primary: true } },
      { title: 'Incident Response', subtitle: 'IR Procedures', icon: 'fa-procedures', risk: 'medium', description: 'Documented procedures for incident containment, eradication, and recovery with regular testing.', features: ['Containment', 'Eradication', 'Recovery', 'Lessons learned'], action: { label: 'View Procedures', primary: true } },
      { title: 'Tabletop Exercises', subtitle: 'Regular Testing', icon: 'fa-chess', risk: 'low', description: 'Regular tabletop exercises and simulations to validate IR procedures and team readiness.', features: ['Quarterly exercises', 'Scenario-based', 'Cross-functional', 'Documentation'], action: { label: 'View Exercises', primary: true } },
    ],
  },

  '18-penetration-testing': {
    topic: 'CIS Control 18 — Penetration Testing',
    category: 'cis',
    icon: 'fa-crosshairs',
    description: d('Test the effectiveness and resiliency of enterprise assets through identifying and exploiting weaknesses in controls.'),
    stats: [
      { label: 'Annual Tests', value: '2', icon: 'fa-vial', color: 'blue' },
      { label: 'Findings', value: '24', icon: 'fa-bug', color: 'amber' },
      { label: 'Remediated', value: '18', icon: 'fa-check-circle', color: 'green' },
      { label: 'Coverage', value: '78%', icon: 'fa-chart-pie', color: 'orange' },
    ],
    cards: [
      { title: 'External Penetration Testing', subtitle: 'Perimeter', icon: 'fa-globe', risk: 'medium', description: 'Annual external penetration testing of internet-facing assets by qualified third parties.', features: ['External scope', 'Annual cadence', 'Third-party tester', 'Comprehensive report'], action: { label: 'Schedule Test', primary: true } },
      { title: 'Internal Penetration Testing', subtitle: 'Lateral Movement', icon: 'fa-network-wired', risk: 'medium', description: 'Annual internal penetration testing to identify lateral movement and privilege escalation paths.', features: ['Internal scope', 'Lateral movement', 'Privilege escalation', 'Domain testing'], action: { label: 'Schedule Test', primary: true } },
      { title: 'Penetration Testing Scope', subtitle: 'Comprehensive', icon: 'fa-bullseye', risk: 'medium', description: 'Define penetration testing scope including systems, applications, and human elements.', features: ['Scope definition', 'Rules of engagement', 'Testing approach', 'Communication'], action: { label: 'View Scope', primary: true } },
      { title: 'Remediation Support', subtitle: 'Findings', icon: 'fa-tools', risk: 'medium', description: 'Remediation support for findings identified during penetration testing with validation retests.', features: ['Finding management', 'Remediation guidance', 'Retest validation', 'Verification'], action: { label: 'View Remediation', primary: true } },
    ],
  },
};

/* ============================================================
 * Compliance Dashboard polish — uses admin/compliance/
 * ============================================================ */
export const complianceDashboardConfig: ComplianceTopicConfig = {
  topic: 'Compliance Dashboard',
  category: 'iso27001',
  icon: 'fa-clipboard-check',
  description: d('Monitor regulatory compliance across all frameworks — FINTRAC, FSRA, ISO 27001, and CIS Controls in a unified view.'),
  badge: 'Multi-Framework Oversight',
  stats: [
    { label: 'Overall Score', value: '92%', icon: 'fa-chart-line', color: 'green' },
    { label: 'Active Frameworks', value: '5', icon: 'fa-layer-group', color: 'blue' },
    { label: 'Open Findings', value: '7', icon: 'fa-exclamation-circle', color: 'amber' },
    { label: 'Audits This Quarter', value: '12', icon: 'fa-clipboard-list', color: 'purple' },
  ],
  cards: [
    { title: 'FINTRAC', subtitle: 'AML/ATF Compliance', icon: 'fa-university', risk: 'low', description: '17 topic areas covering all PCMLTFR requirements. Current score: 94%.', features: ['17 topic areas', 'Monthly reporting', 'Annual audit', 'Quarterly review'], action: { label: 'Open FINTRAC', primary: true } },
    { title: 'FSRA', subtitle: 'Ontario Mortgage Regulation', icon: 'fa-landmark', risk: 'low', description: '8 topic areas covering FSRA requirements for Ontario mortgage entities. Current score: 92%.', features: ['8 topic areas', 'Quarterly reporting', 'Annual return', 'Ongoing monitoring'], action: { label: 'Open FSRA', primary: true } },
    { title: 'ISO 27001', subtitle: 'ISMS', icon: 'fa-certificate', risk: 'medium', description: '93 Annex A controls across 4 themes. Current score: 87%.', features: ['93 controls', 'Annual audit', 'SoA documentation', 'Continuous monitoring'], action: { label: 'Open ISO 27001', primary: true } },
    { title: 'CIS Controls', subtitle: 'Critical Security Controls', icon: 'fa-shield-alt', risk: 'medium', description: '18 top-level controls covering enterprise security. Current score: 88%.', features: ['18 controls', 'Quarterly assessment', 'Implementation tracking', 'Maturity scoring'], action: { label: 'Open CIS', primary: true } },
  ],
  notes: [
    'Quarterly compliance reviews are conducted with senior management.',
    'All findings must be tracked to closure within 30 days of identification.',
    'Annual external audit scheduled for Q2 2026.',
  ],
};

/* ============================================================
 * Master lookup table — all routes
 * ============================================================ */
export const allTopics: Record<string, ComplianceTopicConfig> = {
  ...Object.fromEntries(Object.entries(fintracConfigs).map(([k, v]) => [`fintrac/${k}`, v])),
  ...Object.fromEntries(Object.entries(fsraConfigs).map(([k, v]) => [`fsra/${k}`, v])),
  ...Object.fromEntries(Object.entries(iso27001Configs).map(([k, v]) => [`iso27001/${k}`, v])),
  ...Object.fromEntries(Object.entries(cisConfigs).map(([k, v]) => [`cis/${k}`, v])),
  'compliance': complianceDashboardConfig,
};

export function getTopicConfig(path: string): ComplianceTopicConfig | null {
  return allTopics[path] || null;
}
