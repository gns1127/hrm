import { ReagentPanel, PatientTest, AboSubgroup, AboSubgroupTest, AnyTest } from '@/app/types';

const PANELS_KEY = 'hrm_panels';
const TESTS_KEY = 'hrm_tests';
const ABO_SUBGROUPS_KEY = 'hrm_abo_subgroups';
const ABO_TESTS_KEY = 'hrm_abo_tests';

// 사진 기반 ABO 아형 기본 참조값
export const DEFAULT_ABO_SUBGROUPS: AboSubgroup[] = [
  { id: 'a1',     name: 'A1',     antiA: '4+',   antiB: '0',    antiAB: '4+',    antiH: '0',  antiA1: '4+', a1Cells: '0',    a2Cells: '0', bCells: '4+',  salivaSubstance: 'A,H', transferase: 'A',        order: 1  },
  { id: 'aint',   name: 'Aint',   antiA: '4+',   antiB: '0',    antiAB: '4+',    antiH: '3+', antiA1: '2+', a1Cells: '0',    a2Cells: '0', bCells: '4+',  salivaSubstance: 'A,H', transferase: 'A',        order: 2  },
  { id: 'a2',     name: 'A2',     antiA: '4+',   antiB: '0',    antiAB: '4+',    antiH: '4+', antiA1: '0',  a1Cells: '2+',   a2Cells: '0', bCells: '4+',  salivaSubstance: 'A,H', transferase: 'A (weak)', order: 3  },
  { id: 'a3',     name: 'A3',     antiA: '4+',   antiB: '0',    antiAB: '2+mf',  antiH: '3+', antiA1: '0',  a1Cells: '0',    a2Cells: '0', bCells: '4+',  salivaSubstance: 'A,H', transferase: 'A',        order: 4  },
  { id: 'abantu', name: 'Abantu', antiA: '2+mf', antiB: '0',    antiAB: '2+mf',  antiH: '4+', antiA1: '0',  a1Cells: '1+',   a2Cells: '0', bCells: '4+',  salivaSubstance: 'A,H', transferase: 'A (weak)', order: 5  },
  { id: 'am',     name: 'Am',     antiA: '0/±',  antiB: '0',    antiAB: '0/±',   antiH: '4+', antiA1: '0',  a1Cells: '2+/0', a2Cells: '0', bCells: '4+',  salivaSubstance: 'A,H', transferase: 'A',        order: 6  },
  { id: 'aend',   name: 'Aend',   antiA: '±/mf', antiB: '0',    antiAB: '±/mf',  antiH: '4+', antiA1: '0',  a1Cells: '0/+',  a2Cells: '0', bCells: '4+',  salivaSubstance: 'A,H', transferase: 'A (weak)', order: 7  },
  { id: 'ax',     name: 'Ax',     antiA: '0/±',  antiB: '0',    antiAB: '1+/2+', antiH: '4+', antiA1: '0',  a1Cells: '2+/0', a2Cells: '0', bCells: '4+',  salivaSubstance: 'H',   transferase: 'A (weak)', order: 8  },
  { id: 'ael',    name: 'Ael',    antiA: '0',    antiB: '0',    antiAB: '0',     antiH: '4+', antiA1: '0',  a1Cells: '4+',   a2Cells: '0', bCells: '4+',  salivaSubstance: 'H',   transferase: 'A',        order: 9  },
  { id: 'ay',     name: 'Ay',     antiA: '0',    antiB: '0',    antiAB: '0/1+',  antiH: '4+', antiA1: '0',  a1Cells: '+',    a2Cells: '0', bCells: '4+',  salivaSubstance: 'B,H', transferase: 'B',        order: 10 },
  { id: 'b',      name: 'B',      antiA: '0',    antiB: '4+',   antiAB: '4+',    antiH: '4+', antiA1: '0',  a1Cells: '4+',   a2Cells: '4+', bCells: '0',   salivaSubstance: 'B,H', transferase: 'B',        order: 11 },
  { id: 'bint',   name: 'Bint',   antiA: '0',    antiB: '3+',   antiAB: '4+',    antiH: '4+', antiA1: '0',  a1Cells: '4+',   a2Cells: '4+', bCells: '0',   salivaSubstance: 'B,H', transferase: 'B',        order: 12 },
  { id: 'b3',     name: 'B3',     antiA: '0',    antiB: '2+mf', antiAB: '2+mf',  antiH: '4+', antiA1: '0',  a1Cells: '4+',   a2Cells: '4+', bCells: '0/±', salivaSubstance: 'B,H', transferase: 'B (weak)', order: 13 },
  { id: 'bm',     name: 'Bm',     antiA: '0',    antiB: '0/±',  antiAB: '0/±',   antiH: '4+', antiA1: '0',  a1Cells: '4+',   a2Cells: '4+', bCells: '0/±', salivaSubstance: 'B,H', transferase: 'B',        order: 14 },
  { id: 'bel',    name: 'Bel',    antiA: '0',    antiB: '0',    antiAB: '0',     antiH: '3+', antiA1: '0',  a1Cells: '4+',   a2Cells: '4+', bCells: '0/±', salivaSubstance: 'B,H', transferase: 'B',        order: 15 },
];

// --- 패널 ---

export function getPanels(): ReagentPanel[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(PANELS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function getPanel(id: string): ReagentPanel | undefined {
  return getPanels().find(p => p.id === id);
}

export function savePanel(panel: ReagentPanel): void {
  const panels = getPanels();
  const idx = panels.findIndex(p => p.id === panel.id);
  if (idx >= 0) {
    panels[idx] = panel;
  } else {
    panels.push(panel);
  }
  localStorage.setItem(PANELS_KEY, JSON.stringify(panels));
}

export function deletePanel(id: string): void {
  const panels = getPanels().filter(p => p.id !== id);
  localStorage.setItem(PANELS_KEY, JSON.stringify(panels));
}

// --- 검사 ---

export function getTests(): PatientTest[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(TESTS_KEY);
  if (!raw) return [];
  const list: PatientTest[] = JSON.parse(raw);
  // 레거시 데이터 호환: testType 필드가 없으면 'reagent'로 주입
  return list.map(t => ({ ...t, testType: t.testType ?? 'reagent' }));
}

export function getTest(id: string): PatientTest | undefined {
  return getTests().find(t => t.id === id);
}

export function saveTest(test: PatientTest): void {
  const tests = getTests();
  const withType: PatientTest = { ...test, testType: 'reagent' };
  const idx = tests.findIndex(t => t.id === test.id);
  if (idx >= 0) {
    tests[idx] = withType;
  } else {
    tests.push(withType);
  }
  localStorage.setItem(TESTS_KEY, JSON.stringify(tests));
}

export function deleteTest(id: string): void {
  const tests = getTests().filter(t => t.id !== id);
  localStorage.setItem(TESTS_KEY, JSON.stringify(tests));
}

// --- ABO 아형 검사 (환자) ---

export function getAboTests(): AboSubgroupTest[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(ABO_TESTS_KEY);
  if (!raw) return [];
  const list: AboSubgroupTest[] = JSON.parse(raw);
  return list.map(t => ({ ...t, testType: 'abo-subgroup' }));
}

export function getAboTest(id: string): AboSubgroupTest | undefined {
  return getAboTests().find(t => t.id === id);
}

export function saveAboTest(test: AboSubgroupTest): void {
  const tests = getAboTests();
  const withType: AboSubgroupTest = { ...test, testType: 'abo-subgroup' };
  const idx = tests.findIndex(t => t.id === test.id);
  if (idx >= 0) {
    tests[idx] = withType;
  } else {
    tests.push(withType);
  }
  localStorage.setItem(ABO_TESTS_KEY, JSON.stringify(tests));
}

export function deleteAboTest(id: string): void {
  const tests = getAboTests().filter(t => t.id !== id);
  localStorage.setItem(ABO_TESTS_KEY, JSON.stringify(tests));
}

// 두 종류의 검사를 병합해 최신순으로 반환
export function getAllTests(): AnyTest[] {
  const merged: AnyTest[] = [...getTests(), ...getAboTests()];
  return merged.sort((a, b) => b.testDate.localeCompare(a.testDate));
}

// --- ABO 아형 참조표 ---

export function getAboSubgroups(): AboSubgroup[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(ABO_SUBGROUPS_KEY);
  if (!raw) {
    // 최초 진입 시 기본값 seed
    localStorage.setItem(ABO_SUBGROUPS_KEY, JSON.stringify(DEFAULT_ABO_SUBGROUPS));
    return [...DEFAULT_ABO_SUBGROUPS];
  }
  const list: AboSubgroup[] = JSON.parse(raw);
  return list.sort((a, b) => a.order - b.order);
}

export function saveAboSubgroup(subgroup: AboSubgroup): void {
  const list = getAboSubgroups();
  const idx = list.findIndex(s => s.id === subgroup.id);
  if (idx >= 0) {
    list[idx] = subgroup;
  } else {
    list.push(subgroup);
  }
  localStorage.setItem(ABO_SUBGROUPS_KEY, JSON.stringify(list));
}

export function deleteAboSubgroup(id: string): void {
  const list = getAboSubgroups().filter(s => s.id !== id);
  localStorage.setItem(ABO_SUBGROUPS_KEY, JSON.stringify(list));
}

export function resetAboSubgroups(): void {
  localStorage.setItem(ABO_SUBGROUPS_KEY, JSON.stringify(DEFAULT_ABO_SUBGROUPS));
}
