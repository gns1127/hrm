'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { PanelCell } from '@/app/types';
import { savePanel } from '@/app/lib/storage';
import { generateId, today, todayPlusYears } from '@/app/lib/utils';
import PanelEditor, { createEmptyCells, stripHiddenAntigens } from '@/app/components/PanelEditor';

export default function NewPanelPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [setId, setSetId] = useState('');
  // 기본 유효기간: 등록일 기준 1년 뒤
  const [expiryDate, setExpiryDate] = useState(todayPlusYears(1));
  const [cells, setCells] = useState<PanelCell[]>(createEmptyCells());
  const hiddenAntigensRef = useRef<Set<string>>(new Set());

  const handleSave = () => {
    if (!name.trim()) { alert('패널명을 입력해주세요.'); return; }
    const cleanedCells = stripHiddenAntigens(cells, hiddenAntigensRef.current);
    savePanel({
      id: generateId(),
      name: name.trim(),
      setId: setId.trim(),
      expiryDate: expiryDate || today(),
      createdAt: today(),
      cells: cleanedCells,
    });
    router.push('/panel');
  };

  const inputCls = "w-full rounded-[7px] border border-line-strong bg-card-bg px-3 py-[9px] text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900";

  return (
    <div className="animate-screen-in">
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          New Panel
        </div>
        <h1 className="mb-2.5 font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
          새 패널 등록
        </h1>
      </div>

      {/* 패널 기본 정보 */}
      <div className="mb-6 rounded-[10px] border border-[#ede7dc] bg-bg-warm px-5 py-[18px] dark:border-line dark:bg-card-bg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-[6px]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">패널명 *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className={inputCls} placeholder="예: 2026년 4월" />
          </div>
          <div className="flex flex-col gap-[6px]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">Set ID</label>
            <input type="text" value={setId} onChange={e => setSetId(e.target.value)} className={inputCls} placeholder="예: 45161.27.x" />
          </div>
          <div className="flex flex-col gap-[6px]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">유효기간</label>
            <input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} className={inputCls} />
          </div>
        </div>
      </div>

      {/* 항원 프로파일 */}
      <div className="mb-4 flex items-baseline gap-3.5">
        <h2 className="font-serif text-[22px] font-medium tracking-tight">항원 프로파일</h2>
        <span className="h-px flex-1 bg-line" />
      </div>
      <p className="mb-3 text-[12.5px] leading-relaxed text-ink-2">
        각 셀을 클릭하여 +/0 을 전환하세요. 불필요한 항원은 &quot;항원 열 관리&quot;에서 숨기면 저장 시 제외됩니다.
      </p>
      <div className="mb-6">
        <PanelEditor cells={cells} onChange={setCells} onHiddenAntigensChange={hidden => { hiddenAntigensRef.current = hidden; }} />
      </div>

      {/* 액션 바 */}
      <div className="flex items-center gap-3 border-t border-line pt-5">
        <div className="flex-1" />
        <button
          onClick={() => router.push('/panel')}
          className="rounded-lg border border-line-strong bg-card-bg px-4 py-[9px] text-[13.5px] font-medium text-ink hover:bg-background"
        >
          취소
        </button>
        <button
          onClick={handleSave}
          className="rounded-lg px-4 py-[9px] text-[13.5px] font-medium text-white"
          style={{ background: 'var(--accent)', boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(30,78,216,0.4)' }}
        >
          저장
        </button>
      </div>
    </div>
  );
}
