'use client';

import { useState, useEffect, useRef } from 'react';
import { AntigenProfile, AntigenValue, PanelCell } from '@/app/types';
import { CodeItem } from '@/app/types/code';
import {
  getDynamicAntigenGroups,
  getDynamicAllAntigens,
  getDynamicAntigenDisplayNames,
  saveCodeItem,
  newCodeItemId,
  getCodeItems,
} from '@/app/lib/codeStorage';

interface PanelEditorProps {
  cells: PanelCell[];
  onChange: (cells: PanelCell[]) => void;
  readOnly?: boolean;
  onHiddenAntigensChange?: (hidden: Set<string>) => void; // 숨긴 항원 목록을 부모에 전달
}

// 동적 항원 목록 기반 빈 항원 프로파일 생성
function emptyProfile(allAntigens: string[]): AntigenProfile {
  const profile: AntigenProfile = {};
  allAntigens.forEach(a => { profile[a] = '0'; });
  return profile;
}

// 저장 전에 숨긴 항원을 cells에서 제거
export function stripHiddenAntigens(cells: PanelCell[], hidden: Set<string>): PanelCell[] {
  if (hidden.size === 0) return cells;
  return cells.map(cell => {
    const cleaned: AntigenProfile = {};
    for (const [key, val] of Object.entries(cell.antigens)) {
      if (!hidden.has(key)) {
        cleaned[key] = val;
      }
    }
    return { ...cell, antigens: cleaned };
  });
}

// 동적 항원 목록 기반 빈 패널 셀 11개 생성
export function createEmptyCells(allAntigens?: string[]): PanelCell[] {
  const antigens = allAntigens ?? getDynamicAllAntigens();
  return Array.from({ length: 11 }, (_, i) => ({
    cellNumber: i + 1,
    cellName: '',
    lotNumber: '',
    antigens: emptyProfile(antigens),
  }));
}

export default function PanelEditor({ cells, onChange, readOnly = false, onHiddenAntigensChange }: PanelEditorProps) {
  // 동적 항원 목록을 클라이언트에서 조회
  const [antigenGroups, setAntigenGroups] = useState<{ name: string; antigens: string[] }[]>([]);
  const [allAntigens, setAllAntigens] = useState<string[]>([]);
  const [displayNames, setDisplayNames] = useState<Record<string, string>>({});

  // 항원 열 관리 상태
  const [hiddenAntigens, setHiddenAntigens] = useState<Set<string>>(new Set());
  const [showColumnManager, setShowColumnManager] = useState(false);
  const columnManagerRef = useRef<HTMLDivElement>(null);

  // 새 항원 추가 폼 상태
  const [newAntigenCode, setNewAntigenCode] = useState('');
  const [newAntigenLabel, setNewAntigenLabel] = useState('');
  const [newAntigenGroup, setNewAntigenGroup] = useState('');

  // 항원 데이터 로드
  const loadAntigenData = () => {
    setAntigenGroups(getDynamicAntigenGroups());
    setAllAntigens(getDynamicAllAntigens());
    setDisplayNames(getDynamicAntigenDisplayNames());
  };

  useEffect(() => {
    loadAntigenData();
  }, []);

  // 팝오버 외부 클릭 시 닫기
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (columnManagerRef.current && !columnManagerRef.current.contains(e.target as Node)) {
        setShowColumnManager(false);
      }
    }
    if (showColumnManager) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showColumnManager]);

  // 사용 가능한 혈액형 시스템 목록 (새 항원 추가 시 상위 그룹 선택용)
  const availableSystems = getCodeItems('ANTIGEN_SYSTEM').filter(i => i.active);

  const toggleAntigen = (cellIdx: number, antigen: string) => {
    if (readOnly) return;
    const updated = cells.map((cell, i) => {
      if (i !== cellIdx) return cell;
      const newValue: AntigenValue = cell.antigens[antigen] === '+' ? '0' : '+';
      return { ...cell, antigens: { ...cell.antigens, [antigen]: newValue } };
    });
    onChange(updated);
  };

  const updateCellName = (cellIdx: number, value: string) => {
    const updated = cells.map((cell, i) =>
      i === cellIdx ? { ...cell, cellName: value } : cell
    );
    onChange(updated);
  };

  const updateLotNumber = (cellIdx: number, value: string) => {
    const updated = cells.map((cell, i) =>
      i === cellIdx ? { ...cell, lotNumber: value } : cell
    );
    onChange(updated);
  };

  // 항원 열 숨기기/표시 토글
  const toggleHiddenAntigen = (antigen: string) => {
    setHiddenAntigens(prev => {
      const next = new Set(prev);
      if (next.has(antigen)) {
        next.delete(antigen);
      } else {
        next.add(antigen);
      }
      onHiddenAntigensChange?.(next);
      return next;
    });
  };

  // 새 항원 추가 핸들러
  const handleAddNewAntigen = () => {
    if (!newAntigenCode.trim() || !newAntigenLabel.trim() || !newAntigenGroup) return;

    // codeStorage에 새 항원 등록
    const existingAntigens = getCodeItems('ANTIGEN').filter(i => i.active && i.parentCode === newAntigenGroup);
    const maxOrder = existingAntigens.length > 0
      ? Math.max(...existingAntigens.map(a => a.sortOrder))
      : 0;

    const newItem: CodeItem = {
      id: newCodeItemId(),
      groupId: 'ANTIGEN',
      code: newAntigenCode.trim(),
      label: newAntigenLabel.trim(),
      parentCode: newAntigenGroup,
      sortOrder: maxOrder + 1,
      active: true,
    };
    saveCodeItem(newItem);

    // cells에 새 항원을 '0'으로 초기화
    const updated = cells.map(cell => ({
      ...cell,
      antigens: { ...cell.antigens, [newAntigenCode.trim()]: '0' as AntigenValue },
    }));
    onChange(updated);

    // 항원 데이터 다시 로드
    loadAntigenData();

    // 폼 초기화
    setNewAntigenCode('');
    setNewAntigenLabel('');
    setNewAntigenGroup('');
  };

  // 표시할 항원 목록 (숨겨진 항원 제외)
  const visibleAntigens = allAntigens.filter(a => !hiddenAntigens.has(a));
  const visibleGroups = antigenGroups
    .map(g => ({
      ...g,
      antigens: g.antigens.filter(a => !hiddenAntigens.has(a)),
    }))
    .filter(g => g.antigens.length > 0);

  // 로딩 중이면 빈 테이블 표시 방지
  if (allAntigens.length === 0) {
    return <div className="py-4 text-center text-sm text-slate-400">항원 데이터 로딩 중...</div>;
  }

  return (
    <div>
      {/* 항원 열 관리 툴바 */}
      {!readOnly && (
        <div className="relative mb-2 flex items-center gap-2" ref={columnManagerRef}>
          <button
            type="button"
            onClick={() => setShowColumnManager(!showColumnManager)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            항원 열 관리
            {hiddenAntigens.size > 0 && (
              <span className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white">
                {hiddenAntigens.size}
              </span>
            )}
          </button>

          {/* 팝오버 드롭다운 */}
          {showColumnManager && (
            <div className="absolute left-0 top-full z-50 mt-1 w-96 rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
              {/* 현재 항원 열 표시/숨기기 */}
              <div className="border-b border-slate-200 p-3 dark:border-slate-700">
                <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">항원 열 표시 설정</h4>
                <div className="max-h-48 overflow-y-auto">
                  {antigenGroups.map(group => (
                    <div key={group.name} className="mb-2">
                      <div className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">{group.name}</div>
                      <div className="flex flex-wrap gap-1">
                        {group.antigens.map(antigen => (
                          <label
                            key={antigen}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-xs transition-colors ${
                              hiddenAntigens.has(antigen)
                                ? 'bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500'
                                : 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={!hiddenAntigens.has(antigen)}
                              onChange={() => toggleHiddenAntigen(antigen)}
                              className="h-3 w-3 rounded"
                            />
                            {displayNames[antigen] ?? antigen}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 새 항원 추가 */}
              <div className="p-3">
                <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">새 항원 추가</h4>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newAntigenCode}
                      onChange={e => setNewAntigenCode(e.target.value)}
                      placeholder="항원 코드 (예: Lua)"
                      className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                    />
                    <input
                      type="text"
                      value={newAntigenLabel}
                      onChange={e => setNewAntigenLabel(e.target.value)}
                      placeholder="표시명 (예: Luᵃ)"
                      className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={newAntigenGroup}
                      onChange={e => setNewAntigenGroup(e.target.value)}
                      className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                    >
                      <option value="">상위 그룹 선택</option>
                      {availableSystems.map(sys => (
                        <option key={sys.code} value={sys.code}>{sys.label}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddNewAntigen}
                      disabled={!newAntigenCode.trim() || !newAntigenLabel.trim() || !newAntigenGroup}
                      className="rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      추가
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 패널 테이블 */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            {/* 그룹 헤더 */}
            <tr className="bg-slate-50 dark:bg-slate-900">
              <th className="sticky left-0 z-10 bg-slate-50 px-2 py-1 dark:bg-slate-900" colSpan={3}></th>
              {visibleGroups.map(group => (
                <th
                  key={group.name}
                  colSpan={group.antigens.length}
                  className="border-l border-slate-300 px-1 py-1 text-center text-xs font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400"
                >
                  {group.name}
                </th>
              ))}
            </tr>
            {/* 항원 이름 헤더 */}
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="sticky left-0 z-10 bg-slate-100 px-2 py-1 text-center dark:bg-slate-800">No</th>
              <th className="sticky left-8 z-10 bg-slate-100 px-2 py-1 text-center dark:bg-slate-800">셀명</th>
              <th className="bg-slate-100 px-2 py-1 text-center dark:bg-slate-800">로트</th>
              {visibleAntigens.map(antigen => {
                const isGroupStart = visibleGroups.some(g => g.antigens[0] === antigen);
                return (
                  <th
                    key={antigen}
                    className={`px-1 py-1 text-center text-xs font-medium ${
                      isGroupStart ? 'border-l border-slate-300 dark:border-slate-700' : ''
                    }`}
                  >
                    {displayNames[antigen] ?? antigen}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {cells.map((cell, cellIdx) => (
              <tr
                key={cell.cellNumber}
                className="border-t border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
              >
                <td className="sticky left-0 z-10 bg-white px-2 py-1 text-center font-medium dark:bg-slate-900">
                  {cell.cellNumber}
                </td>
                <td className="sticky left-8 z-10 bg-white px-1 py-1 dark:bg-slate-900">
                  {readOnly ? (
                    <span className="text-xs">{cell.cellName}</span>
                  ) : (
                    <input
                      type="text"
                      value={cell.cellName}
                      onChange={e => updateCellName(cellIdx, e.target.value)}
                      className="w-16 rounded border border-slate-300 px-1 py-0.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      placeholder="R1R1"
                    />
                  )}
                </td>
                <td className="px-1 py-1">
                  {readOnly ? (
                    <span className="text-xs">{cell.lotNumber}</span>
                  ) : (
                    <input
                      type="text"
                      value={cell.lotNumber}
                      onChange={e => updateLotNumber(cellIdx, e.target.value)}
                      className="w-16 rounded border border-slate-300 px-1 py-0.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      placeholder="로트번호"
                    />
                  )}
                </td>
                {visibleAntigens.map(antigen => {
                  // 기존 데이터에 없는 새 항원은 '0'으로 기본값 처리
                  const val = cell.antigens[antigen] ?? '0';
                  const isGroupStart = visibleGroups.some(g => g.antigens[0] === antigen);
                  return (
                    <td
                      key={antigen}
                      className={`px-1 py-1 text-center ${
                        isGroupStart ? 'border-l border-slate-300 dark:border-slate-700' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleAntigen(cellIdx, antigen)}
                        disabled={readOnly}
                        className={`inline-flex h-6 w-6 items-center justify-center rounded text-xs font-bold transition-colors ${
                          val === '+'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                            : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
                        } ${readOnly ? 'cursor-default' : 'cursor-pointer hover:opacity-80'}`}
                      >
                        {val === '+' ? '+' : '0'}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
