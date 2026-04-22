'use client';

import { ReagentPanel } from '@/app/types';

interface PanelSelectorProps {
  panels: ReagentPanel[];
  selectedId: string;
  onChange: (panelId: string) => void;
}

export default function PanelSelector({ panels, selectedId, onChange }: PanelSelectorProps) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">시약 패널 선택 *</label>
      <select
        value={selectedId}
        onChange={e => onChange(e.target.value)}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
      >
        <option value="">패널을 선택하세요</option>
        {panels.map(p => (
          <option key={p.id} value={p.id}>
            {p.name} ({p.setId})
          </option>
        ))}
      </select>
    </div>
  );
}
