import { AntigenName, TestPhase } from '@/app/types';

// 항원 그룹 정의
export const ANTIGEN_GROUPS: { name: string; antigens: AntigenName[] }[] = [
  { name: 'Rh', antigens: ['D', 'C', 'E', 'c', 'e'] },
  { name: 'Kell', antigens: ['K', 'k'] },
  { name: 'Duffy', antigens: ['Fya', 'Fyb'] },
  { name: 'Kidd', antigens: ['Jka', 'Jkb'] },
  { name: 'MNS', antigens: ['M', 'N', 'S', 's'] },
  { name: 'Lutheran', antigens: ['Lua', 'Lub'] },
  { name: 'P', antigens: ['P1'] },
  { name: 'Lewis', antigens: ['Lea', 'Leb'] },
  { name: 'Xg', antigens: ['Xga'] },
];

// 전체 항원 목록 (순서 보장)
export const ALL_ANTIGENS: AntigenName[] = ANTIGEN_GROUPS.flatMap(g => g.antigens);

// 검사 단계 목록
export const TEST_PHASES: { key: TestPhase; label: string }[] = [
  { key: 'RT', label: 'RT' },
  { key: '37', label: '37°C' },
  { key: 'AHG', label: 'AHG' },
  { key: 'enzyme', label: 'Enzyme' },
];

// 반응 강도 순환 순서
export const REACTION_CYCLE: string[] = ['0', '1+', '2+', '3+', '4+', 'mf'];

// 항원 표시명 (UI용)
export const ANTIGEN_DISPLAY_NAMES: Record<AntigenName, string> = {
  D: 'D', C: 'C', E: 'E', c: 'c', e: 'e',
  K: 'K', k: 'k',
  Fya: 'Fy\u1d43', Fyb: 'Fy\u1d47',
  Jka: 'Jk\u1d43', Jkb: 'Jk\u1d47',
  M: 'M', N: 'N', S: 'S', s: 's',
  Lua: 'Lu\u1d43', Lub: 'Lu\u1d47',
  P1: 'P1',
  Lea: 'Le\u1d43', Leb: 'Le\u1d47',
  Xga: 'Xg\u1d43',
};
