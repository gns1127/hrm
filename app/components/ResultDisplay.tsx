'use client';

import { useState, useEffect } from 'react';
import { AntibodyIdentificationResult } from '@/app/types';
import {
  getDynamicAntigenGroups,
  getDynamicAntigenDisplayNames,
} from '@/app/lib/codeStorage';

interface ResultDisplayProps {
  results: AntibodyIdentificationResult;
}

export default function ResultDisplay({ results }: ResultDisplayProps) {
  const [antigenGroups, setAntigenGroups] = useState<{ name: string; antigens: string[] }[]>([]);
  const [displayNames, setDisplayNames] = useState<Record<string, string>>({});

  useEffect(() => {
    setAntigenGroups(getDynamicAntigenGroups());
    setDisplayNames(getDynamicAntigenDisplayNames());
  }, []);

  const lissSuspects = results.liss.filter(r => !r.isRuledOut);
  const enzymeSuspects = results.enzyme.filter(r => !r.isRuledOut);

  const lissMap = new Map(results.liss.map(r => [r.antigen, r]));
  const enzymeMap = new Map(results.enzyme.map(r => [r.antigen, r]));

  return (
    <div>
      {/* 상단 결과 카드 2열 */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* LISS 결과 카드 */}
        <div className="overflow-hidden rounded-xl border border-blue-300 dark:border-blue-800" style={{ background: 'linear-gradient(180deg, #f4f7ff 0%, var(--card-bg) 100%)' }}>
          <div className="flex items-center justify-between border-b border-black/6 px-[18px] py-3.5">
            <h3 className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-accent-ink">LISS Phase</h3>
            <span className="font-mono text-[11px] text-ink-3">{lissSuspects.length} suspect{lissSuspects.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex flex-wrap gap-2 px-[18px] py-4">
            {lissSuspects.length > 0 ? (
              lissSuspects.map(r => (
                <span
                  key={r.antigen}
                  className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold text-white"
                  style={{
                    background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-ink) 100%)',
                    boxShadow: '0 2px 6px -2px rgba(30,78,216,0.4)',
                  }}
                >
                  Anti-{displayNames[r.antigen] ?? r.antigen}
                </span>
              ))
            ) : (
              <div className="w-full rounded-lg bg-green-50 p-3 dark:bg-green-950">
                <p className="text-sm font-medium text-success">의심 항체 없음</p>
                <p className="mt-1 text-xs text-green-600 dark:text-green-400">모든 항원이 소거되었습니다.</p>
              </div>
            )}
          </div>
        </div>

        {/* Enzyme 결과 카드 */}
        <div className="overflow-hidden rounded-xl border border-amber-300 dark:border-amber-800" style={{ background: 'linear-gradient(180deg, #fff8ee 0%, var(--card-bg) 100%)' }}>
          <div className="flex items-center justify-between border-b border-black/6 px-[18px] py-3.5">
            <h3 className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-v2-amber">Enzyme Phase</h3>
            <span className="font-mono text-[11px] text-ink-3">{enzymeSuspects.length} suspect{enzymeSuspects.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex flex-wrap gap-2 px-[18px] py-4">
            {enzymeSuspects.length > 0 ? (
              enzymeSuspects.map(r => (
                <span
                  key={r.antigen}
                  className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold text-white"
                  style={{
                    background: 'linear-gradient(135deg, #d97706 0%, var(--amber) 100%)',
                    boxShadow: '0 2px 6px -2px rgba(180,83,9,0.4)',
                  }}
                >
                  Anti-{displayNames[r.antigen] ?? r.antigen}
                </span>
              ))
            ) : (
              <div className="w-full rounded-lg bg-green-50 p-3 dark:bg-green-950">
                <p className="text-sm font-medium text-success">의심 항체 없음</p>
                <p className="mt-1 text-xs text-green-600 dark:text-green-400">모든 항원이 소거되었습니다.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 하단 상세 테이블 */}
      <div className="mb-4 flex items-baseline gap-3.5">
        <h2 className="font-serif text-[22px] font-medium tracking-tight">항원별 소거 분석</h2>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="overflow-hidden rounded-[10px] border border-line bg-card-bg" style={{ boxShadow: 'var(--shadow-1)' }}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">그룹</th>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">항원</th>
                <th className="border-b border-line px-[18px] py-3 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-accent-ink" style={{ background: 'var(--accent-tint)' }}>LISS 결과</th>
                <th className="border-b border-line px-[18px] py-3 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-accent-ink" style={{ background: 'var(--accent-tint)' }}>LISS 소거 근거</th>
                <th className="border-b border-line px-[18px] py-3 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-v2-amber" style={{ background: 'var(--amber-tint)' }}>Enzyme 결과</th>
                <th className="border-b border-line px-[18px] py-3 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-v2-amber" style={{ background: 'var(--amber-tint)' }}>Enzyme 소거 근거</th>
              </tr>
            </thead>
            <tbody>
              {antigenGroups.map(group => {
                const groupAntigens = group.antigens.filter(ag => lissMap.has(ag) || enzymeMap.has(ag));
                if (groupAntigens.length === 0) return null;

                return groupAntigens.map((antigen, idx) => {
                  const lissResult = lissMap.get(antigen);
                  const enzymeResult = enzymeMap.get(antigen);
                  const lissIsSuspect = lissResult && !lissResult.isRuledOut;
                  const enzymeIsSuspect = enzymeResult && !enzymeResult.isRuledOut;

                  return (
                    <tr
                      key={antigen}
                      className="border-t border-[#f2f4f7] dark:border-slate-800"
                    >
                      {idx === 0 && (
                        <td rowSpan={groupAntigens.length} className="border-r border-line px-[18px] py-2 font-medium">
                          {group.name}
                        </td>
                      )}
                      <td className="px-[18px] py-2 font-medium">{displayNames[antigen] ?? antigen}</td>
                      <td className={`px-[18px] py-2 text-center ${lissIsSuspect ? 'bg-accent-tint' : ''}`}>
                        {lissResult ? (
                          lissResult.isRuledOut ? (
                            <span className="rounded-[5px] bg-[#f2f4f7] px-2 py-[3px] text-[11px] font-medium text-ink-3 dark:bg-slate-700">소거</span>
                          ) : (
                            <span className="inline-flex rounded-full px-2.5 py-[3px] text-[11px] font-bold text-white" style={{ background: 'var(--accent)' }}>의심</span>
                          )
                        ) : <span className="text-xs text-ink-3">-</span>}
                      </td>
                      <td className={`px-[18px] py-2 text-center text-xs ${lissIsSuspect ? 'bg-accent-tint' : ''}`}>
                        {lissResult?.isRuledOut && lissResult.ruledOutByCells.length > 0
                          ? <span className="text-ink-2">셀 {lissResult.ruledOutByCells.join(', ')}</span>
                          : <span className="text-ink-3">-</span>}
                      </td>
                      <td className={`px-[18px] py-2 text-center ${enzymeIsSuspect ? 'bg-amber-tint' : ''}`}>
                        {enzymeResult ? (
                          enzymeResult.isRuledOut ? (
                            <span className="rounded-[5px] bg-[#f2f4f7] px-2 py-[3px] text-[11px] font-medium text-ink-3 dark:bg-slate-700">소거</span>
                          ) : (
                            <span className="inline-flex rounded-full px-2.5 py-[3px] text-[11px] font-bold text-white" style={{ background: 'var(--amber)' }}>의심</span>
                          )
                        ) : <span className="text-xs text-ink-3">-</span>}
                      </td>
                      <td className={`px-[18px] py-2 text-center text-xs ${enzymeIsSuspect ? 'bg-amber-tint' : ''}`}>
                        {enzymeResult?.isRuledOut && enzymeResult.ruledOutByCells.length > 0
                          ? <span className="text-ink-2">셀 {enzymeResult.ruledOutByCells.join(', ')}</span>
                          : <span className="text-ink-3">-</span>}
                      </td>
                    </tr>
                  );
                });
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
