'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AboSubgroup, AboSubgroupTest } from '@/app/types';
import { getAboTest, getAboSubgroups } from '@/app/lib/storage';
import { formatDate } from '@/app/lib/utils';
import PatientForm from '@/app/components/PatientForm';

const FIELDS: { key: keyof AboSubgroupTest['reactions']; label: string; group: string }[] = [
  { key: 'antiA',           label: 'Anti-A',    group: '혈구형 검사' },
  { key: 'antiB',           label: 'Anti-B',    group: '혈구형 검사' },
  { key: 'antiAB',          label: 'Anti-A,B',  group: '혈구형 검사' },
  { key: 'antiH',           label: 'Anti-H',    group: '혈구형 검사' },
  { key: 'antiA1',          label: 'Anti-A1',   group: '혈구형 검사' },
  { key: 'a1Cells',         label: 'A1 Cells',  group: '혈청형 검사' },
  { key: 'a2Cells',         label: 'A2 Cells',  group: '혈청형 검사' },
  { key: 'bCells',          label: 'B Cells',   group: '혈청형 검사' },
  { key: 'salivaSubstance', label: '타액',      group: '분비형 물질' },
  { key: 'transferase',     label: '전이효소',  group: '효소' },
];

const GROUP_ORDER = ['혈구형 검사', '혈청형 검사', '분비형 물질', '효소'];

export default function AboTestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.id as string;

  const [test, setTest] = useState<AboSubgroupTest | null>(null);
  const [references, setReferences] = useState<AboSubgroup[]>([]);

  useEffect(() => {
    const t = getAboTest(testId);
    if (!t) {
      router.push('/test');
      return;
    }
    setTest(t);
    setReferences(getAboSubgroups());
  }, [testId, router]);

  if (!test) return null;

  const selected = references.find(r => r.id === test.selectedSubgroupId);
  const candidateRefs = test.candidateSubgroupIds
    .map(id => references.find(r => r.id === id))
    .filter((r): r is AboSubgroup => !!r);

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">ABO 아형검사 상세</h1>
        <span className="text-sm text-slate-500">{formatDate(test.testDate)}</span>
      </div>

      {/* 환자 정보 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">환자 정보</h2>
        <PatientForm patient={test.patient} onChange={() => {}} readOnly />
      </div>

      {/* 반응 값 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">반응 입력값</h2>
        <div className="space-y-4">
          {GROUP_ORDER.map(group => {
            const fields = FIELDS.filter(f => f.group === group);
            return (
              <div
                key={group}
                className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {group}
                </div>
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                  {fields.map(f => (
                    <div key={f.key}>
                      <div className="mb-1 text-xs font-medium text-slate-500">{f.label}</div>
                      <div className="rounded-md border border-slate-200 px-2 py-1.5 text-sm dark:border-slate-800">
                        {test.reactions[f.key] || <span className="text-slate-400">-</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 검사 결과 (검사하기 화면과 동일 레이아웃) */}
      <div className="mb-6 rounded-lg border border-slate-200 p-5 dark:border-slate-800">
        <h2 className="mb-3 text-lg font-semibold">검사 결과</h2>

        {selected ? (
          <div className="flex items-center gap-4 rounded-md border border-blue-200 bg-blue-50 px-5 py-4 dark:border-blue-900/40 dark:bg-blue-950/20">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white dark:bg-blue-500">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                확정 아형
              </div>
              <div className="mt-0.5 text-2xl font-extrabold text-blue-800 dark:text-blue-200">
                {selected.name}
              </div>
              {candidateRefs.length > 1 && (
                <div className="mt-0.5 text-xs text-blue-600/80 dark:text-blue-300/80">
                  후보 {candidateRefs.length}개 중 확정됨
                </div>
              )}
            </div>
          </div>
        ) : candidateRefs.length === 0 ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-900/40 dark:bg-amber-950/20">
            <div className="mb-1 font-semibold text-amber-800 dark:text-amber-300">
              일치하는 아형 없음
            </div>
            <p className="text-xs text-amber-700 dark:text-amber-400">
              저장 시점에 참조표와 일치하는 후보가 없었습니다.
            </p>
          </div>
        ) : (
          <div>
            <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
              {candidateRefs.length}개의 후보가 일치했으나 확정되지 않았습니다 (미확정).
            </p>
            <div className="flex flex-wrap gap-2">
              {candidateRefs.map(c => (
                <span
                  key={c.id}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-slate-700"
                >
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        )}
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
        className="rounded-md border border-slate-300 px-6 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
      >
        목록으로
      </button>
    </div>
  );
}
