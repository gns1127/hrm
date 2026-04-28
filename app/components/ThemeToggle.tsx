'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'hrm_theme';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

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

  if (!mounted) {
    return <div className="h-[34px] w-[34px]" aria-hidden="true" />;
  }

  return (
    <button
      onClick={toggle}
      title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-line bg-card-bg text-ink-2 transition-colors hover:bg-background"
    >
      <span className="text-sm" aria-hidden="true">{isDark ? '☀' : '☾'}</span>
    </button>
  );
}
