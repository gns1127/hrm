'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AboSubgroup, AnyTest } from '@/app/types';
import {
  getAllTests,
  deleteTest,
  deleteAboTest,
  getAboSubgroups,
} from '@/app/lib/storage';
import { formatDate } from '@/app/lib/utils';
import { getDynamicAntigenDisplayNames } from '@/app/lib/codeStorage';

export default function TestListPage() {
  const router = useRouter();
  const [tests, setTests] = useState<AnyTest[]>([]);
  const [aboRefs, setAboRefs] = useState<AboSubgroup[]>([]);

  const [inputDateFrom, setInputDateFrom] = useState('');
  const [inputDateTo, setInputDateTo] = useState('');
  const [inputName, setInputName] = useState('');
  const [inputDob, setInputDob] = useState('');

  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterName, setFilterName] = useState('');
  const [filterDob, setFilterDob] = useState('');

  useEffect(() => { reload(); }, []);

  const filteredTests = useMemo(() => {
    const nameKeyword = filterName.trim().toLowerCase();
    const dobKeyword = filterDob.trim();
    return tests.filter(t => {
      if (filterDateFrom && t.testDate < filterDateFrom) return false;
      if (filterDateTo && t.testDate > filterDateTo) return false;
      if (nameKeyword && !t.patient.name.toLowerCase().includes(nameKeyword)) return false;
      if (dobKeyword && !t.patient.dateOfBirth.includes(dobKeyword)) return false;
      return true;
    });
  }, [tests, filterDateFrom, filterDateTo, filterName, filterDob]);

  const hasFilter = !!filterDateFrom || !!filterDateTo || !!filterName.trim() || !!filterDob.trim();

  const handleSearch = () => {
    setFilterDateFrom(inputDateFrom);
    setFilterDateTo(inputDateTo);
    setFilterName(inputName);
    setFilterDob(inputDob);
  };

  const handleReset = () => {
    setInputDateFrom(''); setInputDateTo('');
    setInputName(''); setInputDob('');
    setFilterDateFrom(''); setFilterDateTo('');
    setFilterName(''); setFilterDob('');
  };

  const onKeyDownSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  const reload = () => {
    setTests(getAllTests());
    setAboRefs(getAboSubgroups());
  };

  const handleDelete = (e: React.MouseEvent, test: AnyTest) => {
    e.stopPropagation();
    if (!confirm('이 검사 기록을 삭제하시겠습니까?')) return;
    if (test.testType === 'reagent') deleteTest(test.id);
    else deleteAboTest(test.id);
    reload();
  };

  const detailHref = (test: AnyTest) =>
    test.testType === 'reagent' ? `/test/${test.id}` : `/test/abo/${test.id}`;

  const goDetail = (test: AnyTest) => router.push(detailHref(test));

  const aboName = (id: string | null) =>
    id ? aboRefs.find(r => r.id === id)?.name ?? '미확정' : '미확정';

  // 환자명 첫 글자로 아바타 생성
  const avatarChar = (name: string) => name.charAt(0) || '?';

  return (
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          Audit Log
        </div>
        <h1 className="mb-2.5 font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
          검사 이력
        </h1>
        <p className="max-w-[640px] text-[14.5px] leading-relaxed text-ink-2">
          확정·취소된 모든 검사의 시간순 기록. 환자·날짜·유형으로 필터링하거나 CSV로 내보낼 수 있습니다.
        </p>
      </div>

      {/* 필터 바 */}
      <div className="mb-4 rounded-[10px] border border-line bg-card-bg px-5 py-[18px]" style={{ boxShadow: 'var(--shadow-1)' }}>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-[5px]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">시작일</span>
            <input type="date" value={inputDateFrom} onChange={e => setInputDateFrom(e.target.value)} onKeyDown={onKeyDownSearch}
              className="tnum rounded-[7px] border border-line-strong bg-card-bg px-3 py-[9px] text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900" />
          </div>
          <div className="flex flex-col gap-[5px]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">종료일</span>
            <input type="date" value={inputDateTo} onChange={e => setInputDateTo(e.target.value)} onKeyDown={onKeyDownSearch}
              className="tnum rounded-[7px] border border-line-strong bg-card-bg px-3 py-[9px] text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900" />
          </div>
          <div className="flex flex-col gap-[5px]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">환자명</span>
            <input type="text" value={inputName} onChange={e => setInputName(e.target.value)} onKeyDown={onKeyDownSearch} placeholder="예: 김민수" style={{ width: 160 }}
              className="rounded-[7px] border border-line-strong bg-card-bg px-3 py-[9px] text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900" />
          </div>
          <div className="flex flex-col gap-[5px]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">검사 유형</span>
            <select className="rounded-[7px] border border-line-strong bg-card-bg px-3 py-[9px] text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900">
              <option>전체</option><option>시약 검사</option><option>ABO 아형</option>
            </select>
          </div>
          <button onClick={handleSearch}
            className="mb-px rounded-lg bg-ink px-4 py-[9px] text-[13px] font-medium text-white dark:bg-accent"
            style={{ boxShadow: '0 1px 0 rgba(255,255,255,0.1) inset, 0 1px 2px rgba(0,0,0,0.08)' }}>
            검색
          </button>
          {hasFilter && (
            <button onClick={handleReset} className="mb-px text-[13px] font-medium text-accent hover:underline">초기화</button>
          )}

          <div className="ml-auto flex items-center gap-3 text-[11.5px] text-ink-3">
            <span className="tnum font-serif text-[20px] font-medium text-ink">{hasFilter ? filteredTests.length : tests.length}</span>
            <span>건</span>
          </div>
        </div>
      </div>

      {tests.length === 0 ? (
        <p className="text-ink-3">검사 이력이 없습니다.</p>
      ) : filteredTests.length === 0 ? (
        <p className="text-ink-3">검색 조건에 일치하는 검사 이력이 없습니다.</p>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-line bg-card-bg" style={{ boxShadow: 'var(--shadow-1)' }}>
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">환자</th>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">검사일</th>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">유형</th>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">결과</th>
                <th className="w-12 border-b border-line bg-[#fafbfd] px-[18px] py-3 dark:bg-slate-900" />
              </tr>
            </thead>
            <tbody>
              {filteredTests.map(test => (
                <tr
                  key={`${test.testType}-${test.id}`}
                  onClick={() => goDetail(test)}
                  className="group cursor-pointer border-t border-[#f2f4f7] transition-colors hover:bg-[#fafbfd] dark:border-slate-800 dark:hover:bg-slate-800/50"
                >
                  {/* 환자 (아바타 포함) */}
                  <td className="px-[18px] py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-[30px] w-[30px] items-center justify-center rounded-full text-[11px] font-bold text-white"
                        style={{
                          background: test.testType === 'reagent'
                            ? 'linear-gradient(135deg, #c7d7ff, #3b6ef5)'
                            : 'linear-gradient(135deg, #e2d0f9, #8b5cf6)',
                        }}
                      >
                        {avatarChar(test.patient.name)}
                      </div>
                      <div>
                        <div className="font-semibold text-ink">{test.patient.name}</div>
                        <div className="font-mono text-[10.5px] text-ink-3">{test.patient.dateOfBirth}</div>
                      </div>
                    </div>
                  </td>
                  <td className="tnum px-[18px] py-3.5">{formatDate(test.testDate)}</td>
                  <td className="px-[18px] py-3.5">
                    {test.testType === 'reagent' ? (
                      <span className="inline-flex items-center gap-[5px] rounded-[5px] border border-blue-300 bg-accent-tint px-2 py-[3px] text-[11px] font-semibold text-accent-ink dark:border-blue-800">
                        <span className="h-[5px] w-[5px] rounded-full bg-accent" />
                        시약 검사
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-[5px] rounded-[5px] border border-purple-300 bg-purple-tint px-2 py-[3px] text-[11px] font-semibold text-v2-purple dark:border-purple-800">
                        <span className="h-[5px] w-[5px] rounded-full bg-v2-purple" />
                        ABO 아형
                      </span>
                    )}
                  </td>
                  <td className="px-[18px] py-3.5">
                    {test.testType === 'reagent' ? (
                      test.ruleOutResults ? (
                        (() => {
                          const dn = getDynamicAntigenDisplayNames();
                          const lissSuspects = test.ruleOutResults.liss.filter(r => !r.isRuledOut);
                          const enzymeSuspects = test.ruleOutResults.enzyme.filter(r => !r.isRuledOut);
                          return (lissSuspects.length > 0 || enzymeSuspects.length > 0) ? (
                            <div className="flex flex-wrap gap-1">
                              {lissSuspects.map(r => (
                                <span key={`l-${r.antigen}`} className="inline-flex items-center gap-[5px] rounded-[5px] border border-blue-300 bg-accent-tint px-2 py-[3px] text-[11px] font-semibold text-accent-ink dark:border-blue-800">
                                  Anti-{dn[r.antigen] ?? r.antigen}
                                </span>
                              ))}
                              {enzymeSuspects.filter(r => !lissSuspects.some(l => l.antigen === r.antigen)).map(r => (
                                <span key={`e-${r.antigen}`} className="inline-flex items-center gap-[5px] rounded-[5px] border border-amber-300 bg-amber-tint px-2 py-[3px] text-[11px] font-semibold text-v2-amber dark:border-amber-800">
                                  Anti-{dn[r.antigen] ?? r.antigen}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs italic text-ink-3">검출되지 않음</span>
                          );
                        })()
                      ) : test.identifiedAntibodies && test.identifiedAntibodies.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {test.identifiedAntibodies.map(ab => (
                            <span key={ab} className="rounded-[5px] border border-red-300 bg-red-50 px-2 py-[3px] text-[11px] font-semibold text-danger dark:border-red-800 dark:bg-red-950">
                              Anti-{ab}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs italic text-ink-3">검출되지 않음</span>
                      )
                    ) : (
                      <span className="font-serif text-[15px] font-medium">{aboName(test.selectedSubgroupId)}</span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right">
                    <button
                      onClick={e => handleDelete(e, test)}
                      aria-label="검사 기록 삭제"
                      title="삭제"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-3 opacity-0 transition hover:bg-red-50 hover:text-danger group-hover:opacity-100 dark:hover:bg-red-950"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                        <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
