import { useState } from 'react';
import { AdminPageHeader, AdminCard, AdminEmptyState } from '../../components/admin/AdminShared';
import Button from '../../components/common/Button';

interface SettingSection {
  id: string;
  title: string;
  icon: string;
  description: string;
}

const SECTIONS: SettingSection[] = [
  { id: 'general', title: 'General', icon: 'fa-cog', description: 'Application name, language, timezone, and display preferences' },
  { id: 'security', title: 'Security', icon: 'fa-shield-alt', description: 'Password policies, session timeouts, and authentication settings' },
  { id: 'ai', title: 'AI Models', icon: 'fa-robot', description: 'Default model, temperature, max tokens, and AI behavior settings' },
  { id: 'notifications', title: 'Notifications', icon: 'fa-bell', description: 'Email alerts, system notifications, and digest preferences' },
  { id: 'integrations', title: 'Integrations', icon: 'fa-plug', description: 'External services, APIs, and webhook configurations' },
  { id: 'backup', title: 'Backup & Retention', icon: 'fa-database', description: 'Backup schedules, data retention, and archival policies' },
  { id: 'compliance', title: 'Compliance', icon: 'fa-check-double', description: 'FINTRAC, FSRA, and regulatory compliance settings' },
  { id: 'advanced', title: 'Advanced', icon: 'fa-tools', description: 'Rate limiting, caching, logging, and debug settings' },
];

function SettingInput({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label className="text-sm font-medium text-text-primary dark:text-white min-w-0">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-64 px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
      />
    </div>
  );
}

function SettingSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label className="text-sm font-medium text-text-primary dark:text-white min-w-0">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-64 px-3 py-2 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg text-sm text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

function SettingToggle({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <label className="text-sm font-medium text-text-primary dark:text-white">{label}</label>
        {description && <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
        }`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );
}

export default function SystemSettings() {
  const [activeSection, setActiveSection] = useState('general');
  const [settings, setSettings] = useState({
    // General
    appName: 'Air-Gapped AI Platform',
    language: 'en',
    timezone: 'America/Toronto',
    theme: 'system',
    // Security
    passwordMinLength: 12,
    passwordRequireUpper: true,
    passwordRequireNumber: true,
    passwordRequireSpecial: true,
    sessionTimeout: 30,
    mfaEnabled: true,
    // AI
    defaultModel: 'llama3.1:8b',
    temperature: 0.7,
    maxTokens: 4096,
    topP: 0.9,
    // Notifications
    emailAlerts: true,
    systemNotifications: true,
    dailyDigest: false,
    // Backup
    backupFrequency: 'daily',
    retentionDays: 90,
    // Advanced
    rateLimitPerMinute: 60,
    enableDebugMode: false,
    logLevel: 'info',
  });

  const updateSetting = (key: string, value: string | number | boolean) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'general':
        return (
          <div className="space-y-4">
            <SettingInput label="Application Name" value={settings.appName} onChange={(v) => updateSetting('appName', v)} />
            <SettingSelect label="Language" value={settings.language} onChange={(v) => updateSetting('language', v)} options={[{ value: 'en', label: 'English' }, { value: 'fr', label: 'Français' }]} />
            <SettingSelect label="Timezone" value={settings.timezone} onChange={(v) => updateSetting('timezone', v)} options={[{ value: 'America/Toronto', label: 'Eastern (ET)' }, { value: 'America/Vancouver', label: 'Pacific (PT)' }, { value: 'UTC', label: 'UTC' }]} />
            <SettingSelect label="Theme" value={settings.theme} onChange={(v) => updateSetting('theme', v)} options={[{ value: 'system', label: 'System Default' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
          </div>
        );
      case 'security':
        return (
          <div className="space-y-4">
            <SettingInput label="Minimum Password Length" value={String(settings.passwordMinLength)} onChange={(v) => updateSetting('passwordMinLength', parseInt(v) || 0)} type="number" />
            <SettingToggle label="Require Uppercase" description="Passwords must contain at least one uppercase letter" checked={settings.passwordRequireUpper} onChange={(v) => updateSetting('passwordRequireUpper', v)} />
            <SettingToggle label="Require Number" description="Passwords must contain at least one number" checked={settings.passwordRequireNumber} onChange={(v) => updateSetting('passwordRequireNumber', v)} />
            <SettingToggle label="Require Special Character" description="Passwords must contain at least one special character" checked={settings.passwordRequireSpecial} onChange={(v) => updateSetting('passwordRequireSpecial', v)} />
            <SettingInput label="Session Timeout (minutes)" value={String(settings.sessionTimeout)} onChange={(v) => updateSetting('sessionTimeout', parseInt(v) || 0)} type="number" />
            <SettingToggle label="Require MFA" description="Require multi-factor authentication for all users" checked={settings.mfaEnabled} onChange={(v) => updateSetting('mfaEnabled', v)} />
          </div>
        );
      case 'ai':
        return (
          <div className="space-y-4">
            <SettingSelect label="Default Model" value={settings.defaultModel} onChange={(v) => updateSetting('defaultModel', v)} options={[{ value: 'llama3.1:8b', label: 'Llama 3.1 8B' }, { value: 'llama3.1:70b', label: 'Llama 3.1 70B' }, { value: 'mistral:7b', label: 'Mistral 7B' }]} />
            <SettingInput label="Temperature" value={String(settings.temperature)} onChange={(v) => updateSetting('temperature', parseFloat(v) || 0)} type="number" />
            <SettingInput label="Max Tokens" value={String(settings.maxTokens)} onChange={(v) => updateSetting('maxTokens', parseInt(v) || 0)} type="number" />
            <SettingInput label="Top P" value={String(settings.topP)} onChange={(v) => updateSetting('topP', parseFloat(v) || 0)} type="number" />
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-4">
            <SettingToggle label="Email Alerts" description="Send critical alerts via email" checked={settings.emailAlerts} onChange={(v) => updateSetting('emailAlerts', v)} />
            <SettingToggle label="System Notifications" description="Show in-app notifications for system events" checked={settings.systemNotifications} onChange={(v) => updateSetting('systemNotifications', v)} />
            <SettingToggle label="Daily Digest" description="Receive a daily summary email" checked={settings.dailyDigest} onChange={(v) => updateSetting('dailyDigest', v)} />
          </div>
        );
      case 'integrations':
        return (
          <AdminEmptyState
            icon="fa-plug"
            title="No Integrations Configured"
            description="Configure external integrations, webhooks, and API connections."
            action={<Button variant="primary" icon={<i className="fas fa-plus" />}>Add Integration</Button>}
          />
        );
      case 'backup':
        return (
          <div className="space-y-4">
            <SettingSelect label="Backup Frequency" value={settings.backupFrequency} onChange={(v) => updateSetting('backupFrequency', v)} options={[{ value: 'hourly', label: 'Hourly' }, { value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }]} />
            <SettingInput label="Retention Period (days)" value={String(settings.retentionDays)} onChange={(v) => updateSetting('retentionDays', parseInt(v) || 0)} type="number" />
          </div>
        );
      case 'compliance':
        return (
          <AdminEmptyState
            icon="fa-check-double"
            title="Compliance Settings"
            description="Configure FINTRAC, FSRA, and regulatory compliance parameters. Settings are managed through the Compliance Dashboard."
            action={<Button variant="primary" icon={<i className="fas fa-external-link-alt" />}>Open Compliance Dashboard</Button>}
          />
        );
      case 'advanced':
        return (
          <div className="space-y-4">
            <SettingInput label="Rate Limit (per minute)" value={String(settings.rateLimitPerMinute)} onChange={(v) => updateSetting('rateLimitPerMinute', parseInt(v) || 0)} type="number" />
            <SettingSelect label="Log Level" value={settings.logLevel} onChange={(v) => updateSetting('logLevel', v)} options={[{ value: 'debug', label: 'Debug' }, { value: 'info', label: 'Info' }, { value: 'warning', label: 'Warning' }, { value: 'error', label: 'Error' }]} />
            <SettingToggle label="Debug Mode" description="Enable verbose logging and debug tools" checked={settings.enableDebugMode} onChange={(v) => updateSetting('enableDebugMode', v)} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon="fa-cog"
        title="System Settings"
        description="Configure platform behavior, security, and integrations."
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <AdminCard noPadding>
            <div className="divide-y divide-gray-100 dark:divide-dark-border">
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 p-4 text-left transition-all hover:-translate-y-0 ${
                    activeSection === section.id
                      ? 'bg-primary/5 border-l-4 border-l-primary text-primary'
                      : 'hover:bg-gray-50 dark:hover:bg-dark-bg/50 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <i className={`fas ${section.icon} w-5 text-center`} />
                  <div className="min-w-0">
                    <div className="font-medium text-sm">{section.title}</div>
                  </div>
                </button>
              ))}
            </div>
          </AdminCard>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          <AdminCard
            title={SECTIONS.find((s) => s.id === activeSection)?.title}
            icon={SECTIONS.find((s) => s.id === activeSection)?.icon}
            actions={
              <div className="flex gap-2">
                <Button variant="secondary" size="sm">Reset</Button>
                <Button variant="primary" size="sm" icon={<i className="fas fa-save" />}>Save Changes</Button>
              </div>
            }
          >
            <div className="space-y-6">
              {renderSectionContent()}
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}