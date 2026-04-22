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
  // 숨긴 항원 목록 추적
  const hiddenAntigensRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const p = getPanel(panelId);
    if (!p) {
      router.push('/panel');
      return;
    }
    setPanel(p);
    setName(p.name);
    setSetId(p.setId);
    setExpiryDate(p.expiryDate);
    setCells(p.cells);
  }, [panelId, router]);

  const handleSave = () => {
    if (!panel) return;
    // 저장 시 숨긴 항원을 cells에서 제거
    const cleanedCells = stripHiddenAntigens(cells, hiddenAntigensRef.current);
    const updated: ReagentPanel = {
      ...panel,
      name: name.trim(),
      setId: setId.trim(),
      expiryDate,
      cells: cleanedCells,
    };
    savePanel(updated);
    setPanel(updated);
    setCells(cleanedCells);
    setEditing(false);
    hiddenAntigensRef.current = new Set();
  };

  if (!panel) return null;

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{editing ? '패널 편집' : '패널 상세'}</h1>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            편집
          </button>
        )}
      </div>

      {/* 패널 기본 정보 */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium">패널명</label>
          {editing ? (
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          ) : (
            <p className="text-sm">{panel.name}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Set ID</label>
          {editing ? (
            <input
              type="text"
              value={setId}
              onChange={e => setSetId(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          ) : (
            <p className="text-sm">{panel.setId}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">유효기간</label>
          {editing ? (
            <input
              type="date"
              value={expiryDate}
              onChange={e => setExpiryDate(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          ) : (
            <p className="text-sm">{panel.expiryDate}</p>
          )}
        </div>
      </div>

      {/* 항원 프로파일 그리드 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">항원 프로파일</h2>
        <PanelEditor
          cells={cells}
          onChange={setCells}
          readOnly={!editing}
          onHiddenAntigensChange={hidden => { hiddenAntigensRef.current = hidden; }}
        />
      </div>

      {/* 편집 모드 버튼 */}
      {editing && (
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className="rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            저장
          </button>
          <button
            onClick={() => {
              setEditing(false);
              setName(panel.name);
              setSetId(panel.setId);
              setExpiryDate(panel.expiryDate);
              setCells(panel.cells);
              hiddenAntigensRef.current = new Set();
            }}
            className="rounded-md border border-slate-300 px-6 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
          >
            취소
          </button>
        </div>
      )}
    </div>
  );
}
