import {
  AntigenName,
  AntibodyResult,
  AntibodyIdentificationResult,
  CellReaction,
  ReagentPanel,
  RuleOutResult,
  TestPhase,
} from '@/app/types';

/**
 * 소거법(Rule-out) 분석
 *
 * 각 항원에 대해:
 * - 해당 항원이 '+'인 셀에서 반응이 음성(0)이면 → 소거 (ruled-out)
 * - 소거되지 않은 항원 = 의심 항체
 *
 * @param panel 시약 패널 (항원 프로파일)
 * @param reactions 셀별 반응 결과
 * @param phase 분석 대상 검사 단계 ('LISS' 또는 'Enzyme')
 * @param allAntigens 분석할 전체 항원 목록
 */
export function ruleOutAnalysis(
  panel: ReagentPanel,
  reactions: CellReaction[],
  phase: TestPhase,
  allAntigens: AntigenName[]
): RuleOutResult[] {
  return allAntigens.map(antigen => {
    const ruledOutByCells: number[] = [];

    for (const cell of panel.cells) {
      // 이 셀이 해당 항원을 보유(+)하는지 확인
      if (cell.antigens[antigen] !== '+') continue;

      // 이 셀의 반응 결과 확인
      const cellReaction = reactions.find(r => r.cellNumber === cell.cellNumber);
      const strength = cellReaction?.reactions[phase];

      // 반응이 음성(0 또는 미입력)이면 → 이 항원은 소거됨
      if (strength === '0' || strength === undefined) {
        ruledOutByCells.push(cell.cellNumber);
      }
    }

    return {
      antigen,
      isRuledOut: ruledOutByCells.length > 0,
      ruledOutByCells,
    };
  });
}

/**
 * LISS + Enzyme 통합 소거법 분석
 *
 * 두 검사 단계 각각에 대해 소거법을 독립적으로 수행하여
 * 통합 결과를 반환한다.
 */
export function identifyAntibodiesRuleOut(
  panel: ReagentPanel,
  reactions: CellReaction[],
  allAntigens: AntigenName[]
): AntibodyIdentificationResult {
  return {
    liss: ruleOutAnalysis(panel, reactions, 'LISS', allAntigens),
    enzyme: ruleOutAnalysis(panel, reactions, 'Enzyme', allAntigens),
  };
}

// --- 레거시 호환 (기존 엄격 매칭 알고리즘) ---

/**
 * @deprecated 기존 엄격 매칭 알고리즘 — 레거시 데이터 표시용으로만 사용
 */
export function identifyAntibodies(
  panel: ReagentPanel,
  reactions: CellReaction[],
  phase: string,
  allAntigens: AntigenName[]
): AntibodyResult[] {
  return allAntigens.map(antigen => analyzeAntigenLegacy(panel, reactions, phase, antigen));
}

function analyzeAntigenLegacy(
  panel: ReagentPanel,
  reactions: CellReaction[],
  phase: string,
  antigen: AntigenName
): AntibodyResult {
  const cellsWithAntigen = panel.cells.filter(c => c.antigens[antigen] === '+');
  const cellsWithoutAntigen = panel.cells.filter(c => c.antigens[antigen] === '0');

  const positiveReactionsWithAntigen = cellsWithAntigen.filter(cell => {
    const reaction = reactions.find(r => r.cellNumber === cell.cellNumber);
    const strength = reaction?.reactions[phase];
    return strength !== undefined && strength !== '0';
  }).length;

  const negativeReactionsWithoutAntigen = cellsWithoutAntigen.filter(cell => {
    const reaction = reactions.find(r => r.cellNumber === cell.cellNumber);
    const strength = reaction?.reactions[phase];
    return strength === '0' || strength === undefined;
  }).length;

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
