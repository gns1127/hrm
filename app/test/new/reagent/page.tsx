'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AntibodyIdentificationResult, CellReaction, PatientInfo, ReagentPanel } from '@/app/types';
import { getPanels, getPanel, saveTest } from '@/app/lib/storage';
import { generateId, today, isExpired } from '@/app/lib/utils';
import { identifyAntibodiesRuleOut } from '@/app/lib/antibody-algorithm';
import { getDynamicAllAntigens } from '@/app/lib/codeStorage';
import PatientForm from '@/app/components/PatientForm';
import PanelSelector from '@/app/components/PanelSelector';
import TestGrid from '@/app/components/TestGrid';
import ResultDisplay from '@/app/components/ResultDisplay';

function createEmptyReactions(): CellReaction[] {
  return Array.from({ length: 11 }, (_, i) => ({
    cellNumber: i + 1,
    reactions: {},
  }));
}

export default function NewReagentTestPage() {
  const router = useRouter();
  const [panels, setPanels] = useState<ReagentPanel[]>([]);
  const [selectedPanelId, setSelectedPanelId] = useState('');
  const [patient, setPatient] = useState<PatientInfo>({ name: '', dateOfBirth: '' });
  const [reactions, setReactions] = useState<CellReaction[]>(createEmptyReactions());
  const [showResult, setShowResult] = useState(false);
  const [notes, setNotes] = useState('');

  // 만료된 패널은 검사에 사용할 수 없으므로 선택 목록에서 제외
  useEffect(() => { setPanels(getPanels().filter(p => !isExpired(p.expiryDate))); }, []);

  const selectedPanel = selectedPanelId ? getPanel(selectedPanelId) : undefined;

  const allAntigens = getDynamicAllAntigens();
  const results: AntibodyIdentificationResult | null = selectedPanel
    ? identifyAntibodiesRuleOut(selectedPanel, reactions, allAntigens)
    : null;

  const handleAnalyze = () => {
    if (!patient.name.trim()) { alert('환자 성명을 입력해주세요.'); return; }
    if (!patient.dateOfBirth) { alert('환자 생년월일을 입력해주세요.'); return; }
    if (!selectedPanel) { alert('패널을 선택해주세요.'); return; }
    if (isExpired(selectedPanel.expiryDate)) { alert('유효기간이 만료된 패널은 검사에 사용할 수 없습니다.'); return; }
    setShowResult(true);
  };

  const handleSave = () => {
    if (!selectedPanel || !results) return;
    saveTest({
      id: generateId(),
      testType: 'reagent',
      patient,
      panelId: selectedPanelId,
      cellReactions: reactions,
      ruleOutResults: results,
      testDate: today(),
      notes,
    });
    router.push('/test');
  };

  return (
    <div className="animate-screen-in">
      {/* 페이지 헤더 */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent">
          <span className="block h-px w-[18px] bg-accent" />
          Reagent Test · Step 02 / 03
        </div>
        <h1 className="mb-2.5 font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-ink">
          반응 입력
        </h1>
        <p className="max-w-[640px] text-[14.5px] leading-relaxed text-ink-2">
          각 셀의 LISS·Enzyme 반응 강도를 입력하면 시스템이 실시간으로 의심 항체를 계산합니다.
        </p>
      </div>

      {/* 환자 정보 + 패널 선택 — 워밍 배경 폼 */}
      <div className="mb-6 rounded-[10px] border border-[#ede7dc] bg-bg-warm px-5 py-[18px] dark:border-line dark:bg-card-bg">
        <div className="grid items-end gap-4" style={{ gridTemplateColumns: '1.4fr 1fr 1fr auto' }}>
          <PatientForm patient={patient} onChange={setPatient} />
          <div className="flex flex-col gap-[6px]">
            <PanelSelector panels={panels} selectedId={selectedPanelId} onChange={setSelectedPanelId} />
          </div>
        </div>
      </div>

      {/* 패널 그리드 */}
      {selectedPanel && (
        <>
          <div className="mb-4 flex items-baseline gap-3.5">
            <h2 className="font-serif text-[22px] font-medium tracking-tight">Panel grid</h2>
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-[11px] tracking-[0.06em] text-ink-3">
              {selectedPanel.cells.length} × {Object.keys(selectedPanel.cells[0]?.antigens || {}).length} cells
            </span>
          </div>
          <TestGrid panel={selectedPanel} reactions={reactions} onReactionsChange={setReactions} />
        </>
      )}

      {/* 결과 영역 */}
      {selectedPanel && (
        <>
          <div className="mb-4 mt-7 flex items-baseline gap-3.5">
            <h2 className="font-serif text-[22px] font-medium tracking-tight">Computed antibodies</h2>
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-[11px] tracking-[0.06em] text-ink-3">
              {showResult ? 'Complete' : 'Live'}
            </span>
          </div>

          {!showResult ? (
            <button
              onClick={handleAnalyze}
              className="rounded-lg px-6 py-[9px] text-[13.5px] font-medium text-white"
              style={{
                background: 'var(--accent)',
                boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(30,78,216,0.4)',
              }}
            >
              소거법 분석 결과 확인
            </button>
          ) : results && (
            <>
              <ResultDisplay results={results} />

              {/* 메모 */}
              <div className="mt-6">
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">
                  메모
                </label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full rounded-[7px] border border-line-strong bg-card-bg px-3 py-2 text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900"
                  rows={2}
                  placeholder="추가 메모 (선택사항)"
                />
              </div>

              {/* 액션 바 */}
              <div className="mt-5 flex items-center gap-3 border-t border-line pt-5">
                <div className="flex items-center gap-1.5 text-[11.5px] text-ink-3">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>자동 저장됨 · 방금 전</span>
                </div>
                <div className="flex-1" />
                <button
                  onClick={() => router.push('/test')}
                  className="rounded-lg border border-line-strong bg-card-bg px-4 py-[9px] text-[13.5px] font-medium text-ink hover:bg-background"
                >
                  취소
                </button>
                <button
                  onClick={handleSave}
                  className="rounded-lg bg-ink px-4 py-[9px] text-[13.5px] font-medium text-white dark:bg-accent"
                  style={{ boxShadow: '0 1px 0 rgba(255,255,255,0.1) inset, 0 1px 2px rgba(0,0,0,0.08)' }}
                >
                  초안 저장
                </button>
                <button
                  onClick={handleSave}
                  className="rounded-lg px-4 py-[9px] text-[13.5px] font-medium text-white"
                  style={{
                    background: 'var(--accent)',
                    boxShadow: '0 1px 0 rgba(255,255,255,0.12) inset, 0 4px 10px -4px rgba(30,78,216,0.4)',
                  }}
                >
                  확정 및 보고
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
