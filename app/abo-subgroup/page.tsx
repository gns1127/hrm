'use client';

import { useEffect, useState } from 'react';
import { AboSubgroup } from '@/app/types';
import {
  getAboSubgroups,
  saveAboSubgroup,
  deleteAboSubgroup,
  resetAboSubgroups,
} from '@/app/lib/storage';
import CodeSelect from '@/app/components/CodeSelect';

const COLUMNS: { key: keyof AboSubgroup; label: string; group: string; codeGroup: string }[] = [
  { key: 'antiA',           label: 'Anti-A',    group: '혈구형 검사', codeGroup: 'REACTION_STRENGTH' },
  { key: 'antiB',           label: 'Anti-B',    group: '혈구형 검사', codeGroup: 'REACTION_STRENGTH' },
  { key: 'antiAB',          label: 'Anti-A,B',  group: '혈구형 검사', codeGroup: 'REACTION_STRENGTH' },
  { key: 'antiH',           label: 'Anti-H',    group: '혈구형 검사', codeGroup: 'REACTION_STRENGTH' },
  { key: 'antiA1',          label: 'Anti-A1',   group: '혈구형 검사', codeGroup: 'REACTION_STRENGTH' },
  { key: 'a1Cells',         label: 'A1 Cells',  group: '혈청형 검사', codeGroup: 'REACTION_STRENGTH' },
  { key: 'a2Cells',         label: 'A2 Cells',  group: '혈청형 검사', codeGroup: 'REACTION_STRENGTH' },
  { key: 'bCells',          label: 'B Cells',   group: '혈청형 검사', codeGroup: 'REACTION_STRENGTH' },
  { key: 'salivaSubstance', label: '타액',      group: '분비형 물질', codeGroup: 'SALIVA_SUBSTANCE' },
  { key: 'transferase',     label: '전이효소',  group: '효소',        codeGroup: 'TRANSFERASE' },
];

function emptySubgroup(order: number): AboSubgroup {
  return {
    id: `sg_${Date.now()}`,
    name: '',
    antiA: '', antiB: '', antiAB: '', antiH: '', antiA1: '',
    a1Cells: '', a2Cells: '', bCells: '',
    salivaSubstance: '', transferase: '',
    order,
  };
}

export default function AboSubgroupPage() {
  const [list, setList] = useState<AboSubgroup[]>([]);
  const [editing, setEditing] = useState<Record<string, AboSubgroup>>({});
  const [editMode, setEditMode] = useState(false);

  useEffect(() => { reload(); }, []);

  function reload() {
    const data = getAboSubgroups();
    setList(data);
    setEditing(Object.fromEntries(data.map(s => [s.id, { ...s }])));
  }

  function updateField(id: string, key: keyof AboSubgroup, value: string) {
    setEditing(prev => ({ ...prev, [id]: { ...prev[id], [key]: value } }));
  }

  function handleSaveAll() {
    Object.values(editing).forEach(s => saveAboSubgroup(s));
    reload();
    setEditMode(false);
  }

  function handleAdd() {
    const maxOrder = list.reduce((m, s) => Math.max(m, s.order), 0);
    const newRow = emptySubgroup(maxOrder + 1);
    saveAboSubgroup(newRow);
    reload();
    setEditMode(true);
  }

  function handleDelete(id: string) {
    if (!confirm('이 아형을 삭제하시겠습니까?')) return;
    deleteAboSubgroup(id);
    reload();
  }

  function handleReset() {
    if (!confirm('기본값으로 초기화하시겠습니까? 현재 편집 내용이 모두 사라집니다.')) return;
    resetAboSubgroups();
    reload();
    setEditMode(false);
  }

  return (
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          Reference Table
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
              ABO 아형 참조표
            </h1>
            <p className="mt-2 text-[14.5px] text-ink-2">ABO 아형별 혈청학적 반응 양상을 관리합니다.</p>
          </div>
          <div className="flex gap-2">
            {editMode ? (
              <>
                <button onClick={handleSaveAll}
                  className="rounded-lg px-4 py-[9px] text-[13.5px] font-medium text-white"
                  style={{ background: 'var(--accent)', boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(30,78,216,0.4)' }}>
                  저장
                </button>
                <button onClick={() => { reload(); setEditMode(false); }}
                  className="rounded-lg border border-line-strong bg-card-bg px-4 py-[9px] text-[13.5px] font-medium text-ink hover:bg-background">
                  취소
                </button>
              </>
            ) : (
              <button onClick={() => setEditMode(true)}
                className="rounded-lg px-4 py-[9px] text-[13.5px] font-medium text-white"
                style={{ background: 'var(--accent)', boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(30,78,216,0.4)' }}>
                편집
              </button>
            )}
            <button onClick={handleAdd}
              className="rounded-lg border border-line-strong bg-card-bg px-4 py-[9px] text-[13.5px] font-medium text-ink hover:bg-background">
              + 행 추가
            </button>
            <button onClick={handleReset}
              className="rounded-lg border border-red-300 px-4 py-[9px] text-[13.5px] font-medium text-danger hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950">
              기본값 복원
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-[10px] border border-line bg-card-bg" style={{ boxShadow: 'var(--shadow-1)' }}>
        <div className="overflow-x-auto">
          <table className="tnum w-full border-collapse text-[12.5px]">
            <thead>
              <tr>
                <th rowSpan={2} className="border-b border-r border-line bg-[#fafbfd] px-3 py-2 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">아형</th>
                <th colSpan={5} className="border-b border-r border-line bg-[#fafbfd] px-3 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">혈구형 검사</th>
                <th colSpan={3} className="border-b border-r border-line bg-[#fafbfd] px-3 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">혈청형 검사</th>
                <th rowSpan={2} className="border-b border-r border-line bg-[#fafbfd] px-3 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">타액</th>
                <th rowSpan={2} className="border-b border-r border-line bg-[#fafbfd] px-3 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">전이효소</th>
                {editMode && <th rowSpan={2} className="border-b border-line bg-[#fafbfd] px-3 py-2 dark:bg-slate-900" />}
              </tr>
              <tr>
                {COLUMNS.slice(0, 8).map(col => (
                  <th key={col.key} className="border-b border-r border-line-strong bg-card-bg px-2 py-1.5 text-center text-[11px] font-semibold text-ink dark:bg-slate-800">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((row, ri) => {
                const edited = editing[row.id] ?? row;
                return (
                  <tr key={row.id} className={`border-t border-[#f2f4f7] dark:border-slate-800 ${ri % 2 === 1 ? 'bg-[#fbfcfd] dark:bg-slate-900/30' : ''}`}>
                    <td className="border-r border-line px-3 py-2 font-semibold text-ink">
                      {editMode ? (
                        <input value={edited.name} onChange={e => updateField(row.id, 'name', e.target.value)}
                          className="w-20 rounded-[5px] border border-line-strong bg-card-bg px-1 py-0.5 text-[12px] text-ink focus:border-accent focus:outline-none dark:bg-slate-900" />
                      ) : row.name}
                    </td>
                    {COLUMNS.map(col => (
                      <td key={col.key} className="border-r border-line px-2 py-2 text-center text-ink-2">
                        {editMode ? (
                          <CodeSelect
                            groupId={col.codeGroup}
                            value={String(edited[col.key] ?? '')}
                            onChange={v => updateField(row.id, col.key, v)}
                            className="w-24 rounded-[5px] border border-line-strong bg-card-bg px-1 py-0.5 text-center text-[12px] text-ink focus:border-accent focus:outline-none dark:bg-slate-900"
                          />
                        ) : String(row[col.key] ?? '')}
                      </td>
                    ))}
                    {editMode && (
                      <td className="px-2 py-2 text-center">
                        <button onClick={() => handleDelete(row.id)} className="text-[11px] font-medium text-danger hover:underline">삭제</button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {list.length === 0 && (
                <tr><td colSpan={11} className="px-4 py-8 text-center text-ink-3">등록된 아형이 없습니다.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 text-[12px] text-ink-3">
        편집 시 드롭다운 값은 <a href="/code" className="font-medium text-accent hover:underline">공통코드 관리 화면</a>에서 추가/수정할 수 있습니다.
      </p>
    </div>
  );
}
