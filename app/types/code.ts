// 공통코드 관리용 타입 정의

// 코드그룹 (대분류): 예) 항원, 검사 단계, 반응 강도
export interface CodeGroup {
  id: string;          // 그룹 식별자 (예: 'ANTIGEN_SYSTEM')
  name: string;        // 표시명 (예: '혈액형 시스템')
  description?: string;
  editable: boolean;   // false면 그룹 자체 삭제/이름변경 잠금 (seed 그룹 보호)
  external?: boolean;  // true면 이 그룹은 별도 화면에서 관리 (예: ABO 아형)
  externalHref?: string;
  order: number;
}

// 코드항목 (소분류): 그룹에 속하는 개별 코드값
export interface CodeItem {
  id: string;          // 내부 UUID
  groupId: string;     // CodeGroup.id (FK)
  code: string;        // 실제 코드값 (예: 'Fya')
  label: string;       // 표시명 (예: 'Fyᵃ')
  parentCode?: string; // 계층 코드용 상위 코드 (예: 항원 → 혈액형 시스템)
  sortOrder: number;
  active: boolean;     // 사용/중지 여부
  remark?: string;
}
