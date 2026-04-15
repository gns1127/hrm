'use client';

import { CellReaction, ReagentPanel, ReactionStrength, TestPhase } from '@/app/types';
import { ANTIGEN_GROUPS, ALL_ANTIGENS, ANTIGEN_DISPLAY_NAMES, TEST_PHASES } from '@/app/lib/constants';
import ReactionInput from './ReactionInput';

interface TestGridProps {
  panel: ReagentPanel;
  reactions: CellReaction[];
  onReactionsChange: (reactions: CellReaction[]) => void;
  readOnly?: boolean;
}

export default function TestGrid({ panel, reactions, onReactionsChange, readOnly = false }: TestGridProps) {
  const updateReaction = (cellNumber: number, phase: TestPhase, value: ReactionStrength) => {
    const updated = reactions.map(r => {
      if (r.cellNumber !== cellNumber) return r;
      return { ...r, reactions: { ...r.reactions, [phase]: value } };
    });
    onReactionsChange(updated);
  };

  // 항원 컬럼 수 계산
  const antigenColSpan = ALL_ANTIGENS.length;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          {/* 대분류 헤더 */}
          <tr className="bg-zinc-50 dark:bg-zinc-900">
            <th className="sticky left-0 z-10 bg-zinc-50 dark:bg-zinc-900" colSpan={2}></th>
            {ANTIGEN_GROUPS.map(group => (
              <th
                key={group.name}
                colSpan={group.antigens.length}
                className="border-l border-zinc-300 px-1 py-1 text-center text-xs font-semibold text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
              >
                {group.name}
              </th>
            ))}
            <th
              colSpan={TEST_PHASES.length}
              className="border-l-2 border-blue-300 px-1 py-1 text-center text-xs font-semibold text-blue-600 dark:border-blue-700 dark:text-blue-400"
            >
              반응 결과
            </th>
          </tr>
          {/* 항원명 / 검사단계 헤더 */}
          <tr className="bg-zinc-100 dark:bg-zinc-800">
            <th className="sticky left-0 z-10 bg-zinc-100 px-2 py-1 text-center dark:bg-zinc-800">No</th>
            <th className="sticky left-8 z-10 bg-zinc-100 px-2 py-1 text-center dark:bg-zinc-800">셀명</th>
            {ALL_ANTIGENS.map(antigen => {
              const isGroupStart = ANTIGEN_GROUPS.some(g => g.antigens[0] === antigen);
              return (
                <th
                  key={antigen}
                  className={`px-1 py-1 text-center text-xs font-medium ${
                    isGroupStart ? 'border-l border-zinc-300 dark:border-zinc-700' : ''
                  }`}
                >
                  {ANTIGEN_DISPLAY_NAMES[antigen]}
                </th>
              );
            })}
            {TEST_PHASES.map((phase, idx) => (
              <th
                key={phase.key}
                className={`px-2 py-1 text-center text-xs font-medium text-blue-700 dark:text-blue-300 ${
                  idx === 0 ? 'border-l-2 border-blue-300 dark:border-blue-700' : ''
                }`}
              >
                {phase.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {panel.cells.map(cell => {
            const cellReaction = reactions.find(r => r.cellNumber === cell.cellNumber);
            return (
              <tr
                key={cell.cellNumber}
                className="border-t border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                <td className="sticky left-0 z-10 bg-white px-2 py-1 text-center font-medium dark:bg-zinc-950">
                  {cell.cellNumber}
                </td>
                <td className="sticky left-8 z-10 bg-white px-2 py-1 text-xs dark:bg-zinc-950">
                  {cell.cellName}
                </td>
                {ALL_ANTIGENS.map(antigen => {
                  const val = cell.antigens[antigen];
                  const isGroupStart = ANTIGEN_GROUPS.some(g => g.antigens[0] === antigen);
                  return (
                    <td
                      key={antigen}
                      className={`px-1 py-1 text-center ${
                        isGroupStart ? 'border-l border-zinc-300 dark:border-zinc-700' : ''
                      }`}
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded text-xs font-bold ${
                          val === '+'
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                            : 'text-zinc-400 dark:text-zinc-600'
                        }`}
                      >
                        {val === '+' ? '+' : '0'}
                      </span>
                    </td>
                  );
                })}
                {TEST_PHASES.map((phase, idx) => (
                  <td
                    key={phase.key}
                    className={`px-1 py-1 text-center ${
                      idx === 0 ? 'border-l-2 border-blue-300 dark:border-blue-700' : ''
                    }`}
                  >
                    <ReactionInput
                      value={cellReaction?.reactions[phase.key]}
                      onChange={val => updateReaction(cell.cellNumber, phase.key, val)}
                      readOnly={readOnly}
                    />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
