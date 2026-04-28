'use client';

import { PatientInfo } from '@/app/types';

interface PatientFormProps {
  patient: PatientInfo;
  onChange: (patient: PatientInfo) => void;
  readOnly?: boolean;
}

export default function PatientForm({ patient, onChange, readOnly = false }: PatientFormProps) {
  return (
    <>
      <div className="flex flex-col gap-[6px]">
        <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">
          환자 성명
        </label>
        {readOnly ? (
          <p className="text-[13.5px] font-medium text-ink">{patient.name}</p>
        ) : (
          <input
            type="text"
            value={patient.name}
            onChange={e => onChange({ ...patient, name: e.target.value })}
            className="rounded-[7px] border border-line-strong bg-card-bg px-3 py-[9px] text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900"
            placeholder="환자 성명"
          />
        )}
      </div>
      <div className="flex flex-col gap-[6px]">
        <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">
          생년월일
        </label>
        {readOnly ? (
          <p className="tnum text-[13.5px] font-medium text-ink">{patient.dateOfBirth}</p>
        ) : (
          <input
            type="date"
            value={patient.dateOfBirth}
            onChange={e => onChange({ ...patient, dateOfBirth: e.target.value })}
            className="tnum rounded-[7px] border border-line-strong bg-card-bg px-3 py-[9px] text-[13.5px] text-ink transition-colors focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/12 dark:bg-slate-900"
          />
        )}
      </div>
    </>
  );
}
