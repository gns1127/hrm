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

// 열 정의 (codeGroup: 편집 시 공통코드 기반 드롭다운으로 사용할 코드그룹 ID)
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

  useEffect(() => {
    reload();
  }, []);

  function reload() {
    const data = getAboSubgroups();
    setList(data);
    setEditing(Object.fromEntries(data.map(s => [s.id, { ...s }])));
  }

  function updateField(id: string, key: keyof AboSubgroup, value: string) {
    setEditing(prev => ({
      ...prev,
      [id]: { ...prev[id], [key]: value },
    }));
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
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">ABO 아형 참조표</h1>
          <p className="mt-1 text-sm text-slate-500">
            ABO 아형별 혈청학적 반응 양상을 관리합니다.
          </p>
        </div>
        <div className="flex gap-2">
          {editMode ? (
            <>
              <button
                onClick={handleSaveAll}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                저장
              </button>
              <button
                onClick={() => {
                  reload();
                  setEditMode(false);
                }}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
              >
                취소
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditMode(true)}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              편집
            </button>
          )}
          <button
            onClick={handleAdd}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
          >
            + 행 추가
          </button>
          <button
            onClick={handleReset}
            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
          >
            기본값 복원
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
              <th rowSpan={2} className="border-r border-slate-200 px-3 py-2 text-left font-semibold dark:border-slate-800">
                아형
              </th>
              <th colSpan={5} className="border-r border-slate-200 px-3 py-2 text-center font-semibold dark:border-slate-800">
                혈구형 검사
              </th>
              <th colSpan={3} className="border-r border-slate-200 px-3 py-2 text-center font-semibold dark:border-slate-800">
                혈청형 검사
              </th>
              <th rowSpan={2} className="border-r border-slate-200 px-3 py-2 text-center font-semibold dark:border-slate-800">
                타액
              </th>
              <th rowSpan={2} className="border-r border-slate-200 px-3 py-2 text-center font-semibold dark:border-slate-800">
                전이효소
              </th>
              {editMode && <th rowSpan={2} className="px-3 py-2" />}
            </tr>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs dark:border-slate-800 dark:bg-slate-900">
              {COLUMNS.slice(0, 8).map(col => (
                <th key={col.key} className="border-r border-slate-200 px-2 py-1 text-center font-medium dark:border-slate-800">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map(row => {
              const edited = editing[row.id] ?? row;
              return (
                <tr key={row.id} className="border-b border-slate-100 dark:border-slate-900">
                  <td className="border-r border-slate-200 px-3 py-2 font-medium dark:border-slate-800">
                    {editMode ? (
                      <input
                        value={edited.name}
                        onChange={e => updateField(row.id, 'name', e.target.value)}
                        className="w-20 rounded border border-slate-300 px-1 py-0.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                      />
                    ) : (
                      row.name
                    )}
                  </td>
                  {COLUMNS.map(col => (
                    <td key={col.key} className="border-r border-slate-200 px-2 py-2 text-center dark:border-slate-800">
                      {editMode ? (
                        <CodeSelect
                          groupId={col.codeGroup}
                          value={String(edited[col.key] ?? '')}
                          onChange={v => updateField(row.id, col.key, v)}
                          className="w-24 rounded border border-slate-300 px-1 py-0.5 text-center text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                      ) : (
                        String(row[col.key] ?? '')
                      )}
                    </td>
                  ))}
                  {editMode && (
                    <td className="px-2 py-2 text-center">
                      <button
                        onClick={() => handleDelete(row.id)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        삭제
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
            {list.length === 0 && (
              <tr>
                <td colSpan={11} className="px-4 py-8 text-center text-slate-500">
                  등록된 아형이 없습니다. "+ 행 추가"로 시작하세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        편집 시 드롭다운 값은 <a href="/code" className="underline hover:text-blue-600">공통코드 관리 화면</a>에서 추가/수정할 수 있습니다
        (반응 강도: REACTION_STRENGTH, 타액: SALIVA_SUBSTANCE, 전이효소: TRANSFERASE).
      </p>
    </div>
  );
}
