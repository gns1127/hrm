import { AntigenName, AntibodyResult, CellReaction, ReagentPanel, TestPhase } from '@/app/types';
import { ALL_ANTIGENS } from './constants';

/**
 * 항체 동정 알고리즘
 *
 * 각 항원에 대해:
 * - 해당 항원이 '+'인 모든 셀에서 양성 반응 → rule-in
 * - 해당 항원이 '0'인 모든 셀에서 음성 반응 → rule-out 불가
 * - 두 조건 모두 만족 시 해당 항체 동정
 */
export function identifyAntibodies(
  panel: ReagentPanel,
  reactions: CellReaction[],
  phase: TestPhase
): AntibodyResult[] {
  return ALL_ANTIGENS.map(antigen => analyzeAntigen(panel, reactions, phase, antigen));
}

function analyzeAntigen(
  panel: ReagentPanel,
  reactions: CellReaction[],
  phase: TestPhase,
  antigen: AntigenName
): AntibodyResult {
  const cellsWithAntigen = panel.cells.filter(c => c.antigens[antigen] === '+');
  const cellsWithoutAntigen = panel.cells.filter(c => c.antigens[antigen] === '0');

  // 항원이 '+'인 셀 중 양성 반응 수
  const positiveReactionsWithAntigen = cellsWithAntigen.filter(cell => {
    const reaction = reactions.find(r => r.cellNumber === cell.cellNumber);
    const strength = reaction?.reactions[phase];
    return strength !== undefined && strength !== '0';
  }).length;

  // 항원이 '0'인 셀 중 음성 반응 수
  const negativeReactionsWithoutAntigen = cellsWithoutAntigen.filter(cell => {
    const reaction = reactions.find(r => r.cellNumber === cell.cellNumber);
    const strength = reaction?.reactions[phase];
    return strength === '0' || strength === undefined;
  }).length;

  // 동정 조건: 항원 있는 셀 모두 양성 + 항원 없는 셀 모두 음성
  const isIdentified =
    cellsWithAntigen.length > 0 &&
    positiveReactionsWithAntigen === cellsWithAntigen.length &&
    cellsWithoutAntigen.length > 0 &&
    negativeReactionsWithoutAntigen === cellsWithoutAntigen.length;

  return {
    antigen,
    isIdentified,
    positiveReactionsWithAntigen,
    totalCellsWithAntigen: cellsWithAntigen.length,
    negativeReactionsWithoutAntigen,
    totalCellsWithoutAntigen: cellsWithoutAntigen.length,
  };
}
