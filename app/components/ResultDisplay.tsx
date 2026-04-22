'use client';

import { useState, useEffect } from 'react';
import { AntibodyIdentificationResult } from '@/app/types';
import { PHASE_COLORS } from '@/app/lib/constants';
import {
  getDynamicAntigenGroups,
  getDynamicAntigenDisplayNames,
} from '@/app/lib/codeStorage';

interface ResultDisplayProps {
  results: AntibodyIdentificationResult; // { liss: RuleOutResult[], enzyme: RuleOutResult[] }
}

export default function ResultDisplay({ results }: ResultDisplayProps) {
  const [antigenGroups, setAntigenGroups] = useState<{ name: string; antigens: string[] }[]>([]);
  const [displayNames, setDisplayNames] = useState<Record<string, string>>({});

  useEffect(() => {
    setAntigenGroups(getDynamicAntigenGroups());
    setDisplayNames(getDynamicAntigenDisplayNames());
  }, []);

  // LISS/Enzyme 의심 항원 (소거되지 않은 항원)
  const lissSuspects = results.liss.filter(r => !r.isRuledOut);
  const enzymeSuspects = results.enzyme.filter(r => !r.isRuledOut);

  // 항원별 결과 매핑 (빠른 조회용)
  const lissMap = new Map(results.liss.map(r => [r.antigen, r]));
  const enzymeMap = new Map(results.enzyme.map(r => [r.antigen, r]));

  const lissColors = PHASE_COLORS.LISS;
  const enzymeColors = PHASE_COLORS.Enzyme;

  return (
    <div>
      {/* A) 상단 요약 — 2열 그리드 */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* LISS 의심 항체 카드 */}
        <div className={`rounded-lg border-2 p-4 ${lissColors.suspectBorder} ${lissColors.suspectBg}`}>
          <h3 className={`mb-3 text-base font-bold ${lissColors.headerText}`}>
            LISS 의심 항체
          </h3>
          {lissSuspects.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {lissSuspects.map(r => (
                <span
                  key={r.antigen}
                  className={`rounded-full ${lissColors.badge} px-3 py-1 text-sm font-semibold text-white`}
                >
                  Anti-{displayNames[r.antigen] ?? r.antigen}
                </span>
              ))}
            </div>
          ) : (
            <div className="rounded-md bg-green-50 p-3 dark:bg-green-950">
              <p className="text-sm font-medium text-green-700 dark:text-green-300">
                의심 항체 없음
              </p>
              <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                모든 항원이 소거되었습니다.
              </p>
            </div>
          )}
        </div>

        {/* Enzyme 의심 항체 카드 */}
        <div className={`rounded-lg border-2 p-4 ${enzymeColors.suspectBorder} ${enzymeColors.suspectBg}`}>
          <h3 className={`mb-3 text-base font-bold ${enzymeColors.headerText}`}>
            Enzyme 의심 항체
          </h3>
          {enzymeSuspects.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {enzymeSuspects.map(r => (
                <span
                  key={r.antigen}
                  className={`rounded-full ${enzymeColors.badge} px-3 py-1 text-sm font-semibold text-white`}
                >
                  Anti-{displayNames[r.antigen] ?? r.antigen}
                </span>
              ))}
            </div>
          ) : (
            <div className="rounded-md bg-green-50 p-3 dark:bg-green-950">
              <p className="text-sm font-medium text-green-700 dark:text-green-300">
                의심 항체 없음
              </p>
              <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                모든 항원이 소거되었습니다.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* B) 하단 상세 테이블 */}
      <h3 className="mb-2 text-base font-semibold">항원별 소거 분석</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-slate-300 dark:border-slate-700">
              <th className="px-3 py-2 text-left font-medium text-slate-500">그룹</th>
              <th className="px-3 py-2 text-left font-medium text-slate-500">항원</th>
              <th className={`px-3 py-2 text-center font-medium ${lissColors.headerText} ${lissColors.headerBg}`}>
                LISS 결과
              </th>
              <th className={`px-3 py-2 text-center font-medium ${lissColors.headerText} ${lissColors.headerBg}`}>
                LISS 소거 근거
              </th>
              <th className={`px-3 py-2 text-center font-medium ${enzymeColors.headerText} ${enzymeColors.headerBg}`}>
                Enzyme 결과
              </th>
              <th className={`px-3 py-2 text-center font-medium ${enzymeColors.headerText} ${enzymeColors.headerBg}`}>
                Enzyme 소거 근거
              </th>
            </tr>
          </thead>
          <tbody>
            {antigenGroups.map(group => {
              // 그룹 내 항원 중 결과가 있는 것만 필터
              const groupAntigens = group.antigens.filter(
                ag => lissMap.has(ag) || enzymeMap.has(ag)
              );
              if (groupAntigens.length === 0) return null;

              return groupAntigens.map((antigen, idx) => {
                const lissResult = lissMap.get(antigen);
                const enzymeResult = enzymeMap.get(antigen);

                // 행 배경색 결정
                const lissIsSuspect = lissResult && !lissResult.isRuledOut;
                const enzymeIsSuspect = enzymeResult && !enzymeResult.isRuledOut;
                const bothRuledOut = lissResult?.isRuledOut && enzymeResult?.isRuledOut;

                let rowBg = '';
                if (bothRuledOut) {
                  rowBg = 'bg-slate-50 dark:bg-slate-900/50';
                } else if (lissIsSuspect || enzymeIsSuspect) {
                  rowBg = '';
                }

                return (
                  <tr
                    key={antigen}
                    className={`border-t border-slate-100 dark:border-slate-900 ${rowBg}`}
                  >
                    {/* 그룹 셀 — rowSpan */}
                    {idx === 0 && (
                      <td
                        rowSpan={groupAntigens.length}
                        className="border-r border-slate-200 px-3 py-2 font-medium dark:border-slate-800"
                      >
                        {group.name}
                      </td>
                    )}

                    {/* 항원명 */}
                    <td className="px-3 py-2 font-medium">
                      {displayNames[antigen] ?? antigen}
                    </td>

                    {/* LISS 결과 */}
                    <td className={`px-3 py-2 text-center ${lissIsSuspect ? lissColors.bg : ''}`}>
                      {lissResult ? (
                        lissResult.isRuledOut ? (
                          <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-400">
                            소거
                          </span>
                        ) : (
                          <span className={`rounded ${lissColors.badge} px-2 py-0.5 text-xs font-bold text-white`}>
                            의심
                          </span>
                        )
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>

                    {/* LISS 소거 근거 */}
                    <td className={`px-3 py-2 text-center text-xs ${lissIsSuspect ? lissColors.bg : ''}`}>
                      {lissResult?.isRuledOut && lissResult.ruledOutByCells.length > 0 ? (
                        <span className="text-slate-600 dark:text-slate-400">
                          셀 {lissResult.ruledOutByCells.join(', ')}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* Enzyme 결과 */}
                    <td className={`px-3 py-2 text-center ${enzymeIsSuspect ? enzymeColors.bg : ''}`}>
                      {enzymeResult ? (
                        enzymeResult.isRuledOut ? (
                          <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-400">
                            소거
                          </span>
                        ) : (
                          <span className={`rounded ${enzymeColors.badge} px-2 py-0.5 text-xs font-bold text-white`}>
                            의심
                          </span>
                        )
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>

                    {/* Enzyme 소거 근거 */}
                    <td className={`px-3 py-2 text-center text-xs ${enzymeIsSuspect ? enzymeColors.bg : ''}`}>
                      {enzymeResult?.isRuledOut && enzymeResult.ruledOutByCells.length > 0 ? (
                        <span className="text-slate-600 dark:text-slate-400">
                          셀 {enzymeResult.ruledOutByCells.join(', ')}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
