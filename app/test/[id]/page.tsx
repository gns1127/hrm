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
    if (!t) {
      router.push('/test');
      return;
    }
    setTest(t);
    const p = getPanel(t.panelId);
    if (p) setPanel(p);
  }, [testId, router]);

  if (!test || !panel) return null;

  // 레거시 데이터 감지: reactions 키에 LISS 또는 Enzyme이 있는지 확인
  const hasNewPhases = test.cellReactions.some(cr => {
    const keys = Object.keys(cr.reactions);
    return keys.includes('LISS') || keys.includes('Enzyme');
  });

  // 소거법 결과 계산 (신규 데이터만)
  const allAntigens = getDynamicAllAntigens();
  const results = hasNewPhases
    ? identifyAntibodiesRuleOut(panel, test.cellReactions, allAntigens)
    : null;

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">검사 결과 상세</h1>
        <span className="text-sm text-slate-500">{formatDate(test.testDate)}</span>
      </div>

      {/* 환자 정보 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">환자 정보</h2>
        <PatientForm patient={test.patient} onChange={() => {}} readOnly />
      </div>

      {/* 패널 + 반응 결과 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">
          반응 결과 <span className="text-sm font-normal text-slate-500">({panel.name})</span>
        </h2>
        {hasNewPhases ? (
          <TestGrid
            panel={panel}
            reactions={test.cellReactions}
            onReactionsChange={() => {}}
            readOnly
          />
        ) : (
          // 레거시 데이터: 기존 반응 데이터를 간단 테이블로 표시
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
            <p className="text-sm text-amber-700 dark:text-amber-300">
              ⚠ 이전 버전(RT/37°C/AHG/Enzyme)으로 기록된 검사입니다. 소거법 분석은 새 검사에서만 지원됩니다.
            </p>
            {test.identifiedAntibodies && test.identifiedAntibodies.length > 0 && (
              <div className="mt-2">
                <span className="text-sm font-medium text-amber-800 dark:text-amber-200">기존 동정 결과: </span>
                {test.identifiedAntibodies.map(ab => (
                  <span key={ab} className="ml-1 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
                    Anti-{ab}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 동정 결과 */}
      {results && (
        <div className="mb-6">
          <h2 className="mb-3 text-lg font-semibold">항체 동정 결과 (소거법)</h2>
          <ResultDisplay results={results} />
        </div>
      )}

      {/* 메모 */}
      {test.notes && (
        <div className="mb-6">
          <h2 className="mb-3 text-lg font-semibold">메모</h2>
          <p className="text-sm">{test.notes}</p>
        </div>
      )}

      <button
        onClick={() => router.push('/test')}
        className="rounded-md border border-slate-300 px-6 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
      >
        목록으로
      </button>
    </div>
  );
}
