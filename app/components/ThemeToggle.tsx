'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'hrm_theme';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 마운트 시 실제 DOM 상태를 읽어 초기값 결정 (layout.tsx의 init 스크립트 결과 반영)
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    setMounted(true);
  }, []);

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light');
  }

  // 하이드레이션 불일치 방지: 마운트 전에는 플레이스홀더만 렌더
  if (!mounted) {
    return <div className="h-9 w-full" aria-hidden="true" />;
  }

  return (
    <button
      onClick={toggle}
      title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      className="flex w-full items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
    >
      <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
      <span>{isDark ? '라이트 모드' : '다크 모드'}</span>
    </button>
  );
}
