'use client';

import { usePathname } from 'next/navigation';
import ThemeToggle from './ThemeToggle';

const CRUMB_MAP: Record<string, string> = {
  '/': '홈',
  '/panel': '패널 관리',
  '/panel/new': '패널 관리 / 새 패널',
  '/test': '검사 이력',
  '/test/new': '새 검사',
  '/test/new/reagent': '새 검사 / 시약 검사',
  '/test/new/abo-subgroup': '새 검사 / ABO 아형',
  '/abo-subgroup': 'ABO 아형',
  '/code': '공통 코드',
};

function getCrumb(pathname: string): string {
  if (CRUMB_MAP[pathname]) return CRUMB_MAP[pathname];
  if (pathname.startsWith('/panel/')) return '패널 관리 / 상세';
  if (pathname.startsWith('/test/abo/')) return '검사 이력 / ABO 상세';
  if (pathname.startsWith('/test/')) return '검사 이력 / 검사 상세';
  return '';
}

export default function Topbar() {
  const pathname = usePathname();
  const crumb = getCrumb(pathname);

  return (
    <header className="topbar-blur sticky top-0 z-20 flex h-14 items-center gap-5 border-b border-line px-8">
      <nav className="flex items-center gap-2 text-[12.5px] text-ink-2">
        <span className="text-ink-3">HRM</span>
        {crumb && (
          <>
            <span className="opacity-35">/</span>
            <span className="font-semibold text-ink">{crumb}</span>
          </>
        )}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        {/* 상태 표시 */}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-green-300 bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-success dark:border-green-800 dark:bg-green-950">
          <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-success" />
          연결됨 · LIS-PROD
        </span>

        {/* 알림 버튼 */}
        <button
          className="relative flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-line bg-card-bg text-ink-2 hover:bg-background"
          title="알림"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <span className="absolute top-[7px] right-2 h-1.5 w-1.5 rounded-full bg-danger shadow-[0_0_0_2px_white] dark:shadow-[0_0_0_2px_var(--card-bg)]" />
        </button>

        {/* 테마 토글 */}
        <ThemeToggle />
      </div>
    </header>
  );
}
