'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CodeGroup, CodeItem } from '@/app/types/code';
import {
  getCodeGroups,
  getCodeItems,
  saveCodeItem,
  deleteCodeItem,
  resetCodes,
  newCodeItemId,
} from '@/app/lib/codeStorage';

export default function CodeManagementPage() {
  const [groups, setGroups] = useState<CodeGroup[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [items, setItems] = useState<CodeItem[]>([]);
  const [editing, setEditing] = useState<Record<string, CodeItem>>({});
  const [editMode, setEditMode] = useState(false);
  // 저장되지 않은 신규 행 ID 집합 (code 입력 가능 여부 판정용)
  const [newRowIds, setNewRowIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const gs = getCodeGroups();
    setGroups(gs);
    if (gs.length > 0) {
      setSelectedGroupId(gs[0].id);
    }
  }, []);

  useEffect(() => {
    if (!selectedGroupId) return;
    reloadItems();
    setEditMode(false);
  }, [selectedGroupId]);

  function reloadItems() {
    const list = getCodeItems(selectedGroupId);
    setItems(list);
    setEditing(Object.fromEntries(list.map(i => [i.id, { ...i }])));
    setNewRowIds(new Set());
  }

  const selectedGroup = groups.find(g => g.id === selectedGroupId);

  function updateField<K extends keyof CodeItem>(id: string, key: K, value: CodeItem[K]) {
    setEditing(prev => ({
      ...prev,
      [id]: { ...prev[id], [key]: value },
    }));
  }

  function handleSaveAll() {
    const editedList = Object.values(editing).map(i => ({ ...i, code: i.code.trim() }));

    // 1. 빈 code 검증
    if (editedList.some(i => !i.code)) {
      alert('코드값이 비어 있는 행이 있습니다. 먼저 입력해주세요.');
      return;
    }
    // 2. 그룹 내 중복 검증
    const seen = new Set<string>();
    const dupes = new Set<string>();
    for (const i of editedList) {
      if (seen.has(i.code)) dupes.add(i.code);
      seen.add(i.code);
    }
    if (dupes.size > 0) {
      alert(`중복된 코드값이 있습니다: ${[...dupes].join(', ')}`);
      return;
    }

    editedList.forEach(i => saveCodeItem(i));
    reloadItems();
    setEditMode(false);
  }

  function handleAdd() {
    const maxOrder = items.reduce((m, i) => Math.max(m, i.sortOrder), 0);
    const newItem: CodeItem = {
      id: newCodeItemId(),
      groupId: selectedGroupId,
      code: '',
      label: '',
      sortOrder: maxOrder + 1,
      active: true,
    };
    // 저장소에 즉시 쓰지 않고 편집 state에만 추가 — 저장 시점에 일괄 영속화
    setItems(prev => [...prev, newItem]);
    setEditing(prev => ({ ...prev, [newItem.id]: { ...newItem } }));
    setNewRowIds(prev => {
      const next = new Set(prev);
      next.add(newItem.id);
      return next;
    });
    setEditMode(true);
  }

  function handleDelete(id: string) {
    if (!confirm('이 코드를 삭제하시겠습니까?')) return;
    // 저장되지 않은 신규 행: state에서만 제거
    if (newRowIds.has(id)) {
      setItems(prev => prev.filter(i => i.id !== id));
      setEditing(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setNewRowIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      return;
    }
    deleteCodeItem(id);
    reloadItems();
  }

  function handleReset() {
    if (!confirm('모든 코드를 기본값으로 초기화하시겠습니까? 현재 편집 내용이 모두 사라집니다.')) return;
    resetCodes();
    const gs = getCodeGroups();
    setGroups(gs);
    reloadItems();
    setEditMode(false);
  }

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">코드 관리</h1>
          <p className="mt-1 text-sm text-slate-500">
            시스템 전반에서 사용되는 공통 코드값을 관리합니다.
          </p>
        </div>
        <div className="flex gap-2">
          {selectedGroup && !selectedGroup.external && (
            editMode ? (
              <>
                <button
                  onClick={handleSaveAll}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  저장
                </button>
                <button
                  onClick={() => {
                    reloadItems();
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
            )
          )}
          {selectedGroup && !selectedGroup.external && (
            <button
              onClick={handleAdd}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
            >
              + 코드 추가
            </button>
          )}
          <button
            onClick={handleReset}
            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
          >
            기본값 복원
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[240px_1fr] gap-4">
        {/* 좌측: 그룹 목록 */}
        <aside className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            코드 그룹
          </div>
          <ul>
            {groups.map(g => {
              const isActive = g.id === selectedGroupId;
              return (
                <li key={g.id}>
                  <button
                    onClick={() => setSelectedGroupId(g.id)}
                    className={`block w-full border-b border-slate-100 px-3 py-2.5 text-left text-sm transition-colors dark:border-slate-900 ${
                      isActive
                        ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{g.name}</span>
                      {g.external && <span className="text-xs text-slate-400">↗</span>}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">{g.id}</div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* 우측: 항목 테이블 */}
        <section>
          {selectedGroup && (
            <div className="mb-3">
              <h2 className="text-lg font-semibold">{selectedGroup.name}</h2>
              {selectedGroup.description && (
                <p className="text-xs text-slate-500">{selectedGroup.description}</p>
              )}
            </div>
          )}

          {selectedGroup?.external ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
                이 코드 그룹은 다속성 참조표이므로 별도 화면에서 관리됩니다.
              </p>
              {selectedGroup.externalHref && (
                <Link
                  href={selectedGroup.externalHref}
                  className="inline-block rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  {selectedGroup.name} 화면으로 이동 →
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                    <th className="border-r border-slate-200 px-3 py-2 text-left font-semibold dark:border-slate-800">코드</th>
                    <th className="border-r border-slate-200 px-3 py-2 text-left font-semibold dark:border-slate-800">표시명</th>
                    <th className="border-r border-slate-200 px-3 py-2 text-left font-semibold dark:border-slate-800">상위 코드</th>
                    <th className="border-r border-slate-200 px-3 py-2 text-center font-semibold dark:border-slate-800">순서</th>
                    <th className="border-r border-slate-200 px-3 py-2 text-center font-semibold dark:border-slate-800">사용</th>
                    <th className="border-r border-slate-200 px-3 py-2 text-left font-semibold dark:border-slate-800">비고</th>
                    {editMode && <th className="px-3 py-2" />}
                  </tr>
                </thead>
                <tbody>
                  {items.map(row => {
                    const edited = editing[row.id] ?? row;
                    return (
                      <tr key={row.id} className="border-b border-slate-100 dark:border-slate-900">
                        <td className="border-r border-slate-200 px-3 py-2 font-mono dark:border-slate-800">
                          {editMode && newRowIds.has(row.id) ? (
                            <input
                              value={edited.code}
                              onChange={e => updateField(row.id, 'code', e.target.value)}
                              placeholder="코드 입력"
                              className="w-28 rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
                            />
                          ) : (
                            <span title="코드값은 기본키이므로 수정할 수 없습니다">{row.code}</span>
                          )}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 dark:border-slate-800">
                          {editMode ? (
                            <input
                              value={edited.label}
                              onChange={e => updateField(row.id, 'label', e.target.value)}
                              className="w-36 rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
                            />
                          ) : row.label}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-slate-500 dark:border-slate-800">
                          {editMode ? (
                            <input
                              value={edited.parentCode ?? ''}
                              onChange={e => updateField(row.id, 'parentCode', e.target.value || undefined)}
                              className="w-28 rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
                            />
                          ) : (row.parentCode ?? '-')}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-center dark:border-slate-800">
                          {editMode ? (
                            <input
                              type="number"
                              value={edited.sortOrder}
                              onChange={e => updateField(row.id, 'sortOrder', Number(e.target.value))}
                              className="w-16 rounded border border-slate-300 px-2 py-1 text-center text-sm dark:border-slate-700 dark:bg-slate-900"
                            />
                          ) : row.sortOrder}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-center dark:border-slate-800">
                          {editMode ? (
                            <input
                              type="checkbox"
                              checked={edited.active}
                              onChange={e => updateField(row.id, 'active', e.target.checked)}
                            />
                          ) : (row.active ? '✓' : '–')}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2 text-slate-500 dark:border-slate-800">
                          {editMode ? (
                            <input
                              value={edited.remark ?? ''}
                              onChange={e => updateField(row.id, 'remark', e.target.value || undefined)}
                              className="w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
                            />
                          ) : (row.remark ?? '')}
                        </td>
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
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={editMode ? 7 : 6} className="px-4 py-8 text-center text-slate-500">
                        등록된 코드가 없습니다. "+ 코드 추가"로 시작하세요.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-500">
            ※ 코드 관리에서 항원(ANTIGEN) 및 혈액형 시스템(ANTIGEN_SYSTEM)을 편집하면 패널 관리와 검사 화면에 자동 반영됩니다.
          </p>
        </section>
      </div>
    </div>
  );
}
