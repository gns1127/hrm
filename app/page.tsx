'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPanels, getTests } from '@/app/lib/storage';

export default function Home() {
  const [panelCount, setPanelCount] = useState(0);
  const [testCount, setTestCount] = useState(0);

  useEffect(() => {
    setPanelCount(getPanels().length);
    setTestCount(getTests().length);
  }, []);

  const today = new Date();
  const dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
  const monthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

  return (
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          Clinical Console
        </div>
        <h1 className="mb-2.5 font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
          항체 동정 시스템
        </h1>
        <p className="max-w-[640px] text-[14.5px] leading-relaxed text-ink-2">
          환자 혈청과 시약 세포 패널 반응을 분석하여 불규칙 항체를 동정합니다.
          오늘 기준 <strong className="font-serif">{dateStr}</strong>, 운영 패널 <strong>{monthStr}</strong>.
        </p>
      </div>

      {/* 통계 보드 */}
      <div
        className="mb-7 grid overflow-hidden rounded-[14px] border border-line bg-card-bg"
        style={{
          gridTemplateColumns: '1.3fr 1fr 1fr 1fr',
          boxShadow: 'var(--shadow-1)',
        }}
      >
        <StatCell label="등록된 패널" value={String(panelCount).padStart(2, '0')} meta="관리 중" />
        <StatCell label="누적 검사" value={String(testCount).padStart(2, '0')} meta="전체 기간" />
        <StatCell label="이번 달" value="—" meta={monthStr} />
        <StatCell label="대기 중 샘플" value="—" meta="현재 없음" last />
      </div>

      {/* 구분선 */}
      <div className="mb-7 h-px" style={{ background: 'linear-gradient(to right, var(--line-strong) 0%, transparent 60%)' }} />

      {/* Quick actions */}
      <div className="mb-4 flex items-baseline gap-3.5">
        <h2 className="font-serif text-[22px] font-medium tracking-tight">Quick actions</h2>
        <span className="h-px flex-1 bg-line" />
        <span className="font-mono text-[11px] tracking-[0.06em] text-ink-3">03 actions</span>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/test/new"
          className="inline-flex items-center gap-2 rounded-lg px-[22px] py-3 text-[14px] font-medium text-white transition-colors"
          style={{
            background: 'var(--accent)',
            boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(30,78,216,0.4)',
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          새 검사 시작
        </Link>
        <Link
          href="/panel"
          className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-card-bg px-[22px] py-3 text-[14px] font-medium text-ink transition-colors hover:bg-background"
        >
          패널 관리
        </Link>
        <Link
          href="/test"
          className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-card-bg px-[22px] py-3 text-[14px] font-medium text-ink transition-colors hover:bg-background"
        >
          검사 이력
        </Link>
      </div>
    </div>
  );
}

function StatCell({ label, value, meta, last }: { label: string; value: string; meta: string; last?: boolean }) {
  return (
    <div className={`flex flex-col gap-1.5 px-6 py-[22px] ${!last ? 'border-r border-line' : ''}`}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">{label}</div>
      <div className="tnum font-serif text-[36px] font-medium leading-none tracking-tight text-ink">{value}</div>
      <div className="text-[11.5px] text-ink-2">{meta}</div>
    </div>
  );
}
