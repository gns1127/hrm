'use client';

import { ReactionStrength } from '@/app/types';
import { REACTION_CYCLE } from '@/app/lib/constants';

interface ReactionInputProps {
  value: ReactionStrength | undefined;
  onChange: (value: ReactionStrength) => void;
  readOnly?: boolean;
}

export default function ReactionInput({ value, onChange, readOnly = false }: ReactionInputProps) {
  const current = value || '0';

  const handleClick = () => {
    if (readOnly) return;
    const idx = REACTION_CYCLE.indexOf(current);
    const next = REACTION_CYCLE[(idx + 1) % REACTION_CYCLE.length] as ReactionStrength;
    onChange(next);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!readOnly) onChange('0');
  };

  const isPositive = current !== '0';

  return (
    <button
      type="button"
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      disabled={readOnly}
      title={readOnly ? current : '클릭: 다음 값 / 우클릭: 초기화'}
      className={`inline-flex h-7 w-[46px] items-center justify-center rounded-[6px] font-mono text-[11.5px] font-bold transition-all duration-100 ${
        isPositive
          ? 'text-danger shadow-[inset_0_0_0_1px_#f9c4c0,0_1px_0_rgba(0,0,0,0.02)]'
          : 'bg-[#f2f4f7] text-[#b0b8c4] dark:bg-slate-800 dark:text-slate-600'
      } ${readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-105'}`}
      style={isPositive ? { background: 'linear-gradient(180deg, #fee4e2 0%, #fecdca 100%)' } : undefined}
    >
      {current === '0' ? '—' : current}
    </button>
  );
}
