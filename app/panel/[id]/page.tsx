'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PanelCell, ReagentPanel } from '@/app/types';
import { getPanel, savePanel } from '@/app/lib/storage';
import PanelEditor from '@/app/components/PanelEditor';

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
    const updated: ReagentPanel = {
      ...panel,
      name: name.trim(),
      setId: setId.trim(),
      expiryDate,
      cells,
    };
    savePanel(updated);
    setPanel(updated);
    setEditing(false);
  };

  if (!panel) return null;

  return (
    <div>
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
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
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
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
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
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          ) : (
            <p className="text-sm">{panel.expiryDate}</p>
          )}
        </div>
      </div>

      {/* 항원 프로파일 그리드 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">항원 프로파일</h2>
        <PanelEditor cells={cells} onChange={setCells} readOnly={!editing} />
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
            }}
            className="rounded-md border border-zinc-300 px-6 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            취소
          </button>
        </div>
      )}
    </div>
  );
}
