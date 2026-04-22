'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { PanelCell } from '@/app/types';
import { savePanel } from '@/app/lib/storage';
import { generateId, today } from '@/app/lib/utils';
import PanelEditor, { createEmptyCells, stripHiddenAntigens } from '@/app/components/PanelEditor';

export default function NewPanelPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [setId, setSetId] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cells, setCells] = useState<PanelCell[]>(createEmptyCells());
  // 숨긴 항원 목록 추적
  const hiddenAntigensRef = useRef<Set<string>>(new Set());

  const handleSave = () => {
    if (!name.trim()) {
      alert('패널명을 입력해주세요.');
      return;
    }

    // 저장 시 숨긴 항원을 cells에서 제거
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

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <h1 className="mb-6 text-2xl font-bold">새 패널 등록</h1>

      {/* 패널 기본 정보 */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium">패널명 *</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            placeholder="예: 2026년 4월"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Set ID</label>
          <input
            type="text"
            value={setId}
            onChange={e => setSetId(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            placeholder="예: 45161.27.x"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">유효기간</label>
          <input
            type="date"
            value={expiryDate}
            onChange={e => setExpiryDate(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      {/* 항원 프로파일 그리드 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">항원 프로파일</h2>
        <p className="mb-3 text-sm text-slate-500">각 셀을 클릭하여 +/0 을 전환하세요. 불필요한 항원은 &quot;항원 열 관리&quot;에서 숨기면 저장 시 제외됩니다.</p>
        <PanelEditor
          cells={cells}
          onChange={setCells}
          onHiddenAntigensChange={hidden => { hiddenAntigensRef.current = hidden; }}
        />
      </div>

      {/* 버튼 */}
      <div className="flex gap-3">
        <button
          onClick={handleSave}
          className="rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          저장
        </button>
        <button
          onClick={() => router.push('/panel')}
          className="rounded-md border border-slate-300 px-6 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
        >
          취소
        </button>
      </div>
    </div>
  );
}
