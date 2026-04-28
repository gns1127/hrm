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
    if (!t) { router.push('/test'); return; }
    setTest(t);
    setReferences(getAboSubgroups());
  }, [testId, router]);

  if (!test) return null;

  const selected = references.find(r => r.id === test.selectedSubgroupId);
  const candidateRefs = test.candidateSubgroupIds
    .map(id => references.find(r => r.id === id))
    .filter((r): r is AboSubgroup => !!r);

  return (
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-v2-purple">
          <span className="block h-px w-[18px] bg-v2-purple" />
          ABO Subgroup Detail
        </div>
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
            ABO 아형검사 상세
          </h1>
          <span className="tnum text-[13px] text-ink-3">{formatDate(test.testDate)}</span>
        </div>
      </div>

      {/* 환자 정보 */}
      <div className="mb-6 rounded-[10px] border border-[#ede7dc] bg-bg-warm px-5 py-[18px] dark:border-line dark:bg-card-bg">
        <div className="grid items-end gap-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <PatientForm patient={test.patient} onChange={() => {}} readOnly />
        </div>
      </div>

      {/* 반응 입력값 */}
      <div className="mb-4 flex items-baseline gap-3.5">
        <h2 className="font-serif text-[22px] font-medium tracking-tight">반응 입력값</h2>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="mb-6 space-y-3">
        {GROUP_ORDER.map(group => {
          const fields = FIELDS.filter(f => f.group === group);
          return (
            <div key={group} className="rounded-[10px] border border-line bg-card-bg p-4" style={{ boxShadow: 'var(--shadow-1)' }}>
              <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">{group}</div>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                {fields.map(f => (
                  <div key={f.key}>
                    <div className="mb-1 text-[10.5px] font-medium text-ink-3">{f.label}</div>
                    <div className="rounded-[7px] border border-line bg-background px-2.5 py-1.5 text-[13px] text-ink">
                      {test.reactions[f.key] || <span className="text-ink-3">-</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* 검사 결과 */}
      <div className="mb-4 flex items-baseline gap-3.5">
        <h2 className="font-serif text-[22px] font-medium tracking-tight">검사 결과</h2>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="mb-6 rounded-[10px] border border-line bg-card-bg p-5" style={{ boxShadow: 'var(--shadow-1)' }}>
        {selected ? (
          <div className="flex items-center gap-4 rounded-[10px] border border-blue-300 px-5 py-4 dark:border-blue-800" style={{ background: 'linear-gradient(180deg, #f4f7ff 0%, var(--card-bg) 100%)' }}>
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-white" style={{ background: 'var(--accent)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-accent-ink">확정 아형</div>
              <div className="mt-0.5 font-serif text-[28px] font-medium tracking-tight text-ink">{selected.name}</div>
              {candidateRefs.length > 1 && (
                <div className="mt-0.5 text-[11px] text-ink-3">후보 {candidateRefs.length}개 중 확정됨</div>
              )}
            </div>
          </div>
        ) : candidateRefs.length === 0 ? (
          <div className="rounded-[10px] border border-amber-300 bg-amber-tint px-4 py-3 dark:border-amber-800">
            <div className="mb-1 text-[13px] font-semibold text-v2-amber">일치하는 아형 없음</div>
            <p className="text-[12px] text-ink-3">저장 시점에 참조표와 일치하는 후보가 없었습니다.</p>
          </div>
        ) : (
          <div>
            <p className="mb-3 text-[13px] text-ink-2">{candidateRefs.length}개의 후보가 일치했으나 확정되지 않았습니다 (미확정).</p>
            <div className="flex flex-wrap gap-2">
              {candidateRefs.map(c => (
                <span key={c.id} className="rounded-[7px] border border-line-strong px-4 py-2 text-[13px] font-semibold text-ink">{c.name}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 메모 */}
      {test.notes && (
        <div className="mb-6">
          <div className="mb-3 flex items-baseline gap-3.5">
            <h2 className="font-serif text-[22px] font-medium tracking-tight">메모</h2>
            <span className="h-px flex-1 bg-line" />
          </div>
          <p className="text-[13.5px] leading-relaxed text-ink-2">{test.notes}</p>
        </div>
      )}

      {/* 액션 바 */}
      <div className="flex items-center gap-3 border-t border-line pt-5">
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
