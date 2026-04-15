import { AboSubgroup, AboSubgroupReactionInput } from '@/app/types';

// ABO 반응 입력 필드 키 목록 (AboSubgroup의 반응 관련 키와 동일)
export const ABO_REACTION_KEYS: (keyof AboSubgroupReactionInput)[] = [
  'antiA',
  'antiB',
  'antiAB',
  'antiH',
  'antiA1',
  'a1Cells',
  'a2Cells',
  'bCells',
  'salivaSubstance',
  'transferase',
];

// 공백 제거 + 소문자 정규화
function normalize(value: string | undefined | null): string {
  return (value ?? '').replace(/\s+/g, '').toLowerCase();
}

// 입력값 중 값이 채워진 필드만 필터 조건으로 사용하여 참조표와 엄격 일치 매칭
// 채워진 필드가 하나도 없으면 빈 배열 반환 (전체 노출 방지)
export function matchSubgroups(
  input: AboSubgroupReactionInput,
  references: AboSubgroup[],
): AboSubgroup[] {
  const filledKeys = ABO_REACTION_KEYS.filter(k => normalize(input[k]) !== '');
  if (filledKeys.length === 0) return [];

  const matched = references.filter(ref =>
    filledKeys.every(k => normalize(input[k]) === normalize(ref[k] as string)),
  );
  return matched.sort((a, b) => a.order - b.order);
}
