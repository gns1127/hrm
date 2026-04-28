'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PanelCell, ReagentPanel } from '@/app/types';
import { getPanel, savePanel } from '@/app/lib/storage';
import PanelEditor, { stripHiddenAntigens } from '@/app/components/PanelEditor';

export default function PanelDetailPage() {
  const params = useParams();
  const router = useRouter();
  const panelId = params.id as string;

  const [panel, setPanel] = useState<ReagentPanel | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [setId, setSetId] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cells, setCells] = useState<PanelCell[]>([]);
  const hiddenAntigensRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const p = getPanel(panelId);
    if (!p) { router.push('/panel'); return; }
    setPanel(p);
    setName(p.name);
    setSetId(p.setId);
    setExpiryDate(p.expiryDate);
    setCells(p.cells);
  }, [panelId, router]);

  const handleSave = () => {
    if (!panel) return;
    const cleanedCells = stripHiddenAntigens(cells, hiddenAntigensRef.current);
    const updated: ReagentPanel = { ...panel, name: name.trim(), setId: setId.trim(), expiryDate, cells: cleanedCells };
    savePanel(updated);
    setPanel(updated);
    setCells(cleanedCells);
    setEditing(false);
    hiddenAntigensRef.current = new Set();
  };

  if (!panel) return null;

  const inputCls = "w-full rounded-[7px] border border-line-strong bg-card-bg px-3 py-[9px] text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900";

  return (
    <div className="animate-screen-in">
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          {editing ? 'Panel Editor' : 'Panel Detail'}
        </div>
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
            {editing ? '패널 편집' : '패널 상세'}
          </h1>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="rounded-lg px-4 py-[9px] text-[13.5px] font-medium text-white"
              style={{ background: 'var(--accent)', boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(30,78,216,0.4)' }}
            >
              편집
            </button>
          )}
        </div>
      </div>

      {/* 패널 기본 정보 */}
      <div className="mb-6 rounded-[10px] border border-[#ede7dc] bg-bg-warm px-5 py-[18px] dark:border-line dark:bg-card-bg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-[6px]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">패널명</label>
            {editing ? (
              <input type="text" value={name} onChange={e => setName(e.target.value)} className={inputCls} />
            ) : (
              <p className="text-[13.5px] font-medium text-ink">{panel.name}</p>
            )}
          </div>
          <div className="flex flex-col gap-[6px]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">Set ID</label>
            {editing ? (
              <input type="text" value={setId} onChange={e => setSetId(e.target.value)} className={inputCls} />
            ) : (
              <p className="tnum font-mono text-[13.5px] text-ink">{panel.setId}</p>
            )}
          </div>
          <div className="flex flex-col gap-[6px]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">유효기간</label>
            {editing ? (
              <input type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} className={inputCls} />
            ) : (
              <p className="tnum text-[13.5px] text-ink">{panel.expiryDate}</p>
            )}
          </div>
        </div>
      </div>

      {/* 항원 프로파일 */}
      <div className="mb-4 flex items-baseline gap-3.5">
        <h2 className="font-serif text-[22px] font-medium tracking-tight">항원 프로파일</h2>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="mb-6">
        <PanelEditor cells={cells} onChange={setCells} readOnly={!editing} onHiddenAntigensChange={hidden => { hiddenAntigensRef.current = hidden; }} />
      </div>

      {editing && (
        <div className="flex items-center gap-3 border-t border-line pt-5">
          <div className="flex-1" />
          <button
            onClick={() => {
              setEditing(false);
              setName(panel.name); setSetId(panel.setId); setExpiryDate(panel.expiryDate); setCells(panel.cells);
              hiddenAntigensRef.current = new Set();
            }}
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
      )}
    </div>
  );
}
