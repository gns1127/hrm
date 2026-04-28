'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ReagentPanel } from '@/app/types';
import { getPanels, deletePanel } from '@/app/lib/storage';
import { formatDate, today } from '@/app/lib/utils';

export default function PanelListPage() {
  const router = useRouter();
  const [panels, setPanels] = useState<ReagentPanel[]>([]);

  useEffect(() => {
    setPanels(getPanels());
  }, []);

  const handleDelete = (e: React.MouseEvent, panel: ReagentPanel) => {
    e.stopPropagation();
    if (!confirm(`"${panel.name}" 패널을 삭제하시겠습니까?`)) return;
    deletePanel(panel.id);
    setPanels(getPanels());
  };

  const goDetail = (id: string) => router.push(`/panel/${id}`);

  // 유효기간 기준 상태 판별
  // new Date('YYYY-MM-DD')는 UTC 기준으로 파싱되어 타임존 문제가 생기므로
  // 날짜 문자열을 직접 비교한다 (expiryDate 형식: 'YYYY-MM-DD')
  const isExpired = (panel: ReagentPanel) => {
    return panel.expiryDate < today();
  };

  return (
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          Reagent Management
        </div>
        <h1 className="mb-2.5 font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
          패널 관리
        </h1>
        <p className="max-w-[640px] text-[14.5px] leading-relaxed text-ink-2">
          월별 시약 패널을 등록·갱신하고 유효기간을 추적합니다. 활성 패널 {panels.filter(p => !isExpired(p)).length}건.
        </p>
      </div>

      {/* 액션 바 */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          <span className="rounded-lg border border-line-strong bg-card-bg px-3 py-1.5 text-[12px] font-medium text-ink">
            모두 ({panels.length})
          </span>
          <span className="rounded-lg border border-line bg-card-bg px-3 py-1.5 text-[12px] font-medium text-ink-3">
            활성 ({panels.filter(p => !isExpired(p)).length})
          </span>
          <span className="rounded-lg border border-line bg-card-bg px-3 py-1.5 text-[12px] font-medium text-ink-3">
            만료 ({panels.filter(p => isExpired(p)).length})
          </span>
        </div>
        <Link
          href="/panel/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-[13px] font-medium text-white dark:bg-accent"
          style={{ boxShadow: '0 1px 0 rgba(255,255,255,0.1) inset, 0 1px 2px rgba(0,0,0,0.08)' }}
        >
          + 새 패널 등록
        </Link>
      </div>

      {panels.length === 0 ? (
        <p className="text-ink-3">등록된 패널이 없습니다. 새 패널을 등록해주세요.</p>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-line bg-card-bg" style={{ boxShadow: 'var(--shadow-1)' }}>
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">
                  패널명
                </th>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">
                  Set ID
                </th>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">
                  유효기간
                </th>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">
                  셀 수
                </th>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">
                  상태
                </th>
                <th className="border-b border-line bg-[#fafbfd] px-[18px] py-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">
                  등록일
                </th>
                <th className="w-12 border-b border-line bg-[#fafbfd] px-[18px] py-3 dark:bg-slate-900" />
              </tr>
            </thead>
            <tbody>
              {panels.map(panel => {
                const expired = isExpired(panel);
                return (
                  <tr
                    key={panel.id}
                    onClick={() => goDetail(panel.id)}
                    className="group cursor-pointer border-t border-[#f2f4f7] transition-colors hover:bg-[#fafbfd] dark:border-slate-800 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-[18px] py-3.5 font-semibold text-accent group-hover:text-accent-ink">
                      {panel.name}
                    </td>
                    <td className="tnum px-[18px] py-3.5 font-mono text-[11.5px] text-ink-3">{panel.setId}</td>
                    <td className="tnum px-[18px] py-3.5">{formatDate(panel.expiryDate)}</td>
                    <td className="tnum px-[18px] py-3.5">{panel.cells.length}</td>
                    <td className="px-[18px] py-3.5">
                      {expired ? (
                        <span className="inline-flex items-center gap-[5px] rounded-[5px] border border-line bg-[#f2f4f7] px-2 py-[3px] text-[11px] font-semibold text-ink-3 dark:bg-slate-800">
                          <span className="h-[5px] w-[5px] rounded-full bg-[#9aa3b2]" />
                          만료
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-[5px] rounded-[5px] border border-blue-300 bg-accent-tint px-2 py-[3px] text-[11px] font-semibold text-accent-ink dark:border-blue-800">
                          <span className="h-[5px] w-[5px] rounded-full bg-accent" />
                          활성
                        </span>
                      )}
                    </td>
                    <td className="tnum px-[18px] py-3.5">{formatDate(panel.createdAt)}</td>
                    <td className="px-2 py-2 text-right">
                      <button
                        onClick={e => handleDelete(e, panel)}
                        aria-label="패널 삭제"
                        title="삭제"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-3 opacity-0 transition hover:bg-red-50 hover:text-danger group-hover:opacity-100 dark:hover:bg-red-950"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
