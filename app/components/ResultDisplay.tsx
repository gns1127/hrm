'use client';

import { AntibodyResult } from '@/app/types';
import { ANTIGEN_GROUPS, ANTIGEN_DISPLAY_NAMES } from '@/app/lib/constants';

interface ResultDisplayProps {
  results: AntibodyResult[];
}

export default function ResultDisplay({ results }: ResultDisplayProps) {
  const identified = results.filter(r => r.isIdentified);

  return (
    <div>
      {/* 동정된 항체 요약 */}
      <div className={`mb-4 rounded-lg p-4 ${
        identified.length > 0
          ? 'bg-red-50 border border-red-200 dark:bg-red-950 dark:border-red-800'
          : 'bg-green-50 border border-green-200 dark:bg-green-950 dark:border-green-800'
      }`}>
        <h3 className="mb-2 text-lg font-bold">
          {identified.length > 0 ? '동정된 항체' : '동정된 항체 없음'}
        </h3>
        {identified.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {identified.map(r => (
              <span
                key={r.antigen}
                className="rounded-full bg-red-600 px-3 py-1 text-sm font-semibold text-white"
              >
                Anti-{ANTIGEN_DISPLAY_NAMES[r.antigen]}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-green-700 dark:text-green-300">
            현재 반응 패턴으로는 특정 항체가 동정되지 않았습니다.
          </p>
        )}
      </div>

      {/* 항원별 상세 분석 테이블 */}
      <h3 className="mb-2 text-base font-semibold">항원별 분석</h3>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-zinc-200 dark:border-zinc-800">
            <th className="px-3 py-2 text-left font-medium text-zinc-500">그룹</th>
            <th className="px-3 py-2 text-left font-medium text-zinc-500">항원</th>
            <th className="px-3 py-2 text-center font-medium text-zinc-500">결과</th>
            <th className="px-3 py-2 text-center font-medium text-zinc-500">항원(+) 셀 반응</th>
            <th className="px-3 py-2 text-center font-medium text-zinc-500">항원(0) 셀 반응</th>
          </tr>
        </thead>
        <tbody>
          {ANTIGEN_GROUPS.map(group =>
            group.antigens.map((antigen, idx) => {
              const result = results.find(r => r.antigen === antigen);
              if (!result) return null;
              return (
                <tr
                  key={antigen}
                  className={`border-t border-zinc-100 dark:border-zinc-900 ${
                    result.isIdentified ? 'bg-red-50 dark:bg-red-950' : ''
                  }`}
                >
                  {idx === 0 && (
                    <td
                      rowSpan={group.antigens.length}
                      className="border-r border-zinc-200 px-3 py-2 font-medium dark:border-zinc-800"
                    >
                      {group.name}
                    </td>
                  )}
                  <td className="px-3 py-2">{ANTIGEN_DISPLAY_NAMES[antigen]}</td>
                  <td className="px-3 py-2 text-center">
                    {result.isIdentified ? (
                      <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">동정</span>
                    ) : (
                      <span className="text-xs text-zinc-400">-</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-center text-xs">
                    <span className={result.positiveReactionsWithAntigen === result.totalCellsWithAntigen && result.totalCellsWithAntigen > 0
                      ? 'font-bold text-red-600'
                      : ''
                    }>
                      {result.positiveReactionsWithAntigen}/{result.totalCellsWithAntigen}
                    </span>
                    <span className="ml-1 text-zinc-400">양성</span>
                  </td>
                  <td className="px-3 py-2 text-center text-xs">
                    <span className={result.negativeReactionsWithoutAntigen === result.totalCellsWithoutAntigen && result.totalCellsWithoutAntigen > 0
                      ? 'font-bold text-green-600'
                      : ''
                    }>
                      {result.negativeReactionsWithoutAntigen}/{result.totalCellsWithoutAntigen}
                    </span>
                    <span className="ml-1 text-zinc-400">음성</span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
