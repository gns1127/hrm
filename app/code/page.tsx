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
  const [newRowIds, setNewRowIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const gs = getCodeGroups();
    setGroups(gs);
    if (gs.length > 0) setSelectedGroupId(gs[0].id);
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
    setEditing(prev => ({ ...prev, [id]: { ...prev[id], [key]: value } }));
  }

  function handleSaveAll() {
    const editedList = Object.values(editing).map(i => ({ ...i, code: i.code.trim() }));
    if (editedList.some(i => !i.code)) { alert('코드값이 비어 있는 행이 있습니다.'); return; }
    const seen = new Set<string>();
    const dupes = new Set<string>();
    for (const i of editedList) { if (seen.has(i.code)) dupes.add(i.code); seen.add(i.code); }
    if (dupes.size > 0) { alert(`중복된 코드값: ${[...dupes].join(', ')}`); return; }
    editedList.forEach(i => saveCodeItem(i));
    reloadItems();
    setEditMode(false);
  }

  function handleAdd() {
    const maxOrder = items.reduce((m, i) => Math.max(m, i.sortOrder), 0);
    const newItem: CodeItem = { id: newCodeItemId(), groupId: selectedGroupId, code: '', label: '', sortOrder: maxOrder + 1, active: true };
    setItems(prev => [...prev, newItem]);
    setEditing(prev => ({ ...prev, [newItem.id]: { ...newItem } }));
    setNewRowIds(prev => { const next = new Set(prev); next.add(newItem.id); return next; });
    setEditMode(true);
  }

  function handleDelete(id: string) {
    if (!confirm('이 코드를 삭제하시겠습니까?')) return;
    if (newRowIds.has(id)) {
      setItems(prev => prev.filter(i => i.id !== id));
      setEditing(prev => { const next = { ...prev }; delete next[id]; return next; });
      setNewRowIds(prev => { const next = new Set(prev); next.delete(id); return next; });
      return;
    }
    deleteCodeItem(id);
    reloadItems();
  }

  function handleReset() {
    if (!confirm('모든 코드를 기본값으로 초기화하시겠습니까?')) return;
    resetCodes();
    const gs = getCodeGroups();
    setGroups(gs);
    reloadItems();
    setEditMode(false);
  }

  const inputCls = "rounded-[5px] border border-line-strong bg-card-bg px-2 py-1 text-[12px] text-ink focus:border-accent focus:outline-none dark:bg-slate-900";

  return (
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          Administration
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">코드 관리</h1>
            <p className="mt-2 text-[14.5px] text-ink-2">시스템 전반에서 사용되는 공통 코드값을 관리합니다.</p>
          </div>
          <div className="flex gap-2">
            {selectedGroup && !selectedGroup.external && (
              editMode ? (
                <>
                  <button onClick={handleSaveAll}
                    className="rounded-lg px-4 py-[9px] text-[13.5px] font-medium text-white"
                    style={{ background: 'var(--accent)', boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(30,78,216,0.4)' }}>
                    저장
                  </button>
                  <button onClick={() => { reloadItems(); setEditMode(false); }}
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
              )
            )}
            {selectedGroup && !selectedGroup.external && (
              <button onClick={handleAdd}
                className="rounded-lg border border-line-strong bg-card-bg px-4 py-[9px] text-[13.5px] font-medium text-ink hover:bg-background">
                + 코드 추가
              </button>
            )}
            <button onClick={handleReset}
              className="rounded-lg border border-red-300 px-4 py-[9px] text-[13.5px] font-medium text-danger hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950">
              기본값 복원
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[240px_1fr] gap-5">
        {/* 좌측: 그룹 목록 */}
        <aside className="overflow-hidden rounded-[10px] border border-line bg-card-bg" style={{ boxShadow: 'var(--shadow-1)' }}>
          <div className="border-b border-line bg-[#fafbfd] px-3 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">
            코드 그룹
          </div>
          <ul>
            {groups.map(g => {
              const isActive = g.id === selectedGroupId;
              return (
                <li key={g.id}>
                  <button
                    onClick={() => setSelectedGroupId(g.id)}
                    className={`block w-full border-b border-[#f2f4f7] px-3 py-2.5 text-left text-[13px] transition-colors dark:border-slate-800 ${
                      isActive
                        ? 'bg-accent-tint font-semibold text-accent-ink'
                        : 'text-ink hover:bg-[#fafbfd] dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{g.name}</span>
                      {g.external && <span className="text-[11px] text-ink-3">↗</span>}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-ink-3">{g.id}</div>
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
              <h2 className="font-serif text-[22px] font-medium tracking-tight">{selectedGroup.name}</h2>
              {selectedGroup.description && (
                <p className="mt-1 text-[12px] text-ink-3">{selectedGroup.description}</p>
              )}
            </div>
          )}

          {selectedGroup?.external ? (
            <div className="rounded-[10px] border border-line bg-[#fafbfd] p-6 text-center dark:bg-slate-900">
              <p className="mb-3 text-[13px] text-ink-2">이 코드 그룹은 다속성 참조표이므로 별도 화면에서 관리됩니다.</p>
              {selectedGroup.externalHref && (
                <Link href={selectedGroup.externalHref}
                  className="inline-block rounded-lg px-4 py-[9px] text-[13.5px] font-medium text-white"
                  style={{ background: 'var(--accent)', boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(30,78,216,0.4)' }}>
                  {selectedGroup.name} 화면으로 이동 →
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-[10px] border border-line bg-card-bg" style={{ boxShadow: 'var(--shadow-1)' }}>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[12.5px]">
                  <thead>
                    <tr>
                      <th className="border-b border-r border-line bg-[#fafbfd] px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">코드</th>
                      <th className="border-b border-r border-line bg-[#fafbfd] px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">표시명</th>
                      <th className="border-b border-r border-line bg-[#fafbfd] px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">상위 코드</th>
                      <th className="border-b border-r border-line bg-[#fafbfd] px-3 py-2.5 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">순서</th>
                      <th className="border-b border-r border-line bg-[#fafbfd] px-3 py-2.5 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">사용</th>
                      <th className="border-b border-r border-line bg-[#fafbfd] px-3 py-2.5 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">비고</th>
                      {editMode && <th className="border-b border-line bg-[#fafbfd] px-3 py-2.5 dark:bg-slate-900" />}
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((row, ri) => {
                      const edited = editing[row.id] ?? row;
                      return (
                        <tr key={row.id} className={`border-t border-[#f2f4f7] dark:border-slate-800 ${ri % 2 === 1 ? 'bg-[#fbfcfd] dark:bg-slate-900/30' : ''}`}>
                          <td className="border-r border-line px-3 py-2 font-mono text-ink">
                            {editMode && newRowIds.has(row.id) ? (
                              <input value={edited.code} onChange={e => updateField(row.id, 'code', e.target.value)} placeholder="코드 입력" className={`w-28 ${inputCls}`} />
                            ) : (
                              <span title="코드값은 기본키이므로 수정할 수 없습니다">{row.code}</span>
                            )}
                          </td>
                          <td className="border-r border-line px-3 py-2">
                            {editMode ? <input value={edited.label} onChange={e => updateField(row.id, 'label', e.target.value)} className={`w-36 ${inputCls}`} /> : row.label}
                          </td>
                          <td className="border-r border-line px-3 py-2 text-ink-3">
                            {editMode ? <input value={edited.parentCode ?? ''} onChange={e => updateField(row.id, 'parentCode', e.target.value || undefined)} className={`w-28 ${inputCls}`} /> : (row.parentCode ?? '-')}
                          </td>
                          <td className="border-r border-line px-3 py-2 text-center">
                            {editMode ? <input type="number" value={edited.sortOrder} onChange={e => updateField(row.id, 'sortOrder', Number(e.target.value))} className={`w-16 text-center ${inputCls}`} /> : row.sortOrder}
                          </td>
                          <td className="border-r border-line px-3 py-2 text-center">
                            {editMode ? <input type="checkbox" checked={edited.active} onChange={e => updateField(row.id, 'active', e.target.checked)} /> : (row.active ? '✓' : '–')}
                          </td>
                          <td className="border-r border-line px-3 py-2 text-ink-3">
                            {editMode ? <input value={edited.remark ?? ''} onChange={e => updateField(row.id, 'remark', e.target.value || undefined)} className={`w-full ${inputCls}`} /> : (row.remark ?? '')}
                          </td>
                          {editMode && (
                            <td className="px-2 py-2 text-center">
                              <button onClick={() => handleDelete(row.id)} className="text-[11px] font-medium text-danger hover:underline">삭제</button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                    {items.length === 0 && (
                      <tr><td colSpan={editMode ? 7 : 6} className="px-4 py-8 text-center text-ink-3">등록된 코드가 없습니다.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <p className="mt-4 text-[12px] text-ink-3">
            ※ 항원(ANTIGEN) 및 혈액형 시스템(ANTIGEN_SYSTEM)을 편집하면 패널 관리와 검사 화면에 자동 반영됩니다.
          </p>
        </section>
      </div>
    </div>
  );
}
