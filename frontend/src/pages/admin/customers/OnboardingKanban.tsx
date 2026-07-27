import { useState } from 'react';
import { AdminPageHeader, AdminStatCard, AdminCard } from '../../../components/admin/AdminShared';
import Button from '../../../components/common/Button';

type Stage = 'new' | 'invited' | 'active' | 'suspended';

interface OnboardingCard {
  id: string;
  customer: string;
  contact: string;
  email: string;
  stage: Stage;
  progress: number; // 0-100
  startedOn: string;
  industry?: string;
}

const INITIAL_CARDS: OnboardingCard[] = [
  // New leads
  { id: 'C-101', customer: 'Northern Trust', contact: 'Taylor Wright', email: 'taylor@northerntrust.ca', stage: 'new', progress: 0, startedOn: '2026-07-25', industry: 'Financial Services' },
  { id: 'C-102', customer: 'BrightPath Labs', contact: 'Mira Joshi', email: 'mira@brightpath.io', stage: 'new', progress: 0, startedOn: '2026-07-26', industry: 'AI & ML' },
  { id: 'C-103', customer: 'Pioneer Holdings', contact: 'Theo Vargas', email: 'theo@pioneerholdings.com', stage: 'new', progress: 0, startedOn: '2026-07-27', industry: 'Investment' },
  // Invited
  { id: 'C-201', customer: 'StartupXYZ', contact: 'Sam Chen', email: 'sam@startupxyz.com', stage: 'invited', progress: 25, startedOn: '2026-07-22', industry: 'SaaS' },
  { id: 'C-202', customer: 'GreenLeaf Energy', contact: 'Aria Novak', email: 'aria@greenleaf.energy', stage: 'invited', progress: 40, startedOn: '2026-07-20', industry: 'Renewables' },
  { id: 'C-203', customer: 'Coastal Insurance', contact: 'Diego Romero', email: 'diego@coastalins.com', stage: 'invited', progress: 60, startedOn: '2026-07-15', industry: 'Insurance' },
  // Active (mid-onboarding)
  { id: 'C-301', customer: 'Quantum Ledger', contact: 'Zoe Patel', email: 'zoe@quantumledger.com', stage: 'active', progress: 80, startedOn: '2026-07-08', industry: 'Fintech' },
  { id: 'C-302', customer: 'Helios Health', contact: 'Rin Takahashi', email: 'rin@helios.health', stage: 'active', progress: 90, startedOn: '2026-07-01', industry: 'Healthcare' },
  // Suspended
  { id: 'C-401', customer: 'LegalEase LLP', contact: 'Quinn Patel', email: 'quinn@legalease.com', stage: 'suspended', progress: 35, startedOn: '2026-04-05', industry: 'Legal' },
  { id: 'C-402', customer: 'Apex Manufacturing', contact: 'Bo Hansen', email: 'bo@apexmfg.com', stage: 'suspended', progress: 50, startedOn: '2026-05-12', industry: 'Manufacturing' },
];

const STAGES: { id: Stage; label: string; description: string; color: string }[] = [
  { id: 'new', label: 'New', description: 'Initial contact, awaiting first action', color: 'border-blue-500/40' },
  { id: 'invited', label: 'Invited', description: 'Invite sent, working through setup', color: 'border-amber-500/40' },
  { id: 'active', label: 'Active', description: 'Onboarding in progress / nearly done', color: 'border-emerald-500/40' },
  { id: 'suspended', label: 'Suspended', description: 'Blocked or paused', color: 'border-red-500/40' },
];

export default function OnboardingKanban() {
  const [cards, setCards] = useState<OnboardingCard[]>(INITIAL_CARDS);

  const moveCard = (id: string, direction: -1 | 1) => {
    setCards((prev) => prev.map((c) => {
      if (c.id !== id) return c;
      const idx = STAGES.findIndex((s) => s.id === c.stage);
      const next = STAGES[idx + direction];
      if (!next) return c;
      return { ...c, stage: next.id, progress: next.id === 'active' ? Math.max(c.progress, 70) : c.progress };
    }));
  };

  const stats = {
    new: cards.filter((c) => c.stage === 'new').length,
    invited: cards.filter((c) => c.stage === 'invited').length,
    active: cards.filter((c) => c.stage === 'active').length,
    suspended: cards.filter((c) => c.stage === 'suspended').length,
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        icon="fa-user-plus"
        title="Customer Onboarding"
        description="Track customers through the onboarding pipeline."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<i className="fas fa-filter" />}>Filter</Button>
            <Button variant="primary" size="sm" icon={<i className="fas fa-plus" />}>New Lead</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <AdminStatCard icon="fa-inbox" label="New" value={stats.new} subtext="Awaiting first action" />
        <AdminStatCard icon="fa-paper-plane" label="Invited" value={stats.invited} subtext="In setup" />
        <AdminStatCard icon="fa-rocket" label="Active" value={stats.active} subtext="Onboarding in progress" />
        <AdminStatCard icon="fa-pause-circle" label="Suspended" value={stats.suspended} subtext="Blocked / paused" />
      </div>

      <AdminCard noPadding className="p-0">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-0 divide-x divide-[var(--border-0)]">
          {STAGES.map((stage) => {
            const stageCards = cards.filter((c) => c.stage === stage.id);
            return (
              <div key={stage.id} className={`p-3 border-t-2 ${stage.color}`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-0)] uppercase tracking-wide">{stage.label}</div>
                    <div className="text-2xs text-[var(--text-3)]">{stage.description}</div>
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-2)] text-[var(--text-1)]">
                    {stageCards.length}
                  </span>
                </div>
                <div className="space-y-2 min-h-[120px]">
                  {stageCards.length === 0 ? (
                    <div className="text-2xs text-[var(--text-3)] text-center py-4">
                      <i className="fas fa-inbox block mb-1" />
                      No cards
                    </div>
                  ) : (
                    stageCards.map((card) => (
                      <div key={card.id} className="surface p-2.5 cursor-grab active:cursor-grabbing">
                        <div className="flex items-start justify-between mb-1.5">
                          <div className="font-medium text-xs text-[var(--text-0)]">{card.customer}</div>
                          <span className="text-2xs text-[var(--text-3)] font-mono">{card.id}</span>
                        </div>
                        <div className="text-2xs text-[var(--text-2)] mb-1">{card.contact}</div>
                        <div className="text-2xs text-[var(--text-3)] mb-2 truncate">{card.email}</div>
                        {card.industry && (
                          <div className="text-2xs text-[var(--text-3)] mb-2">
                            <i className="fas fa-tag mr-1" />{card.industry}
                          </div>
                        )}
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex-1 h-1 bg-[var(--bg-2)] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                card.progress >= 80 ? 'bg-emerald-500' :
                                card.progress >= 40 ? 'bg-amber-500' : 'bg-blue-500'
                              }`}
                              style={{ width: `${card.progress}%` }}
                            />
                          </div>
                          <span className="text-2xs font-mono text-[var(--text-2)] w-7 text-right">{card.progress}%</span>
                        </div>
                        <div className="flex items-center justify-between text-2xs text-[var(--text-3)]">
                          <span>Started {card.startedOn}</span>
                          <div className="flex gap-0.5">
                            <button
                              onClick={() => moveCard(card.id, -1)}
                              disabled={stage.id === 'new'}
                              className="px-1.5 py-0.5 rounded hover:bg-[var(--bg-2)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Move left"
                            >
                              <i className="fas fa-chevron-left" />
                            </button>
                            <button
                              onClick={() => moveCard(card.id, 1)}
                              disabled={stage.id === 'suspended'}
                              className="px-1.5 py-0.5 rounded hover:bg-[var(--bg-2)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Move right"
                            >
                              <i className="fas fa-chevron-right" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </AdminCard>

      <div className="text-2xs text-[var(--text-3)]">
        <i className="fas fa-info-circle mr-1" />
        Pipeline stages reflect the canonical onboarding funnel: <strong>New → Invited → Active → Suspended</strong>.
        Cards are managed client-side until a backend onboarding endpoint is available.
      </div>
    </div>
  );
}