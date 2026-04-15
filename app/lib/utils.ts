// UUID 생성
export function generateId(): string {
  return crypto.randomUUID();
}

// 날짜 포맷 (YYYY-MM-DD → YYYY년 MM월 DD일)
export function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

// 오늘 날짜 (ISO)
export function today(): string {
  return new Date().toISOString().split('T')[0];
}
