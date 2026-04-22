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

  // 입력 중 상태 (staged — 아직 적용 전)
  const [inputDateFrom, setInputDateFrom] = useState('');
  const [inputDateTo, setInputDateTo] = useState('');
  const [inputName, setInputName] = useState('');
  const [inputDob, setInputDob] = useState('');

  // 실제 적용된 검색 조건 (검색 버튼 클릭 시 반영)
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterName, setFilterName] = useState('');
  const [filterDob, setFilterDob] = useState('');

  useEffect(() => {
    reload();
  }, []);

  // 검색 조건 적용 결과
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

  const hasFilter =
    !!filterDateFrom || !!filterDateTo || !!filterName.trim() || !!filterDob.trim();

  const handleSearch = () => {
    setFilterDateFrom(inputDateFrom);
    setFilterDateTo(inputDateTo);
    setFilterName(inputName);
    setFilterDob(inputDob);
  };

  const handleReset = () => {
    setInputDateFrom('');
    setInputDateTo('');
    setInputName('');
    setInputDob('');
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterName('');
    setFilterDob('');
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
    if (test.testType === 'reagent') {
      deleteTest(test.id);
    } else {
      deleteAboTest(test.id);
    }
    reload();
  };

  const detailHref = (test: AnyTest) =>
    test.testType === 'reagent' ? `/test/${test.id}` : `/test/abo/${test.id}`;

  const goDetail = (test: AnyTest) => router.push(detailHref(test));

  const aboName = (id: string | null) =>
    id ? aboRefs.find(r => r.id === id)?.name ?? '미확정' : '미확정';

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">검사 이력</h1>
      </div>

      {/* 검색 조건 — 가로정렬 인라인 폼 */}
      <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50/60 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {/* 검사기간 */}
          <div className="flex items-center gap-2">
            <label className="whitespace-nowrap text-sm font-medium text-slate-700 dark:text-slate-300">
              검사기간
            </label>
            <span className="text-slate-400">:</span>
            <input
              type="date"
              value={inputDateFrom}
              onChange={e => setInputDateFrom(e.target.value)}
              onKeyDown={onKeyDownSearch}
              className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
            <span className="text-slate-400">~</span>
            <input
              type="date"
              value={inputDateTo}
              onChange={e => setInputDateTo(e.target.value)}
              onKeyDown={onKeyDownSearch}
              className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          {/* 이름 */}
          <div className="flex items-center gap-2">
            <label className="whitespace-nowrap text-sm font-medium text-slate-700 dark:text-slate-300">
              이름
            </label>
            <span className="text-slate-400">:</span>
            <input
              type="text"
              value={inputName}
              onChange={e => setInputName(e.target.value)}
              onKeyDown={onKeyDownSearch}
              placeholder="환자명 일부"
              className="w-36 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          {/* 생년월일 */}
          <div className="flex items-center gap-2">
            <label className="whitespace-nowrap text-sm font-medium text-slate-700 dark:text-slate-300">
              생년월일
            </label>
            <span className="text-slate-400">:</span>
            <input
              type="date"
              value={inputDob}
              onChange={e => setInputDob(e.target.value)}
              onKeyDown={onKeyDownSearch}
              className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          {/* 액션 버튼 (우측 끝 정렬) */}
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={handleSearch}
              className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              검색
            </button>
            <button
              onClick={handleReset}
              className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-900"
            >
              초기화
            </button>
          </div>
        </div>

        {/* 결과 카운트 — 하단에 별도 한 줄 */}
        <div className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-500 dark:border-slate-800">
          {hasFilter ? (
            <>
              검색 결과 <span className="font-semibold text-slate-900 dark:text-slate-100">{filteredTests.length}</span>건 / 전체 {tests.length}건
            </>
          ) : (
            <>전체 {tests.length}건</>
          )}
        </div>
      </div>

      {tests.length === 0 ? (
        <p className="text-slate-500">검사 이력이 없습니다.</p>
      ) : filteredTests.length === 0 ? (
        <p className="text-slate-500">검색 조건에 일치하는 검사 이력이 없습니다.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                <th className="px-4 py-3 text-left font-medium text-slate-500">환자명</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">생년월일</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">검사일</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">검사구분</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">결과</th>
                <th className="w-12 px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filteredTests.map(test => (
                <tr
                  key={`${test.testType}-${test.id}`}
                  onClick={() => goDetail(test)}
                  className="group cursor-pointer border-b border-slate-100 transition hover:bg-blue-50/50 dark:border-slate-900 dark:hover:bg-blue-950/30"
                >
                  <td className="px-4 py-3 font-medium text-blue-700 group-hover:underline dark:text-blue-300">
                    {test.patient.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{test.patient.dateOfBirth}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{formatDate(test.testDate)}</td>
                  <td className="px-4 py-3">
                    {test.testType === 'reagent' ? (
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        시약검사
                      </span>
                    ) : (
                      <span className="rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                        ABO 아형
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {test.testType === 'reagent' ? (
                      // 소거법 결과가 있으면 의심 항체 표시, 없으면 레거시 표시
                      test.ruleOutResults ? (
                        (() => {
                          const dn = getDynamicAntigenDisplayNames();
                          const lissSuspects = test.ruleOutResults.liss.filter(r => !r.isRuledOut);
                          const enzymeSuspects = test.ruleOutResults.enzyme.filter(r => !r.isRuledOut);
                          return (lissSuspects.length > 0 || enzymeSuspects.length > 0) ? (
                            <div className="flex flex-wrap gap-1">
                              {lissSuspects.map(r => (
                                <span key={`l-${r.antigen}`} className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                                  Anti-{dn[r.antigen] ?? r.antigen}
                                </span>
                              ))}
                              {enzymeSuspects.filter(r => !lissSuspects.some(l => l.antigen === r.antigen)).map(r => (
                                <span key={`e-${r.antigen}`} className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                                  Anti-{dn[r.antigen] ?? r.antigen}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">없음</span>
                          );
                        })()
                      ) : test.identifiedAntibodies && test.identifiedAntibodies.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {test.identifiedAntibodies.map(ab => (
                            <span
                              key={ab}
                              className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900 dark:text-red-300"
                            >
                              Anti-{ab}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">없음</span>
                      )
                    ) : (
                      <span className="text-sm font-medium">{aboName(test.selectedSubgroupId)}</span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right">
                    <button
                      onClick={e => handleDelete(e, test)}
                      aria-label="검사 기록 삭제"
                      title="삭제"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 dark:hover:bg-red-950 dark:hover:text-red-400"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M3 6h18" />
                        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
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
