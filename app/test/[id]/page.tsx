'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PatientTest, ReagentPanel } from '@/app/types';
import { getTest, getPanel } from '@/app/lib/storage';
import { identifyAntibodies } from '@/app/lib/antibody-algorithm';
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

  // AHG 기준 결과 재계산
  const results = identifyAntibodies(panel, test.cellReactions, 'AHG');

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">검사 결과 상세</h1>
        <span className="text-sm text-zinc-500">{formatDate(test.testDate)}</span>
      </div>

      {/* 환자 정보 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">환자 정보</h2>
        <PatientForm patient={test.patient} onChange={() => {}} readOnly />
      </div>

      {/* 패널 + 반응 결과 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">
          반응 결과 <span className="text-sm font-normal text-zinc-500">({panel.name})</span>
        </h2>
        <TestGrid
          panel={panel}
          reactions={test.cellReactions}
          onReactionsChange={() => {}}
          readOnly
        />
      </div>

      {/* 동정 결과 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">항체 동정 결과</h2>
        <ResultDisplay results={results} />
      </div>

      {/* 메모 */}
      {test.notes && (
        <div className="mb-6">
          <h2 className="mb-3 text-lg font-semibold">메모</h2>
          <p className="text-sm">{test.notes}</p>
        </div>
      )}

      <button
        onClick={() => router.push('/test')}
        className="rounded-md border border-zinc-300 px-6 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
      >
        목록으로
      </button>
    </div>
  );
}
