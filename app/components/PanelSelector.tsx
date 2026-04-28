'use client';

import { ReagentPanel } from '@/app/types';

interface PanelSelectorProps {
  panels: ReagentPanel[];
  selectedId: string;
  onChange: (panelId: string) => void;
}

export default function PanelSelector({ panels, selectedId, onChange }: PanelSelectorProps) {
  return (
    <>
      <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">
        사용 패널
      </label>
      <select
        value={selectedId}
        onChange={e => onChange(e.target.value)}
        className="rounded-[7px] border border-line-strong bg-card-bg px-3 py-[9px] text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900"
      >
        <option value="">패널을 선택하세요</option>
        {panels.map(p => (
          <option key={p.id} value={p.id}>
            {p.name} · {p.setId}
          </option>
        ))}
      </select>
    </>
  );
}
