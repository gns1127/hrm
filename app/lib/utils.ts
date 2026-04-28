// UUID 생성
export function generateId(): string {
  return crypto.randomUUID();
}

// 날짜 포맷 (YYYY-MM-DD → YYYY년 MM월 DD일)
// 주의: new Date('YYYY-MM-DD')는 UTC 기준으로 파싱되어 타임존 문제가 생기므로
// 문자열을 직접 분해하여 로컬 날짜로 처리한다.
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${year}년 ${month}월 ${day}일`;
}

// 오늘 날짜 (YYYY-MM-DD, 로컬 시간 기준)
// toISOString()은 UTC 기준이므로 자정~오전 9시 사이에 어제 날짜가 반환될 수 있어
// 로컬 시간으로 직접 계산한다.
export function today(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
