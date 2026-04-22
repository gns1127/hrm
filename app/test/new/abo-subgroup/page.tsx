'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AboSubgroup,
  AboSubgroupReactionInput,
  PatientInfo,
} from '@/app/types';
import { getAboSubgroups, saveAboTest } from '@/app/lib/storage';
import { generateId, today } from '@/app/lib/utils';
import { matchSubgroups } from '@/app/lib/abo-matcher';
import PatientForm from '@/app/components/PatientForm';
import CodeSelect from '@/app/components/CodeSelect';

// 참조표와 동일한 열 정의 (codeGroup: 환자 입력 시 공통코드 기반 드롭다운으로 사용할 코드그룹 ID)
const COLUMNS: { key: keyof AboSubgroupReactionInput; label: string; codeGroup: string }[] = [
  { key: 'antiA',           label: 'Anti-A',    codeGroup: 'REACTION_STRENGTH' },
  { key: 'antiB',           label: 'Anti-B',    codeGroup: 'REACTION_STRENGTH' },
  { key: 'antiAB',          label: 'Anti-A,B',  codeGroup: 'REACTION_STRENGTH' },
  { key: 'antiH',           label: 'Anti-H',    codeGroup: 'REACTION_STRENGTH' },
  { key: 'antiA1',          label: 'Anti-A1',   codeGroup: 'REACTION_STRENGTH' },
  { key: 'a1Cells',         label: 'A1 Cells',  codeGroup: 'REACTION_STRENGTH' },
  { key: 'a2Cells',         label: 'A2 Cells',  codeGroup: 'REACTION_STRENGTH' },
  { key: 'bCells',          label: 'B Cells',   codeGroup: 'REACTION_STRENGTH' },
  { key: 'salivaSubstance', label: '타액',      codeGroup: 'SALIVA_SUBSTANCE' },
  { key: 'transferase',     label: '전이효소',  codeGroup: 'TRANSFERASE' },
];

export default function NewAboSubgroupTestPage() {
  const router = useRouter();
  const [patient, setPatient] = useState<PatientInfo>({ name: '', dateOfBirth: '' });
  const [reactions, setReactions] = useState<AboSubgroupReactionInput>({});
  const [references, setReferences] = useState<AboSubgroup[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    setReferences(getAboSubgroups());
  }, []);

  // 매칭 결과 계산 (표시는 showResult 플래그로만)
  const candidates = useMemo(
    () => matchSubgroups(reactions, references),
    [reactions, references],
  );

  // 반응값이 바뀌면 이전 결과는 무효화
  useEffect(() => {
    setShowResult(false);
    setSelectedId('');
  }, [reactions]);

  const updateField = (key: keyof AboSubgroupReactionInput, value: string) => {
    setReactions(prev => ({ ...prev, [key]: value }));
  };

  const hasAnyReaction = Object.values(reactions).some(v => v && v.trim() !== '');

  const handleConfirm = () => {
    if (!hasAnyReaction) {
      alert('반응값을 하나 이상 입력해주세요.');
      return;
    }
    setShowResult(true);
    // 후보가 1개면 자동 선택
    if (candidates.length === 1) {
      setSelectedId(candidates[0].id);
    } else {
      setSelectedId('');
    }
  };

  const handleSave = () => {
    if (!patient.name.trim()) {
      alert('환자 성명을 입력해주세요.');
      return;
    }
    if (!patient.dateOfBirth) {
      alert('환자 생년월일을 입력해주세요.');
      return;
    }
    if (!showResult) {
      alert('먼저 "검사결과 확인" 버튼을 눌러주세요.');
      return;
    }
    saveAboTest({
      id: generateId(),
      testType: 'abo-subgroup',
      patient,
      reactions,
      candidateSubgroupIds: candidates.map(c => c.id),
      selectedSubgroupId: selectedId || null,
      testDate: today(),
      notes,
    });
    router.push('/test');
  };

  const selectedSubgroup = references.find(r => r.id === selectedId);

  return (
    <div className="rounded-xl border border-card-border bg-card-bg p-6 shadow-sm">
      <h1 className="mb-6 text-2xl font-bold">새 ABO 아형검사</h1>

      {/* 환자 정보 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">환자 정보</h2>
        <PatientForm patient={patient} onChange={setPatient} />
      </div>

      {/* 반응값 입력 + 참조표 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">반응값 입력</h2>
        <p className="mb-3 text-sm text-slate-500">
          최상단 "환자 입력" 행에 측정한 항목을 선택하세요. 아래 참조표는 확인용입니다. 입력 완료 후 <strong>검사결과 확인</strong> 버튼을 눌러 일치 아형을 확인할 수 있습니다.
          <br />
          값 표기 예: <code>4+, 3+, 2+, 1+, ±, 0, mf</code>, <code>2+mf</code>, <code>0/±</code>
        </p>

        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                <th rowSpan={2} className="border-r border-slate-200 px-3 py-2 text-left font-semibold dark:border-slate-800">
                  아형
                </th>
                <th colSpan={5} className="border-r border-slate-200 px-3 py-2 text-center font-semibold dark:border-slate-800">
                  혈구형 검사
                </th>
                <th colSpan={3} className="border-r border-slate-200 px-3 py-2 text-center font-semibold dark:border-slate-800">
                  혈청형 검사
                </th>
                <th rowSpan={2} className="border-r border-slate-200 px-3 py-2 text-center font-semibold dark:border-slate-800">
                  타액
                </th>
                <th rowSpan={2} className="px-3 py-2 text-center font-semibold">
                  전이효소
                </th>
              </tr>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs dark:border-slate-800 dark:bg-slate-900">
                {COLUMNS.slice(0, 8).map(col => (
                  <th key={col.key} className="border-r border-slate-200 px-2 py-1 text-center font-medium dark:border-slate-800">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* 환자 입력 행 */}
              <tr className="border-b-2 border-blue-300 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/30">
                <td className="border-r border-slate-200 px-3 py-2 font-semibold text-blue-700 dark:border-slate-800 dark:text-blue-300">
                  환자 입력
                </td>
                {COLUMNS.map(col => (
                  <td
                    key={col.key}
                    className="border-r border-slate-200 px-1 py-1.5 text-center dark:border-slate-800"
                  >
                    <CodeSelect
                      groupId={col.codeGroup}
                      value={reactions[col.key] ?? ''}
                      onChange={v => updateField(col.key, v)}
                      className="w-20 rounded border border-slate-300 bg-white px-1 py-0.5 text-center text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </td>
                ))}
              </tr>

              {/* 참조표 행 (확인용, 하이라이트는 결과 확인 후에만) */}
              {references.map(row => {
                const isSelected = showResult && selectedId === row.id;
                return (
                  <tr
                    key={row.id}
                    className={`border-b border-slate-100 dark:border-slate-900 ${
                      isSelected ? 'bg-blue-100 dark:bg-blue-900/40' : ''
                    }`}
                  >
                    <td className="border-r border-slate-200 px-3 py-2 font-medium dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        {isSelected && (
                          <span className="inline-block h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                        )}
                        {row.name}
                      </div>
                    </td>
                    {COLUMNS.map(col => (
                      <td
                        key={col.key}
                        className="border-r border-slate-200 px-2 py-2 text-center dark:border-slate-800"
                      >
                        {String(row[col.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                );
              })}
              {references.length === 0 && (
                <tr>
                  <td colSpan={COLUMNS.length + 1} className="px-4 py-8 text-center text-slate-500">
                    참조표가 비어 있습니다. 먼저 ABO 아형 참조표를 등록하세요.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 검사결과 확인 버튼 */}
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={handleConfirm}
            className="rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            검사결과 확인
          </button>
          {showResult && (
            <span className="text-xs text-slate-500">
              반응값을 수정하면 결과가 초기화됩니다.
            </span>
          )}
        </div>
      </div>

      {/* 검사 결과 영역 (확인 버튼 클릭 후에만 표시) */}
      {showResult && (
        <div className="mb-6 rounded-lg border border-slate-200 p-5 dark:border-slate-800">
          <h2 className="mb-3 text-lg font-semibold">검사 결과</h2>

          {candidates.length === 0 ? (
            <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-900/40 dark:bg-amber-950/20">
              <div className="mb-1 font-semibold text-amber-800 dark:text-amber-300">
                일치하는 아형 없음
              </div>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                입력한 반응값과 엄격 일치하는 참조표 행이 없습니다. 값을 재확인하거나 미확정 상태로 저장할 수 있습니다.
              </p>
            </div>
          ) : candidates.length === 1 ? (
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
                  일치하는 아형
                </div>
                <div className="mt-0.5 text-2xl font-extrabold text-blue-800 dark:text-blue-200">
                  {candidates[0].name}
                </div>
                <div className="mt-0.5 text-xs text-blue-600/80 dark:text-blue-300/80">
                  자동 선택됨 · 바로 저장할 수 있습니다
                </div>
              </div>
            </div>
          ) : (
            <div>
              <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
                {candidates.length}개의 후보가 일치합니다. 확정할 아형을 선택하세요.
              </p>
              <div className="flex flex-wrap gap-2">
                {candidates.map(c => (
                  <label
                    key={c.id}
                    className={`cursor-pointer rounded-md border px-4 py-2 text-sm font-semibold transition ${
                      selectedId === c.id
                        ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-300'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="selectedSubgroup"
                      value={c.id}
                      checked={selectedId === c.id}
                      onChange={() => setSelectedId(c.id)}
                      className="sr-only"
                    />
                    {c.name}
                  </label>
                ))}
              </div>
              {selectedSubgroup && (
                <div className="mt-3 text-sm">
                  확정: <strong className="text-blue-700 dark:text-blue-300">{selectedSubgroup.name}</strong>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 메모 */}
      <div className="mb-6">
        <label className="mb-1 block text-sm font-medium">메모</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          rows={2}
          placeholder="추가 메모 (선택사항)"
        />
      </div>

      {/* 저장 / 취소 */}
      <div className="flex gap-3">
        <button
          onClick={handleSave}
          disabled={!showResult}
          className="rounded-md bg-green-600 px-6 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
        >
          검사 저장
        </button>
        <button
          onClick={() => router.push('/test/new')}
          className="rounded-md border border-slate-300 px-6 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
        >
          취소
        </button>
      </div>
    </div>
  );
}
