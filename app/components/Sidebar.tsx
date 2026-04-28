'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { getPanels, getTests } from '@/app/lib/storage';

/* ── Lucide SVG 아이콘 경로 ── */
const ICONS: Record<string, string> = {
  home: '<path d="M3 12l9-9 9 9"/><path d="M5 10v10h14V10"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
  hash: '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9 1.65 1.65 0 0 0 4.27 7.18l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
};

type NavItem = { id: string; href: string; label: string; ico: string; count?: number };
type NavSection = { label: string; items: NavItem[] };

function SidebarIcon({ name }: { name: string }) {
  return (
    <svg
      className="h-4 w-4 flex-shrink-0 opacity-85"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: ICONS[name] || '' }}
    />
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panelCount, setPanelCount] = useState(0);
  const [testCount, setTestCount] = useState(0);

  // pathname이 변경될 때마다 카운터를 갱신 (패널/검사 추가 후 반영)
  useEffect(() => {
    setPanelCount(getPanels().length);
    setTestCount(getTests().length);
  }, [pathname]);

  const NAV_SECTIONS: NavSection[] = [
    {
      label: 'Workspace',
      items: [
        { id: 'home', href: '/', label: '홈', ico: 'home' },
        { id: 'new-test', href: '/test/new', label: '새 검사', ico: 'plus', count: 2 },
        { id: 'history', href: '/test', label: '검사 이력', ico: 'list', count: testCount },
      ],
    },
    {
      label: 'Reagents',
      items: [
        { id: 'panel', href: '/panel', label: '패널 관리', ico: 'grid', count: panelCount },
        { id: 'abo', href: '/abo-subgroup', label: 'ABO 아형', ico: 'droplet' },
      ],
    },
    {
      label: 'Administration',
      items: [
        { id: 'code', href: '/code', label: '공통 코드', ico: 'hash' },
      ],
    },
  ];

  const isActive = (item: NavItem) => {
    if (item.href === '/') return pathname === '/';
    return pathname.startsWith(item.href);
  };

  return (
    <>
      {/* 모바일 햄버거 */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-bg text-white shadow-lg lg:hidden"
        aria-label="메뉴 열기"
      >
        <span className="text-lg">{mobileOpen ? '✕' : '☰'}</span>
      </button>

      {/* 모바일 오버레이 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* 사이드바 */}
      <aside
        className={`fixed top-0 left-0 z-40 flex h-screen w-[260px] flex-col border-r border-white/6 text-[#e6eaef] transition-transform lg:sticky lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: 'linear-gradient(180deg, #0b1526 0%, #0f1d33 100%)' }}
      >
        {/* 로고 */}
        <div className="flex items-center gap-3 border-b border-white/6 px-[22px] py-5 pb-5">
          <div
            className="relative flex h-10 w-10 items-center justify-center rounded-[10px] text-[17px] font-bold text-white"
            style={{
              background: 'linear-gradient(135deg, #1e4ed8 0%, #3b6ef5 100%)',
              boxShadow: '0 0 0 1px rgba(255,255,255,0.08) inset, 0 4px 12px -4px rgba(30,78,216,0.6)',
            }}
          >
            H
            <div
              className="pointer-events-none absolute inset-0 rounded-[10px]"
              style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.2), transparent 40%)' }}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-bold leading-tight tracking-tight text-white">HRM</div>
            <div className="mt-0.5 text-[10.5px] font-medium uppercase tracking-[0.09em] text-[#8b93a4]">
              Immunohematology
            </div>
          </div>
        </div>

        {/* 검색 */}
        <div className="mx-3.5 mt-4 mb-2 flex items-center gap-2 rounded-lg border border-white/6 bg-white/4 px-3 py-2 text-[12.5px] text-[#8b93a4]">
          <svg className="flex-shrink-0 opacity-70" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <span>환자 · 패널 검색</span>
          <kbd className="ml-auto rounded bg-white/6 px-1.5 py-0.5 font-mono text-[10px] text-[#8b93a4]">⌘K</kbd>
        </div>

        {/* 네비게이션 */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-3">
          {NAV_SECTIONS.map(sec => (
            <div key={sec.label}>
              <div className="px-2.5 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b7689]">
                {sec.label}
              </div>
              {sec.items.map(item => {
                const active = isActive(item);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`relative flex w-full items-center gap-3 rounded-[7px] px-3 py-[9px] text-left text-[13.5px] font-medium transition-all duration-150 ${
                      active
                        ? 'bg-[rgba(59,110,245,0.14)] text-white shadow-[inset_2px_0_0_#3b6ef5]'
                        : 'text-[#c3cad6] hover:bg-white/4 hover:text-white'
                    }`}
                  >
                    <SidebarIcon name={item.ico} />
                    <span>{item.label}</span>
                    {item.count !== undefined && (
                      <span
                        className={`ml-auto rounded px-1.5 py-px font-mono text-[10.5px] ${
                          active
                            ? 'bg-[rgba(59,110,245,0.22)] text-[#c5d5ff]'
                            : 'bg-white/5 text-[#6b7689]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* 하단 유저 카드 */}
        <div className="border-t border-white/6 p-3.5">
          <div className="flex items-center gap-2.5 rounded-lg border border-white/5 bg-white/3 px-2.5 py-2">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
              style={{
                background: 'linear-gradient(135deg, #3b6ef5, #8b5cf6)',
                boxShadow: '0 0 0 1px rgba(255,255,255,0.08)',
              }}
            >
              PS
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-semibold text-white">사용자</div>
              <div className="text-[10.5px] text-[#8b93a4]">Lab Technologist</div>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b93a4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>
      </aside>
    </>
  );
}
