'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ReagentPanel } from '@/app/types';
import { getPanels, deletePanel } from '@/app/lib/storage';
import { formatDate } from '@/app/lib/utils';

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

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">패널 관리</h1>
        <Link
          href="/panel/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          새 패널 등록
        </Link>
      </div>

      {panels.length === 0 ? (
        <p className="text-slate-500">등록된 패널이 없습니다. 새 패널을 등록해주세요.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                <th className="px-4 py-3 text-left font-medium text-slate-500">패널명</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">Set ID</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">유효기간</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500">등록일</th>
                <th className="w-12 px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {panels.map(panel => (
                <tr
                  key={panel.id}
                  onClick={() => goDetail(panel.id)}
                  className="group cursor-pointer border-b border-slate-100 transition hover:bg-blue-50/50 dark:border-slate-900 dark:hover:bg-blue-950/30"
                >
                  <td className="px-4 py-3 font-medium text-blue-700 group-hover:underline dark:text-blue-300">
                    {panel.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{panel.setId}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{formatDate(panel.expiryDate)}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{formatDate(panel.createdAt)}</td>
                  <td className="px-2 py-2 text-right">
                    <button
                      onClick={e => handleDelete(e, panel)}
                      aria-label="패널 삭제"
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
