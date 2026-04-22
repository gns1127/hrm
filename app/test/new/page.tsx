'use client';

import Link from 'next/link';

type Theme = {
  strip: string;
  statusBg: string;
  statusBorder: string;
  statusText: string;
  statusDot: string;
  iconBox: string;
  iconText: string;
  statNumber: string;
};

const blueTheme: Theme = {
  strip: 'bg-gradient-to-r from-blue-500 via-blue-400 to-blue-500',
  statusBg: 'bg-blue-50 dark:bg-blue-950/50',
  statusBorder: 'border-blue-200 dark:border-blue-900/60',
  statusText: 'text-blue-700 dark:text-blue-300',
  statusDot: 'bg-blue-500 dark:bg-blue-400',
  iconBox: 'bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900/60',
  iconText: 'text-blue-600 dark:text-blue-300',
  statNumber: 'text-blue-600 dark:text-blue-400',
};

const purpleTheme: Theme = {
  strip: 'bg-gradient-to-r from-purple-500 via-purple-400 to-purple-500',
  statusBg: 'bg-purple-50 dark:bg-purple-950/50',
  statusBorder: 'border-purple-200 dark:border-purple-900/60',
  statusText: 'text-purple-700 dark:text-purple-300',
  statusDot: 'bg-purple-500 dark:bg-purple-400',
  iconBox: 'bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900/60',
  iconText: 'text-purple-600 dark:text-purple-300',
  statNumber: 'text-purple-600 dark:text-purple-400',
};

type Field = { label: string; value: string; icon: React.ReactNode };

type TestCardProps = {
  href: string;
  code: string;
  title: string;
  subtitle: string;
  meta: string;
  icon: React.ReactNode;
  fields: Field[];
  tip: string;
  bigLabel: string;
  bigValue: string;
  subLabel: string;
  subValue: string;
  theme: Theme;
};

function TestCard({
  href,
  code,
  title,
  subtitle,
  meta,
  icon,
  fields,
  tip,
  bigLabel,
  bigValue,
  subLabel,
  subValue,
  theme,
}: TestCardProps) {
  return (
    <Link
      href={href}
      className="group relative block overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-stone-800 dark:bg-stone-900"
    >
      {/* 1. 상단 그라데이션 스트립 */}
      <div className={`h-1 ${theme.strip}`} />

      <div className="p-6">
        {/* 2. 상태 pill + 코드 */}
        <div className="mb-5 flex items-start justify-between">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${theme.statusBg} ${theme.statusBorder} ${theme.statusText}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${theme.statusDot}`} />
            사용 가능
          </span>
          <span className="font-mono text-[10px] tracking-wider text-stone-400 dark:text-stone-500">
            {code}
          </span>
        </div>

        {/* 3. 아이콘 + 타이틀 + 메타 */}
        <div className="mb-5 flex items-center gap-4">
          <div
            className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl ${theme.iconBox}`}
          >
            <div className={theme.iconText}>{icon}</div>
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold tracking-tight text-stone-800 dark:text-stone-100">
              {title}
              <span className="ml-2 text-xs font-medium text-stone-500 dark:text-stone-400">
                {subtitle}
              </span>
            </h2>
            <p className="mt-1 font-mono text-[11px] tracking-wide text-stone-400 dark:text-stone-500">
              {meta}
            </p>
          </div>
        </div>

        {/* 4. 2×2 인포 그리드 */}
        <div className="mb-4 grid grid-cols-2 gap-x-5 gap-y-3.5 rounded-xl border border-stone-200 bg-white/60 p-4 dark:border-stone-800 dark:bg-stone-950/40">
          {fields.map(f => (
            <div key={f.label}>
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-stone-400 dark:text-stone-500">
                <span className="flex h-3 w-3 items-center justify-center">{f.icon}</span>
                <span>{f.label}</span>
              </div>
              <div className="text-sm font-semibold text-stone-700 dark:text-stone-200">
                {f.value}
              </div>
            </div>
          ))}
        </div>

        {/* 5. TIP 박스 */}
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-200/60 bg-amber-50/70 px-3.5 py-2.5 dark:border-amber-900/40 dark:bg-amber-950/20">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-600 dark:text-amber-500"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <div className="text-xs leading-relaxed">
            <span className="font-bold tracking-wider text-amber-700 dark:text-amber-400">
              TIP
            </span>
            <span className="ml-1.5 text-stone-600 dark:text-stone-400">{tip}</span>
          </div>
        </div>

        {/* 6. 스탯 풋터 */}
        <div className="flex items-end justify-between">
          <div className="text-xs text-stone-500 dark:text-stone-400">
            {bigLabel}
            <span className={`ml-2 font-mono text-2xl font-extrabold ${theme.statNumber}`}>
              {bigValue}
            </span>
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400">
            {subLabel}{' '}
            <span className="font-bold text-stone-700 dark:text-stone-200">{subValue}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// 큰 카테고리 아이콘
const ReagentIcon = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-7 w-7"
  >
    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
  </svg>
);

const AboIcon = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-7 w-7"
  >
    <circle cx="12" cy="5" r="2" />
    <circle cx="5" cy="19" r="2" />
    <circle cx="19" cy="19" r="2" />
    <circle cx="12" cy="13" r="2" />
    <line x1="12" y1="7" x2="12" y2="11" />
    <line x1="10.5" y1="14.5" x2="6.5" y2="17.5" />
    <line x1="13.5" y1="14.5" x2="17.5" y2="17.5" />
  </svg>
);

// 필드용 작은 아이콘 (12px)
const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className: 'h-3 w-3',
};

const FlaskIcon = (
  <svg {...iconProps}>
    <path d="M9 3h6" />
    <path d="M10 3v6l-4 10a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-4-10V3" />
    <line x1="8" y1="14" x2="16" y2="14" />
  </svg>
);

const LayersIcon = (
  <svg {...iconProps}>
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </svg>
);

const GridIcon = (
  <svg {...iconProps}>
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </svg>
);

const CheckCircleIcon = (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="9 12 12 15 16 10" />
  </svg>
);

const DatabaseIcon = (
  <svg {...iconProps}>
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M3 5v14a9 3 0 0 0 18 0V5" />
    <path d="M3 12a9 3 0 0 0 18 0" />
  </svg>
);

const DropletIcon = (
  <svg {...iconProps}>
    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
  </svg>
);

const FormIcon = (
  <svg {...iconProps}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <line x1="7" y1="8" x2="17" y2="8" />
    <line x1="7" y1="12" x2="17" y2="12" />
    <line x1="7" y1="16" x2="13" y2="16" />
  </svg>
);

export default function NewTestLandingPage() {
  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold">새 검사 시작</h1>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          진행할 검사 유형을 선택하세요.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <TestCard
          href="/test/new/reagent"
          code="REAGENT-01"
          title="시약검사"
          subtitle="시약 패널 · 항체 동정"
          meta="RT · 37°C · AHG · Enzyme"
          icon={ReagentIcon}
          fields={[
            { label: '검사 대상', value: '시약 패널', icon: FlaskIcon },
            { label: '분석 기준', value: 'AHG 단계', icon: LayersIcon },
            { label: '셀 구성', value: '11 cells', icon: GridIcon },
            { label: '판정 방식', value: '자동 동정', icon: CheckCircleIcon },
          ]}
          tip="반응 셀을 클릭해 강도를 입력하면 예상 항체를 자동 제안합니다"
          bigLabel="셀 수"
          bigValue="11"
          subLabel="단계"
          subValue="4"
          theme={blueTheme}
        />
        <TestCard
          href="/test/new/abo-subgroup"
          code="SUBGROUP-02"
          title="ABO 아형검사"
          subtitle="혈구형 · 혈청형 판정"
          meta="혈구형 · 혈청형 · 타액 · 전이효소"
          icon={AboIcon}
          fields={[
            { label: '검사 대상', value: '환자 혈액', icon: DropletIcon },
            { label: '참조 데이터', value: '15개 아형', icon: DatabaseIcon },
            { label: '입력 항목', value: '10개 필드', icon: FormIcon },
            { label: '판정 방식', value: '참조표 매칭', icon: CheckCircleIcon },
          ]}
          tip="값 입력 시 참조표와 실시간 매칭되어 후보가 하이라이트됩니다"
          bigLabel="참조 아형"
          bigValue="15"
          subLabel="필드"
          subValue="10"
          theme={purpleTheme}
        />
      </div>
    </div>
  );
}
