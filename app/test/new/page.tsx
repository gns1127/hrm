'use client';

import Link from 'next/link';

export default function NewTestLandingPage() {
  return (
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          New Assay
        </div>
        <h1 className="mb-2.5 font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
          검사 시작
        </h1>
        <p className="max-w-[640px] text-[14.5px] leading-relaxed text-ink-2">
          진행할 검사 유형을 선택하세요. 모든 반응 데이터는 자동으로 참조 알고리즘에 적용됩니다.
        </p>
      </div>

      {/* 랜딩 카드 2열 */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* 시약 검사 카드 */}
        <Link
          href="/test/new/reagent"
          className="group block overflow-hidden rounded-[14px] border border-line bg-card-bg transition-all duration-[250ms] hover:-translate-y-[3px] hover:border-line-strong"
          style={{ boxShadow: 'var(--shadow-1)' }}
          onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--shadow-3)')}
          onMouseLeave={e => (e.currentTarget.style.boxShadow = 'var(--shadow-1)')}
        >
          {/* 카드 헤더 */}
          <div
            className="relative flex items-start gap-[18px] border-b border-line px-[26px] py-[22px] pb-5"
            style={{
              background: 'radial-gradient(ellipse 200% 80% at 0% 0%, rgba(30,78,216,0.06), transparent 60%), linear-gradient(to bottom, #fafbfd, var(--card-bg))',
            }}
          >
            <div className="font-serif text-[42px] font-medium leading-none tracking-tighter text-accent opacity-90">
              01
            </div>
            <div className="min-w-0 flex-1 pt-1">
              <div className="mb-1.5 flex items-center gap-2.5">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-3">Reagent · REA-01</span>
                <span className="inline-flex items-center gap-[5px] text-[10.5px] font-semibold uppercase tracking-[0.04em] text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  Ready
                </span>
              </div>
              <h2 className="mb-1 font-serif text-[26px] font-medium leading-[1.15] tracking-tight text-ink">
                시약 검사
              </h2>
              <div className="text-[12.5px] leading-relaxed text-ink-2">
                시약 세포 패널에 대한 환자 혈청 반응을 측정하여 불규칙 항체를 동정합니다.
              </div>
            </div>
          </div>

          {/* 카드 바디 */}
          <div className="px-[26px] py-5 pb-[22px]">
            {/* 스펙 그리드 */}
            <div className="mb-4 grid grid-cols-2 overflow-hidden rounded-[10px] border border-line">
              <SpecCell label="검사 대상" value="시약 패널" />
              <SpecCell label="셀 구성" value="11 Cells" right />
              <SpecCell label="분석 기준" value="AHG 단계" bottom />
              <SpecCell label="판정 방식" value="자동 Rule-out" right bottom />
            </div>

            {/* 하단: 페이즈 뱃지 + 화살표 */}
            <div className="flex items-center justify-between border-t border-dashed border-line pt-3.5">
              <div className="flex gap-1.5">
                <PhaseBadge label="RT" />
                <PhaseBadge label="37°C" />
                <PhaseBadge label="LISS" variant="accent" />
                <PhaseBadge label="Enzyme" variant="amber" />
              </div>
              <div className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-ink text-white transition-transform duration-200 group-hover:translate-x-[3px]">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </div>
            </div>
          </div>
        </Link>

        {/* ABO 아형 검사 카드 */}
        <Link
          href="/test/new/abo-subgroup"
          className="group block overflow-hidden rounded-[14px] border border-line bg-card-bg transition-all duration-[250ms] hover:-translate-y-[3px] hover:border-line-strong"
          style={{ boxShadow: 'var(--shadow-1)' }}
          onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--shadow-3)')}
          onMouseLeave={e => (e.currentTarget.style.boxShadow = 'var(--shadow-1)')}
        >
          <div
            className="relative flex items-start gap-[18px] border-b border-line px-[26px] py-[22px] pb-5"
            style={{
              background: 'radial-gradient(ellipse 200% 80% at 0% 0%, rgba(107,33,168,0.06), transparent 60%), linear-gradient(to bottom, #fbf9fd, var(--card-bg))',
            }}
          >
            <div className="font-serif text-[42px] font-medium leading-none tracking-tighter text-v2-purple opacity-90">
              02
            </div>
            <div className="min-w-0 flex-1 pt-1">
              <div className="mb-1.5 flex items-center gap-2.5">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-3">Subgroup · ABO-02</span>
                <span className="inline-flex items-center gap-[5px] text-[10.5px] font-semibold uppercase tracking-[0.04em] text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  Ready
                </span>
              </div>
              <h2 className="mb-1 font-serif text-[26px] font-medium leading-[1.15] tracking-tight text-ink">
                ABO 아형 검사
              </h2>
              <div className="text-[12.5px] leading-relaxed text-ink-2">
                혈구형·혈청형·타액·전이효소 결과를 15개 아형 참조표와 실시간 매칭하여 판정합니다.
              </div>
            </div>
          </div>

          <div className="px-[26px] py-5 pb-[22px]">
            <div className="mb-4 grid grid-cols-2 overflow-hidden rounded-[10px] border border-line">
              <SpecCell label="검사 대상" value="환자 혈액" />
              <SpecCell label="참조 아형" value="15 Subgroups" right />
              <SpecCell label="입력 필드" value="10 Fields" bottom />
              <SpecCell label="판정 방식" value="참조표 매칭" right bottom />
            </div>

            <div className="flex items-center justify-between border-t border-dashed border-line pt-3.5">
              <div className="flex gap-1.5">
                <PhaseBadge label="혈구형" />
                <PhaseBadge label="혈청형" />
                <PhaseBadge label="타액" />
                <PhaseBadge label="전이효소" />
              </div>
              <div className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-white transition-transform duration-200 group-hover:translate-x-[3px]" style={{ background: 'var(--purple)' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

function SpecCell({ label, value, right, bottom }: { label: string; value: string; right?: boolean; bottom?: boolean }) {
  return (
    <div className={`px-3.5 py-3 ${!right ? 'border-r border-line' : ''} ${!bottom ? 'border-b border-line' : ''}`}>
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-3">{label}</div>
      <div className="tnum text-[13.5px] font-semibold text-ink">{value}</div>
    </div>
  );
}

function PhaseBadge({ label, variant }: { label: string; variant?: 'accent' | 'amber' }) {
  let cls = 'border border-line bg-background text-ink-2';
  if (variant === 'accent') cls = 'border-blue-300 bg-accent-tint text-accent-ink dark:border-blue-800';
  if (variant === 'amber') cls = 'border-amber-300 bg-amber-tint text-v2-amber dark:border-amber-800';
  return (
    <span className={`rounded px-[7px] py-[3px] font-mono text-[10px] font-semibold tracking-[0.04em] ${cls}`}>
      {label}
    </span>
  );
}
