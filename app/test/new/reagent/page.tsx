'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CellReaction, PatientInfo, ReagentPanel, TestPhase } from '@/app/types';
import { getPanels, getPanel, saveTest } from '@/app/lib/storage';
import { generateId, today } from '@/app/lib/utils';
import { identifyAntibodies } from '@/app/lib/antibody-algorithm';
import { TEST_PHASES } from '@/app/lib/constants';
import PatientForm from '@/app/components/PatientForm';
import PanelSelector from '@/app/components/PanelSelector';
import TestGrid from '@/app/components/TestGrid';
import ResultDisplay from '@/app/components/ResultDisplay';

// 빈 반응 배열 생성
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
  const [analysisPhase, setAnalysisPhase] = useState<TestPhase>('AHG');
  const [showResult, setShowResult] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setPanels(getPanels());
  }, []);

  const selectedPanel = selectedPanelId ? getPanel(selectedPanelId) : undefined;

  const results = selectedPanel
    ? identifyAntibodies(selectedPanel, reactions, analysisPhase)
    : [];

  const handleAnalyze = () => {
    if (!patient.name.trim()) {
      alert('환자 성명을 입력해주세요.');
      return;
    }
    if (!patient.dateOfBirth) {
      alert('환자 생년월일을 입력해주세요.');
      return;
    }
    if (!selectedPanel) {
      alert('패널을 선택해주세요.');
      return;
    }
    setShowResult(true);
  };

  const handleSave = () => {
    if (!selectedPanel) return;
    const identified = results.filter(r => r.isIdentified).map(r => r.antigen);
    saveTest({
      id: generateId(),
      testType: 'reagent',
      patient,
      panelId: selectedPanelId,
      cellReactions: reactions,
      identifiedAntibodies: identified,
      testDate: today(),
      notes,
    });
    router.push('/test');
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">새 시약검사</h1>

      {/* 환자 정보 */}
      <div className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">환자 정보</h2>
        <PatientForm patient={patient} onChange={setPatient} />
      </div>

      {/* 패널 선택 */}
      <div className="mb-6 max-w-md">
        <PanelSelector panels={panels} selectedId={selectedPanelId} onChange={setSelectedPanelId} />
      </div>

      {/* 반응 입력 그리드 */}
      {selectedPanel && (
        <div className="mb-6">
          <h2 className="mb-3 text-lg font-semibold">반응 입력</h2>
          <p className="mb-3 text-sm text-zinc-500">
            반응 셀을 클릭하여 강도를 입력하세요 (0 → 1+ → 2+ → 3+ → 4+ → mf). 우클릭으로 초기화.
          </p>
          <TestGrid
            panel={selectedPanel}
            reactions={reactions}
            onReactionsChange={setReactions}
          />
        </div>
      )}

      {/* 분석 단계 선택 + 분석 버튼 */}
      {selectedPanel && (
        <div className="mb-6 flex items-end gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">분석 기준 단계</label>
            <select
              value={analysisPhase}
              onChange={e => {
                setAnalysisPhase(e.target.value as TestPhase);
                setShowResult(false);
              }}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {TEST_PHASES.map(p => (
                <option key={p.key} value={p.key}>{p.label}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleAnalyze}
            className="rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            결과 확인
          </button>
        </div>
      )}

      {/* 결과 표시 */}
      {showResult && results.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-lg font-semibold">검사 결과</h2>
          <ResultDisplay results={results} />

          {/* 메모 */}
          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium">메모</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              rows={2}
              placeholder="추가 메모 (선택사항)"
            />
          </div>

          {/* 저장 버튼 */}
          <div className="mt-4 flex gap-3">
            <button
              onClick={handleSave}
              className="rounded-md bg-green-600 px-6 py-2 text-sm font-medium text-white hover:bg-green-700"
            >
              검사 저장
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
