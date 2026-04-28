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
  const [displayNames, setDisplayNames] = useState<Record<string, string>>({});
  const [codeGroups, setCodeGroups] = useState<{ name: string; antigens: string[] }[]>([]);

  useEffect(() => {
    setDisplayNames(getDynamicAntigenDisplayNames());
    setCodeGroups(getDynamicAntigenGroups());
  }, []);

  const panelAntigenKeys = panel.cells[0]
    ? Object.keys(panel.cells[0].antigens)
    : [];

  const panelAntigenSet = new Set(panelAntigenKeys);
  const antigenGroups = codeGroups
    .map(g => ({ ...g, antigens: g.antigens.filter(a => panelAntigenSet.has(a)) }))
    .filter(g => g.antigens.length > 0);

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
    return <div className="py-4 text-center text-sm text-ink-3">항원 데이터 로딩 중...</div>;
  }

  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-card-bg" style={{ boxShadow: 'var(--shadow-1)' }}>
      <div className="overflow-x-auto">
        <table className="tnum w-full border-collapse text-[12.5px]">
          <thead>
            {/* 그룹 헤더 */}
            <tr>
              <th colSpan={2} className="bg-card-bg" style={{ background: 'white' }} />
              {allGroups.map(group => (
                <th
                  key={group.name}
                  colSpan={group.antigens.length}
                  className="border-b border-line border-l border-line-strong bg-[#fafbfd] px-1 py-2 text-center text-[10px] font-bold uppercase tracking-[0.1em] text-ink-3 dark:bg-slate-900"
                >
                  {group.name}
                </th>
              ))}
              {TEST_PHASES.map(phase => {
                const isLiss = phase.key === 'LISS';
                return (
                  <th
                    key={phase.key}
                    className={`border-l-2 px-2 py-2 text-center text-xs font-semibold ${
                      isLiss
                        ? 'border-accent bg-accent-tint text-accent-ink'
                        : 'border-v2-amber bg-amber-tint text-v2-amber'
                    }`}
                  >
                    {phase.label}
                  </th>
                );
              })}
            </tr>
            {/* 항원명 헤더 */}
            <tr>
              <th className="sticky left-0 z-10 bg-card-bg px-2 py-2 text-center text-[11.5px] font-semibold text-ink dark:bg-slate-800">
                #
              </th>
              <th className="sticky left-8 z-10 bg-card-bg px-2 py-2 text-left text-[11.5px] font-semibold text-ink dark:bg-slate-800">
                Cell
              </th>
              {allAntigens.map(antigen => {
                const isGroupStart = allGroups.some(g => g.antigens[0] === antigen);
                return (
                  <th
                    key={antigen}
                    className={`border-b border-line-strong px-1 py-2 text-center text-[11.5px] font-semibold text-ink ${
                      isGroupStart ? 'border-l border-line-strong' : ''
                    }`}
                  >
                    {displayNames[antigen] ?? antigen}
                  </th>
                );
              })}
              {TEST_PHASES.map(phase => {
                const isLiss = phase.key === 'LISS';
                return (
                  <th
                    key={`sub-${phase.key}`}
                    className={`border-l-2 border-b border-line-strong px-2 py-2 text-center text-[11.5px] font-medium ${
                      isLiss ? 'border-accent text-accent-ink' : 'border-v2-amber text-v2-amber'
                    }`}
                  >
                    AHG
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {panel.cells.map((cell, ci) => {
              const cellReaction = reactions.find(r => r.cellNumber === cell.cellNumber);
              return (
                <tr
                  key={cell.cellNumber}
                  className={`border-t border-[#f2f4f7] transition-colors hover:bg-accent-tint dark:border-slate-800 dark:hover:bg-slate-800/50 ${
                    ci % 2 === 1 ? 'bg-[#fbfcfd] dark:bg-slate-900/30' : ''
                  }`}
                >
                  <td className="sticky left-0 z-10 bg-inherit px-2 py-[7px] text-center font-mono text-[11px] text-ink-3">
                    {String(cell.cellNumber).padStart(2, '0')}
                  </td>
                  <td className="sticky left-8 z-10 bg-inherit px-2 py-[7px] text-left font-semibold text-ink">
                    {cell.cellName}
                  </td>
                  {allAntigens.map(antigen => {
                    const val = cell.antigens[antigen] ?? '0';
                    const isGroupStart = allGroups.some(g => g.antigens[0] === antigen);
                    return (
                      <td
                        key={antigen}
                        className={`px-1 py-[7px] text-center ${isGroupStart ? 'border-l border-line-strong' : ''}`}
                      >
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-[5px] text-[11.5px] font-bold ${
                            val === '+'
                              ? 'bg-accent-tint text-accent-ink shadow-[inset_0_0_0_1px_#d3e0ff] dark:shadow-none'
                              : 'bg-[#f2f4f7] text-[#b0b8c4] dark:bg-slate-800'
                          }`}
                        >
                          {val === '+' ? '+' : '·'}
                        </span>
                      </td>
                    );
                  })}
                  {TEST_PHASES.map(phase => {
                    const isLiss = phase.key === 'LISS';
                    return (
                      <td
                        key={phase.key}
                        className={`border-l-2 px-1 py-[7px] text-center ${
                          isLiss
                            ? 'border-accent bg-[rgba(234,241,255,0.4)] dark:bg-blue-950/20'
                            : 'border-v2-amber bg-[rgba(255,244,229,0.4)] dark:bg-amber-950/20'
                        }`}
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
    </div>
  );
}
