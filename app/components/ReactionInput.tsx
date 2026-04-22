'use client';

import { ReactionStrength } from '@/app/types';
import { REACTION_CYCLE } from '@/app/lib/constants';

interface ReactionInputProps {
  value: ReactionStrength | undefined;
  onChange: (value: ReactionStrength) => void;
  readOnly?: boolean;
}

// 클릭 시 반응 강도 순환: 0 → 1+ → 2+ → 3+ → 4+ → mf → 0
export default function ReactionInput({ value, onChange, readOnly = false }: ReactionInputProps) {
  const current = value || '0';

  const handleClick = () => {
    if (readOnly) return;
    const idx = REACTION_CYCLE.indexOf(current);
    const next = REACTION_CYCLE[(idx + 1) % REACTION_CYCLE.length] as ReactionStrength;
    onChange(next);
  };

  // 우클릭: 0으로 초기화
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
      className={`inline-flex h-7 w-10 items-center justify-center rounded text-xs font-bold transition-colors ${
        isPositive
          ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
          : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
      } ${readOnly ? 'cursor-default' : 'cursor-pointer hover:opacity-80'}`}
    >
      {current}
    </button>
  );
}
