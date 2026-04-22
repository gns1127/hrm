// 항원 이름 — 코드 관리에서 동적으로 추가/삭제 가능하도록 string 타입 사용
export type AntigenName = string;

// 항원 존재 여부
export type AntigenValue = '+' | '0';

// 항원 프로파일
export type AntigenProfile = Record<AntigenName, AntigenValue>;

// 반응 강도
export type ReactionStrength = '0' | '1+' | '2+' | '3+' | '4+' | 'mf';

// 검사 단계 — LISS(1차) + Enzyme(2차)
export type TestPhase = 'LISS' | 'Enzyme';

// 레거시 검사 단계 (기존 데이터 호환용)
export type LegacyTestPhase = 'RT' | '37' | 'AHG' | 'enzyme';

// 패널 셀 (시약 적혈구 1개)
export interface PanelCell {
  cellNumber: number;        // 1-11
  cellName: string;          // "R1R1", "rr" 등
  lotNumber: string;         // 셀별 로트번호
  antigens: AntigenProfile;
}

// 시약 패널 (월별)
export interface ReagentPanel {
  id: string;
  name: string;              // "2026년 4월"
  setId: string;             // Set ID (예: "45161.27.x")
  expiryDate: string;        // 유효기간 (ISO date)
  createdAt: string;
  cells: PanelCell[];        // 11개
}

// 셀별 반응 결과
export interface CellReaction {
  cellNumber: number;
  reactions: Partial<Record<string, ReactionStrength>>; // LISS/Enzyme 또는 레거시 키
}

// 환자 정보
export interface PatientInfo {
  name: string;
  dateOfBirth: string;       // ISO date
}

// 소거법 결과 (항원별)
export interface RuleOutResult {
  antigen: AntigenName;
  isRuledOut: boolean;         // true=소거됨(의심 해제), false=소거 안 됨(의심 유지)
  ruledOutByCells: number[];   // 소거 근거가 된 셀 번호 목록
}

// LISS + Enzyme 통합 소거법 결과
export interface AntibodyIdentificationResult {
  liss: RuleOutResult[];
  enzyme: RuleOutResult[];
}

// 환자 검사 (시약검사 / 항체동정)
export interface PatientTest {
  id: string;
  testType: 'reagent';
  patient: PatientInfo;
  panelId: string;
  cellReactions: CellReaction[];
  identifiedAntibodies?: AntigenName[];          // 레거시 호환용
  ruleOutResults?: AntibodyIdentificationResult;  // 소거법 결과 (신규)
  testDate: string;
  notes: string;
}

// ABO 아형검사 - 사용자가 입력하는 반응값 (참조표 컬럼과 동일 구조, 전부 optional)
export interface AboSubgroupReactionInput {
  antiA?: string;
  antiB?: string;
  antiAB?: string;
  antiH?: string;
  antiA1?: string;
  a1Cells?: string;
  a2Cells?: string;
  bCells?: string;
  salivaSubstance?: string;
  transferase?: string;
}

// ABO 아형검사 (환자)
export interface AboSubgroupTest {
  id: string;
  testType: 'abo-subgroup';
  patient: PatientInfo;
  reactions: AboSubgroupReactionInput;
  candidateSubgroupIds: string[];    // 저장 시점 매칭 후보 스냅샷
  selectedSubgroupId: string | null; // 사용자가 확정한 최종 아형
  testDate: string;
  notes: string;
}

// 이력 통합 표시용 유니언
export type AnyTest = PatientTest | AboSubgroupTest;

// ABO 아형 (참조표)
export interface AboSubgroup {
  id: string;
  name: string;              // "A1", "A2", "Bm" 등
  // 혈구형 검사 (Forward typing)
  antiA: string;
  antiB: string;
  antiAB: string;
  antiH: string;
  antiA1: string;
  // 혈청형 검사 (Reverse typing)
  a1Cells: string;
  a2Cells: string;
  bCells: string;
  // 타액분비형 물질
  salivaSubstance: string;   // "A,H", "B,H", "H" 등
  // 전이효소
  transferase: string;       // "A", "B", "A (weak)" 등
  order: number;             // 정렬용
}

// 레거시 항체 동정 결과 (기존 데이터 호환용)
export interface AntibodyResult {
  antigen: AntigenName;
  isIdentified: boolean;
  positiveReactionsWithAntigen: number;
  totalCellsWithAntigen: number;
  negativeReactionsWithoutAntigen: number;
  totalCellsWithoutAntigen: number;
}
