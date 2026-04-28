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

  useEffect(() => { setReferences(getAboSubgroups()); }, []);

  const candidates = useMemo(() => matchSubgroups(reactions, references), [reactions, references]);

  useEffect(() => { setShowResult(false); setSelectedId(''); }, [reactions]);

  const updateField = (key: keyof AboSubgroupReactionInput, value: string) => {
    setReactions(prev => ({ ...prev, [key]: value }));
  };

  const hasAnyReaction = Object.values(reactions).some(v => v && v.trim() !== '');

  const handleConfirm = () => {
    if (!hasAnyReaction) { alert('반응값을 하나 이상 입력해주세요.'); return; }
    setShowResult(true);
    if (candidates.length === 1) setSelectedId(candidates[0].id);
    else setSelectedId('');
  };

  const handleSave = () => {
    if (!patient.name.trim()) { alert('환자 성명을 입력해주세요.'); return; }
    if (!patient.dateOfBirth) { alert('환자 생년월일을 입력해주세요.'); return; }
    if (!showResult) { alert('먼저 "검사결과 확인" 버튼을 눌러주세요.'); return; }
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
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-v2-purple">
          <span className="block h-px w-[18px] bg-v2-purple" />
          ABO Subgroup Test
        </div>
        <h1 className="mb-2.5 font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
          새 ABO 아형검사
        </h1>
        <p className="max-w-[640px] text-[14.5px] leading-relaxed text-ink-2">
          최상단 &quot;환자 입력&quot; 행에 측정한 항목을 선택하세요. 입력 완료 후 검사결과 확인 버튼을 눌러 일치 아형을 확인할 수 있습니다.
        </p>
      </div>

      {/* 환자 정보 */}
      <div className="mb-6 rounded-[10px] border border-[#ede7dc] bg-bg-warm px-5 py-[18px] dark:border-line dark:bg-card-bg">
        <div className="grid items-end gap-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <PatientForm patient={patient} onChange={setPatient} />
        </div>
      </div>

      {/* 반응값 입력 + 참조표 */}
      <div className="mb-4 flex items-baseline gap-3.5">
        <h2 className="font-serif text-[22px] font-medium tracking-tight">반응값 입력</h2>
        <span className="h-px flex-1 bg-line" />
        <span className="font-mono text-[11px] tracking-[0.06em] text-ink-3">10 fields</span>
      </div>

      <div className="mb-6 overflow-hidden rounded-[10px] border border-line bg-card-bg" style={{ boxShadow: 'var(--shadow-1)' }}>
        <div className="overflow-x-auto">
          <table className="tnum w-full border-collapse text-[12.5px]">
            <thead>
              <tr>
                <th rowSpan={2} className="border-b border-r border-line bg-[#fafbfd] px-3 py-2 text-left text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">아형</th>
                <th colSpan={5} className="border-b border-r border-line bg-[#fafbfd] px-3 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">혈구형 검사</th>
                <th colSpan={3} className="border-b border-r border-line bg-[#fafbfd] px-3 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">혈청형 검사</th>
                <th rowSpan={2} className="border-b border-r border-line bg-[#fafbfd] px-3 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">타액</th>
                <th rowSpan={2} className="border-b border-line bg-[#fafbfd] px-3 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-3 dark:bg-slate-900">전이효소</th>
              </tr>
              <tr>
                {COLUMNS.slice(0, 8).map(col => (
                  <th key={col.key} className="border-b border-r border-line-strong bg-card-bg px-2 py-1.5 text-center text-[11px] font-semibold text-ink dark:bg-slate-800">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* 환자 입력 행 */}
              <tr className="border-b-2 border-accent bg-accent-tint">
                <td className="border-r border-line px-3 py-2 font-semibold text-accent-ink">환자 입력</td>
                {COLUMNS.map(col => (
                  <td key={col.key} className="border-r border-line px-1 py-1.5 text-center">
                    <CodeSelect
                      groupId={col.codeGroup}
                      value={reactions[col.key] ?? ''}
                      onChange={v => updateField(col.key, v)}
                      className="w-20 rounded-[5px] border border-line-strong bg-card-bg px-1 py-0.5 text-center text-[12px] text-ink focus:border-accent focus:outline-none dark:bg-slate-900"
                    />
                  </td>
                ))}
              </tr>

              {/* 참조표 */}
              {references.map((row, ri) => {
                const isSelected = showResult && selectedId === row.id;
                return (
                  <tr
                    key={row.id}
                    className={`border-t border-[#f2f4f7] transition-colors dark:border-slate-800 ${
                      isSelected ? 'bg-accent-tint' : ri % 2 === 1 ? 'bg-[#fbfcfd] dark:bg-slate-900/30' : ''
                    }`}
                  >
                    <td className="border-r border-line px-3 py-2 font-medium text-ink">
                      <div className="flex items-center gap-2">
                        {isSelected && <span className="h-2 w-2 rounded-full bg-accent" />}
                        {row.name}
                      </div>
                    </td>
                    {COLUMNS.map(col => (
                      <td key={col.key} className="border-r border-line px-2 py-2 text-center text-ink-2">
                        {String(row[col.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                );
              })}
              {references.length === 0 && (
                <tr><td colSpan={COLUMNS.length + 1} className="px-4 py-8 text-center text-ink-3">참조표가 비어 있습니다.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 확인 버튼 */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={handleConfirm}
          className="rounded-lg px-6 py-[9px] text-[13.5px] font-medium text-white"
          style={{ background: 'var(--purple)', boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(107,33,168,0.4)' }}
        >
          검사결과 확인
        </button>
        {showResult && <span className="text-[12px] text-ink-3">반응값을 수정하면 결과가 초기화됩니다.</span>}
      </div>

      {/* 검사 결과 */}
      {showResult && (
        <div className="mb-6 rounded-[10px] border border-line bg-card-bg p-5" style={{ boxShadow: 'var(--shadow-1)' }}>
          <div className="mb-3 flex items-baseline gap-3.5">
            <h2 className="font-serif text-[22px] font-medium tracking-tight">검사 결과</h2>
            <span className="h-px flex-1 bg-line" />
          </div>

          {candidates.length === 0 ? (
            <div className="rounded-[10px] border border-amber-300 bg-amber-tint px-4 py-3 dark:border-amber-800">
              <div className="mb-1 text-[13px] font-semibold text-v2-amber">일치하는 아형 없음</div>
              <p className="text-[12px] text-ink-3">입력한 반응값과 엄격 일치하는 참조표 행이 없습니다.</p>
            </div>
          ) : candidates.length === 1 ? (
            <div className="flex items-center gap-4 rounded-[10px] border border-purple-300 px-5 py-4 dark:border-purple-800" style={{ background: 'linear-gradient(180deg, #fbf9fd 0%, var(--card-bg) 100%)' }}>
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-white" style={{ background: 'var(--purple)' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><polyline points="20 6 9 17 4 12" /></svg>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-v2-purple">일치하는 아형</div>
                <div className="mt-0.5 font-serif text-[28px] font-medium tracking-tight text-ink">{candidates[0].name}</div>
                <div className="mt-0.5 text-[11px] text-ink-3">자동 선택됨 · 바로 저장할 수 있습니다</div>
              </div>
            </div>
          ) : (
            <div>
              <p className="mb-3 text-[13px] text-ink-2">{candidates.length}개의 후보가 일치합니다. 확정할 아형을 선택하세요.</p>
              <div className="flex flex-wrap gap-2">
                {candidates.map(c => (
                  <label
                    key={c.id}
                    className={`cursor-pointer rounded-[7px] border px-4 py-2 text-[13px] font-semibold transition ${
                      selectedId === c.id
                        ? 'border-v2-purple bg-purple-tint text-v2-purple'
                        : 'border-line-strong text-ink hover:border-line'
                    }`}
                  >
                    <input type="radio" name="selectedSubgroup" value={c.id} checked={selectedId === c.id} onChange={() => setSelectedId(c.id)} className="sr-only" />
                    {c.name}
                  </label>
                ))}
              </div>
              {selectedSubgroup && (
                <div className="mt-3 text-[13px]">확정: <strong className="text-v2-purple">{selectedSubgroup.name}</strong></div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 메모 */}
      <div className="mb-6">
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">메모</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="w-full rounded-[7px] border border-line-strong bg-card-bg px-3 py-2 text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900"
          rows={2}
          placeholder="추가 메모 (선택사항)"
        />
      </div>

      {/* 액션 바 */}
      <div className="flex items-center gap-3 border-t border-line pt-5">
        <div className="flex-1" />
        <button
          onClick={() => router.push('/test/new')}
          className="rounded-lg border border-line-strong bg-card-bg px-4 py-[9px] text-[13.5px] font-medium text-ink hover:bg-background"
        >
          취소
        </button>
        <button
          onClick={handleSave}
          disabled={!showResult}
          className="rounded-lg px-4 py-[9px] text-[13.5px] font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-40"
          style={{ background: 'var(--purple)', boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(107,33,168,0.4)' }}
        >
          검사 저장
        </button>
      </div>
    </div>
  );
}
