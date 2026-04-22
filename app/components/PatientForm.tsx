'use client';

import { PatientInfo } from '@/app/types';

interface PatientFormProps {
  patient: PatientInfo;
  onChange: (patient: PatientInfo) => void;
  readOnly?: boolean;
}

export default function PatientForm({ patient, onChange, readOnly = false }: PatientFormProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-sm font-medium">성명 *</label>
        {readOnly ? (
          <p className="text-sm">{patient.name}</p>
        ) : (
          <input
            type="text"
            value={patient.name}
            onChange={e => onChange({ ...patient, name: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            placeholder="환자 성명"
          />
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">생년월일 *</label>
        {readOnly ? (
          <p className="text-sm">{patient.dateOfBirth}</p>
        ) : (
          <input
            type="date"
            value={patient.dateOfBirth}
            onChange={e => onChange({ ...patient, dateOfBirth: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        )}
      </div>
    </div>
  );
}
