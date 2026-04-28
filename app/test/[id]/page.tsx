'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PatientTest, ReagentPanel } from '@/app/types';
import { getTest, getPanel } from '@/app/lib/storage';
import { identifyAntibodiesRuleOut } from '@/app/lib/antibody-algorithm';
import { getDynamicAllAntigens } from '@/app/lib/codeStorage';
import { formatDate } from '@/app/lib/utils';
import PatientForm from '@/app/components/PatientForm';
import TestGrid from '@/app/components/TestGrid';
import ResultDisplay from '@/app/components/ResultDisplay';

export default function TestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.id as string;

  const [test, setTest] = useState<PatientTest | null>(null);
  const [panel, setPanel] = useState<ReagentPanel | null>(null);

  useEffect(() => {
    const t = getTest(testId);
    if (!t) { router.push('/test'); return; }
    setTest(t);
    const p = getPanel(t.panelId);
    if (p) setPanel(p);
  }, [testId, router]);

  if (!test || !panel) return null;

  const hasNewPhases = test.cellReactions.some(cr => {
    const keys = Object.keys(cr.reactions);
    return keys.includes('LISS') || keys.includes('Enzyme');
  });

  const allAntigens = getDynamicAllAntigens();
  const results = hasNewPhases
    ? identifyAntibodiesRuleOut(panel, test.cellReactions, allAntigens)
    : null;

  return (
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          Test Detail
        </div>
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
            검사 결과 상세
          </h1>
          <span className="tnum text-[13px] text-ink-3">{formatDate(test.testDate)}</span>
        </div>
      </div>

      {/* 환자 정보 */}
      <div className="mb-6 rounded-[10px] border border-[#ede7dc] bg-bg-warm px-5 py-[18px] dark:border-line dark:bg-card-bg">
        <div className="grid items-end gap-4" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          <PatientForm patient={test.patient} onChange={() => {}} readOnly />
          <div className="flex flex-col gap-[6px]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">사용 패널</label>
            <p className="text-[13.5px] font-medium text-ink">{panel.name}</p>
          </div>
        </div>
      </div>

      {/* 반응 결과 */}
      <div className="mb-4 flex items-baseline gap-3.5">
        <h2 className="font-serif text-[22px] font-medium tracking-tight">반응 결과</h2>
        <span className="h-px flex-1 bg-line" />
        <span className="font-mono text-[11px] tracking-[0.06em] text-ink-3">{panel.cells.length} cells</span>
      </div>

      {hasNewPhases ? (
        <TestGrid panel={panel} reactions={test.cellReactions} onReactionsChange={() => {}} readOnly />
      ) : (
        <div className="mb-6 rounded-[10px] border border-amber-300 bg-amber-tint px-5 py-4 dark:border-amber-800">
          <p className="text-[13px] text-v2-amber">
            이전 버전(RT/37°C/AHG/Enzyme)으로 기록된 검사입니다. 소거법 분석은 새 검사에서만 지원됩니다.
          </p>
          {test.identifiedAntibodies && test.identifiedAntibodies.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="text-[13px] font-medium text-v2-amber">기존 동정 결과:</span>
              {test.identifiedAntibodies.map(ab => (
                <span key={ab} className="rounded-full bg-danger px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Anti-{ab}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 동정 결과 */}
      {results && (
        <div className="mt-7">
          <div className="mb-4 flex items-baseline gap-3.5">
            <h2 className="font-serif text-[22px] font-medium tracking-tight">항체 동정 결과</h2>
            <span className="h-px flex-1 bg-line" />
          </div>
          <ResultDisplay results={results} />
        </div>
      )}

      {/* 메모 */}
      {test.notes && (
        <div className="mt-7">
          <div className="mb-3 flex items-baseline gap-3.5">
            <h2 className="font-serif text-[22px] font-medium tracking-tight">메모</h2>
            <span className="h-px flex-1 bg-line" />
          </div>
          <p className="text-[13.5px] leading-relaxed text-ink-2">{test.notes}</p>
        </div>
      )}

      {/* 액션 바 */}
      <div className="mt-7 flex items-center gap-3 border-t border-line pt-5">
        <div className="flex-1" />
        <button
          onClick={() => router.push('/test')}
          className="rounded-lg border border-line-strong bg-card-bg px-4 py-[9px] text-[13.5px] font-medium text-ink hover:bg-background"
        >
          목록으로
        </button>
      </div>
    </div>
  );
}
