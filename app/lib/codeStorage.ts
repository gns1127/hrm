import { CodeGroup, CodeItem } from '@/app/types/code';
import { ANTIGEN_GROUPS, ANTIGEN_DISPLAY_NAMES, TEST_PHASES, REACTION_CYCLE } from '@/app/lib/constants';

const GROUPS_KEY = 'hrm_code_groups';
const ITEMS_KEY = 'hrm_code_items';

// --- Seed 데이터 ---

// 기본 코드그룹 정의 (6개)
const DEFAULT_GROUPS: CodeGroup[] = [
  { id: 'ANTIGEN_SYSTEM',    name: '혈액형 시스템',    description: '적혈구 항원 그룹 분류',          editable: false, order: 1 },
  { id: 'ANTIGEN',           name: '항원',             description: '혈액형 검사에 사용되는 항원',    editable: false, order: 2 },
  { id: 'TEST_PHASE',        name: '검사 단계',        description: '항체 동정 검사의 반응 단계',     editable: false, order: 3 },
  { id: 'REACTION_STRENGTH', name: '반응 강도',        description: '응집 반응 강도 표기',            editable: false, order: 4 },
  { id: 'ANTIGEN_VALUE',     name: '항원 프로파일 표기', description: '패널 셀의 항원 보유 여부 표기', editable: false, order: 5 },
  {
    id: 'ABO_SUBGROUP',
    name: 'ABO 아형',
    description: 'ABO 아형별 혈청학적 반응 양상 (다속성 참조표)',
    editable: false,
    external: true,
    externalHref: '/abo-subgroup',
    order: 6,
  },
  {
    id: 'SALIVA_SUBSTANCE',
    name: '타액 분비물질',
    description: 'ABO 아형 타액 물질 표기',
    editable: true,
    order: 7,
  },
  {
    id: 'TRANSFERASE',
    name: '전이효소',
    description: 'ABO 아형 전이효소 표기',
    editable: true,
    order: 8,
  },
];

// 타액 분비물질 기본값
const DEFAULT_SALIVA_SUBSTANCES: { code: string; label: string }[] = [
  { code: '(없음)', label: '(없음)' },
  { code: 'H', label: 'H' },
  { code: 'A,H', label: 'A,H' },
  { code: 'B,H', label: 'B,H' },
  { code: 'A,B,H', label: 'A,B,H' },
];

// 반응 강도 복합 표기 (REACTION_CYCLE 이외에 ABO 아형 참조표에서 쓰이는 값)
// REACTION_CYCLE은 클릭 순환 입력 전용으로 단순 값만 유지하고,
// 콤보(CodeSelect)용 코드그룹은 여기 복합 표기까지 포함한다.
const REACTION_STRENGTH_EXTRAS: string[] = [
  '±',
  '+',
  '0/±',
  '0/+',
  '0/1+',
  '1+/2+',
  '2+/0',
  '±/mf',
  '2+mf',
];

// 전이효소 기본값
const DEFAULT_TRANSFERASES: { code: string; label: string }[] = [
  { code: '(없음)', label: '(없음)' },
  { code: 'A', label: 'A' },
  { code: 'B', label: 'B' },
  { code: 'A,B', label: 'A,B' },
  { code: 'A (weak)', label: 'A (weak)' },
  { code: 'B (weak)', label: 'B (weak)' },
];

// constants.ts의 현재 값을 seed 데이터로 복사
function buildDefaultItems(): CodeItem[] {
  const items: CodeItem[] = [];

  // 1. 혈액형 시스템 (9개)
  ANTIGEN_GROUPS.forEach((g, idx) => {
    items.push({
      id: `sys_${g.name}`,
      groupId: 'ANTIGEN_SYSTEM',
      code: g.name,
      label: g.name,
      sortOrder: idx + 1,
      active: true,
    });
  });

  // 2. 항원 (21개) — parentCode로 혈액형 시스템 참조
  let antigenOrder = 0;
  ANTIGEN_GROUPS.forEach(g => {
    g.antigens.forEach(ag => {
      antigenOrder += 1;
      items.push({
        id: `ag_${ag}`,
        groupId: 'ANTIGEN',
        code: ag,
        label: ANTIGEN_DISPLAY_NAMES[ag] ?? ag,
        parentCode: g.name,
        sortOrder: antigenOrder,
        active: true,
      });
    });
  });

  // 3. 검사 단계 (4개)
  TEST_PHASES.forEach((p, idx) => {
    items.push({
      id: `ph_${p.key}`,
      groupId: 'TEST_PHASE',
      code: p.key,
      label: p.label,
      sortOrder: idx + 1,
      active: true,
    });
  });

  // 4. 반응 강도 (REACTION_CYCLE + 복합 표기)
  const reactionStrengthCodes = [...REACTION_CYCLE, ...REACTION_STRENGTH_EXTRAS];
  reactionStrengthCodes.forEach((r, idx) => {
    items.push({
      id: `rs_${idx}`,
      groupId: 'REACTION_STRENGTH',
      code: r,
      label: r,
      sortOrder: idx + 1,
      active: true,
    });
  });

  // 5. 항원 프로파일 표기 (2개)
  [
    { code: '+', label: '양성' },
    { code: '0', label: '음성' },
  ].forEach((v, idx) => {
    items.push({
      id: `av_${idx}`,
      groupId: 'ANTIGEN_VALUE',
      code: v.code,
      label: v.label,
      sortOrder: idx + 1,
      active: true,
    });
  });

  // 6. 타액 분비물질
  DEFAULT_SALIVA_SUBSTANCES.forEach((v, idx) => {
    items.push({
      id: `ss_${idx}`,
      groupId: 'SALIVA_SUBSTANCE',
      code: v.code,
      label: v.label,
      sortOrder: idx + 1,
      active: true,
    });
  });

  // 7. 전이효소
  DEFAULT_TRANSFERASES.forEach((v, idx) => {
    items.push({
      id: `tf_${idx}`,
      groupId: 'TRANSFERASE',
      code: v.code,
      label: v.label,
      sortOrder: idx + 1,
      active: true,
    });
  });

  return items;
}

// 기존 localStorage 데이터에 누락된 그룹/아이템 보강
// (이전 버전 사용자의 데이터 보존을 위한 마이그레이션)
function migrateMissingGroups(): void {
  if (typeof window === 'undefined') return;

  const rawGroups = localStorage.getItem(GROUPS_KEY);
  if (rawGroups) {
    const existing: CodeGroup[] = JSON.parse(rawGroups);
    const existingIds = new Set(existing.map(g => g.id));
    const missing = DEFAULT_GROUPS.filter(g => !existingIds.has(g.id));
    if (missing.length > 0) {
      localStorage.setItem(GROUPS_KEY, JSON.stringify([...existing, ...missing]));
    }
  }

  const rawItems = localStorage.getItem(ITEMS_KEY);
  if (rawItems) {
    const existing: CodeItem[] = JSON.parse(rawItems);
    const existingGroupIds = new Set(existing.map(i => i.groupId));
    const seed = buildDefaultItems();
    // 기존 아이템에 없는 그룹의 seed 추가
    const newGroupItems = seed.filter(i => !existingGroupIds.has(i.groupId));
    // 기존 그룹 내부에 누락된 코드(예: REACTION_STRENGTH 복합 표기) 보강
    const existingKeys = new Set(existing.map(i => `${i.groupId}::${i.code}`));
    const newCodeItems = seed.filter(
      i => existingGroupIds.has(i.groupId) && !existingKeys.has(`${i.groupId}::${i.code}`),
    );
    const toAdd = [...newGroupItems, ...newCodeItems];
    if (toAdd.length > 0) {
      localStorage.setItem(ITEMS_KEY, JSON.stringify([...existing, ...toAdd]));
    }

    // 레거시 TEST_PHASE(RT, 37, AHG, enzyme) → active:false 처리
    const afterRaw = localStorage.getItem(ITEMS_KEY);
    if (afterRaw) {
      const afterItems: CodeItem[] = JSON.parse(afterRaw);
      const legacyPhases = ['RT', '37', 'AHG', 'enzyme'];
      let changed = false;
      afterItems.forEach(item => {
        if (item.groupId === 'TEST_PHASE' && legacyPhases.includes(item.code) && item.active) {
          item.active = false;
          changed = true;
        }
      });
      if (changed) {
        localStorage.setItem(ITEMS_KEY, JSON.stringify(afterItems));
      }
    }
  }
}

// --- CRUD ---

export function getCodeGroups(): CodeGroup[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(GROUPS_KEY);
  if (!raw) {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(DEFAULT_GROUPS));
    return [...DEFAULT_GROUPS];
  }
  migrateMissingGroups();
  const after = localStorage.getItem(GROUPS_KEY);
  const list: CodeGroup[] = after ? JSON.parse(after) : [];
  return list.sort((a, b) => a.order - b.order);
}

export function getCodeItems(groupId?: string): CodeItem[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(ITEMS_KEY);
  if (!raw) {
    const seed = buildDefaultItems();
    localStorage.setItem(ITEMS_KEY, JSON.stringify(seed));
    const sorted = [...seed].sort((a, b) => a.sortOrder - b.sortOrder);
    return groupId ? sorted.filter(i => i.groupId === groupId) : sorted;
  }
  migrateMissingGroups();
  const after = localStorage.getItem(ITEMS_KEY);
  const list: CodeItem[] = after ? JSON.parse(after) : [];
  const filtered = groupId ? list.filter(i => i.groupId === groupId) : list;
  return filtered.sort((a, b) => a.sortOrder - b.sortOrder);
}

export function saveCodeItem(item: CodeItem): void {
  const raw = localStorage.getItem(ITEMS_KEY);
  const list: CodeItem[] = raw ? JSON.parse(raw) : [];
  const idx = list.findIndex(i => i.id === item.id);
  if (idx >= 0) {
    list[idx] = item;
  } else {
    list.push(item);
  }
  localStorage.setItem(ITEMS_KEY, JSON.stringify(list));
}

export function deleteCodeItem(id: string): void {
  const raw = localStorage.getItem(ITEMS_KEY);
  const list: CodeItem[] = raw ? JSON.parse(raw) : [];
  localStorage.setItem(ITEMS_KEY, JSON.stringify(list.filter(i => i.id !== id)));
}

export function resetCodes(): void {
  localStorage.setItem(GROUPS_KEY, JSON.stringify(DEFAULT_GROUPS));
  localStorage.setItem(ITEMS_KEY, JSON.stringify(buildDefaultItems()));
}

// 신규 코드항목 생성용 UUID 생성기
export function newCodeItemId(): string {
  return `ci_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// --- 동적 항원 조회 (패널/검사 연동용) ---

/**
 * codeStorage의 ANTIGEN_SYSTEM + ANTIGEN 데이터를 기반으로
 * PanelEditor/TestGrid에서 사용하는 항원 그룹 구조를 동적으로 생성
 */
export function getDynamicAntigenGroups(): { name: string; antigens: string[] }[] {
  const systems = getCodeItems('ANTIGEN_SYSTEM').filter(i => i.active);
  const antigens = getCodeItems('ANTIGEN').filter(i => i.active);

  return systems.map(sys => ({
    name: sys.code,
    antigens: antigens
      .filter(ag => ag.parentCode === sys.code)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(ag => ag.code),
  })).filter(g => g.antigens.length > 0);
}

/**
 * 전체 항원 코드 목록 (순서 보장)
 */
export function getDynamicAllAntigens(): string[] {
  return getDynamicAntigenGroups().flatMap(g => g.antigens);
}

/**
 * 항원 코드 → 표시명 매핑 (label 사용)
 */
export function getDynamicAntigenDisplayNames(): Record<string, string> {
  const antigens = getCodeItems('ANTIGEN').filter(i => i.active);
  const map: Record<string, string> = {};
  antigens.forEach(ag => {
    map[ag.code] = ag.label;
  });
  return map;
}
