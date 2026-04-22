'use client';

import { useState, useEffect } from 'react';
import { CellReaction, ReagentPanel, ReactionStrength, TestPhase } from '@/app/types';
import { TEST_PHASES, PHASE_COLORS } from '@/app/lib/constants';
import {
  getDynamicAntigenGroups,
  getDynamicAntigenDisplayNames,
} from '@/app/lib/codeStorage';
import ReactionInput from './ReactionInput';

interface TestGridProps {
  panel: ReagentPanel;
  reactions: CellReaction[];
  onReactionsChange: (reactions: CellReaction[]) => void;
  readOnly?: boolean;
}

export default function TestGrid({ panel, reactions, onReactionsChange, readOnly = false }: TestGridProps) {
  // 표시명은 codeStorage에서, 항원 목록은 패널 데이터에서 추출
  const [displayNames, setDisplayNames] = useState<Record<string, string>>({});
  const [codeGroups, setCodeGroups] = useState<{ name: string; antigens: string[] }[]>([]);

  useEffect(() => {
    setDisplayNames(getDynamicAntigenDisplayNames());
    setCodeGroups(getDynamicAntigenGroups());
  }, []);

  // 패널에 저장된 항원만 추출 (패널 데이터 기준)
  const panelAntigenKeys = panel.cells[0]
    ? Object.keys(panel.cells[0].antigens)
    : [];

  // 패널 항원을 codeStorage 그룹 순서로 정렬 + 그룹화
  const panelAntigenSet = new Set(panelAntigenKeys);
  const antigenGroups = codeGroups
    .map(g => ({
      ...g,
      antigens: g.antigens.filter(a => panelAntigenSet.has(a)),
    }))
    .filter(g => g.antigens.length > 0);

  // 그룹에 속하지 않는 패널 항원도 포함 (기타 그룹)
  const groupedAntigens = new Set(antigenGroups.flatMap(g => g.antigens));
  const ungrouped = panelAntigenKeys.filter(a => !groupedAntigens.has(a));
  const allGroups = ungrouped.length > 0
    ? [...antigenGroups, { name: '기타', antigens: ungrouped }]
    : antigenGroups;

  const allAntigens = allGroups.flatMap(g => g.antigens);

  const updateReaction = (cellNumber: number, phase: TestPhase, value: ReactionStrength) => {
    const updated = reactions.map(r => {
      if (r.cellNumber !== cellNumber) return r;
      return { ...r, reactions: { ...r.reactions, [phase]: value } };
    });
    onReactionsChange(updated);
  };

  if (allAntigens.length === 0) {
    return <div className="py-4 text-center text-sm text-slate-400">항원 데이터 로딩 중...</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          {/* 대분류 헤더 — 항원 그룹 + LISS/Enzyme 개별 헤더 */}
          <tr className="bg-slate-50 dark:bg-slate-900">
            <th className="sticky left-0 z-10 bg-slate-50 dark:bg-slate-900" colSpan={2}></th>
            {allGroups.map(group => (
              <th
                key={group.name}
                colSpan={group.antigens.length}
                className="border-l border-slate-300 px-1 py-1 text-center text-xs font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400"
              >
                {group.name}
              </th>
            ))}
            {/* LISS / Enzyme 각각 독립 헤더 */}
            {TEST_PHASES.map(phase => {
              const colors = PHASE_COLORS[phase.key as keyof typeof PHASE_COLORS];
              return (
                <th
                  key={phase.key}
                  className={`border-l-2 ${colors.border} px-2 py-1 text-center text-xs font-semibold ${colors.headerText} ${colors.headerBg}`}
                >
                  {phase.label}
                </th>
              );
            })}
          </tr>
          {/* 항원명 / 검사단계 헤더 */}
          <tr className="bg-slate-100 dark:bg-slate-800">
            <th className="sticky left-0 z-10 bg-slate-100 px-2 py-1 text-center dark:bg-slate-800">No</th>
            <th className="sticky left-8 z-10 bg-slate-100 px-2 py-1 text-center dark:bg-slate-800">셀명</th>
            {allAntigens.map(antigen => {
              const isGroupStart = allGroups.some(g => g.antigens[0] === antigen);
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
            {/* 각 phase 헤더 셀 (반응 입력 열 제목) */}
            {TEST_PHASES.map(phase => {
              const colors = PHASE_COLORS[phase.key as keyof typeof PHASE_COLORS];
              return (
                <th
                  key={`sub-${phase.key}`}
                  className={`border-l-2 ${colors.border} px-2 py-1 text-center text-xs font-medium ${colors.text}`}
                >
                  반응
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {panel.cells.map(cell => {
            const cellReaction = reactions.find(r => r.cellNumber === cell.cellNumber);
            return (
              <tr
                key={cell.cellNumber}
                className="border-t border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
              >
                <td className="sticky left-0 z-10 bg-white px-2 py-1 text-center font-medium dark:bg-slate-900">
                  {cell.cellNumber}
                </td>
                <td className="sticky left-8 z-10 bg-white px-2 py-1 text-xs dark:bg-slate-900">
                  {cell.cellName}
                </td>
                {allAntigens.map(antigen => {
                  // 기존 데이터에 없는 새 항원은 '0'으로 기본값 처리
                  const val = cell.antigens[antigen] ?? '0';
                  const isGroupStart = allGroups.some(g => g.antigens[0] === antigen);
                  return (
                    <td
                      key={antigen}
                      className={`px-1 py-1 text-center ${
                        isGroupStart ? 'border-l border-slate-300 dark:border-slate-700' : ''
                      }`}
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded text-xs font-bold ${
                          val === '+'
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                            : 'text-slate-400 dark:text-slate-600'
                        }`}
                      >
                        {val === '+' ? '+' : '0'}
                      </span>
                    </td>
                  );
                })}
                {/* 반응 입력 셀 — phase별 색상 적용 */}
                {TEST_PHASES.map(phase => {
                  const colors = PHASE_COLORS[phase.key as keyof typeof PHASE_COLORS];
                  return (
                    <td
                      key={phase.key}
                      className={`border-l-2 ${colors.border} px-1 py-1 text-center ${colors.headerBg}`}
                    >
                      <ReactionInput
                        value={cellReaction?.reactions[phase.key]}
                        onChange={val => updateReaction(cell.cellNumber, phase.key as TestPhase, val)}
                        readOnly={readOnly}
                      />
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
