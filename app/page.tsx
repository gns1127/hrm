'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPanels, getTests } from '@/app/lib/storage';

export default function Home() {
  const [panelCount, setPanelCount] = useState(0);
  const [testCount, setTestCount] = useState(0);

  useEffect(() => {
    setPanelCount(getPanels().length);
    setTestCount(getTests().length);
  }, []);

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <h1 className="mb-2 text-3xl font-bold">HRM - 항체 동정 시스템</h1>
      <p className="mb-8 text-slate-500">
        환자 혈액과 시약의 반응을 기반으로 세부 혈액형(항체)을 동정합니다.
      </p>

      {/* 통계 카드 */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 p-6 dark:border-slate-800">
          <p className="text-sm text-slate-500">등록된 패널</p>
          <p className="mt-1 text-3xl font-bold">{panelCount}</p>
        </div>
        <div className="rounded-lg border border-slate-200 p-6 dark:border-slate-800">
          <p className="text-sm text-slate-500">총 검사 수</p>
          <p className="mt-1 text-3xl font-bold">{testCount}</p>
        </div>
      </div>

      {/* 빠른 실행 */}
      <div className="flex flex-wrap gap-4">
        <Link
          href="/test/new"
          className="rounded-md bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700"
        >
          새 검사 시작
        </Link>
        <Link
          href="/panel"
          className="rounded-md border border-slate-300 px-6 py-3 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
        >
          패널 관리
        </Link>
        <Link
          href="/test"
          className="rounded-md border border-slate-300 px-6 py-3 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
        >
          검사 이력
        </Link>
      </div>
    </div>
  );
}
