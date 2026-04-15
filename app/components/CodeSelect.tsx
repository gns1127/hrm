'use client';

import { useEffect, useState } from 'react';
import { getCodeItems } from '@/app/lib/codeStorage';
import { CodeItem } from '@/app/types/code';

interface Props {
  groupId: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  allowEmpty?: boolean;
}

// 공통코드 기반 드롭다운 컴포넌트
export default function CodeSelect({
  groupId,
  value,
  onChange,
  className,
  allowEmpty = true,
}: Props) {
  const [items, setItems] = useState<CodeItem[]>([]);

  useEffect(() => {
    setItems(getCodeItems(groupId).filter(i => i.active));
  }, [groupId]);

  // 현재 value가 목록에 없으면 임시 옵션으로 표시 (기존 데이터 호환)
  const hasValue = value === '' || items.some(i => i.code === value);

  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={className}
    >
      {allowEmpty && <option value="">-</option>}
      {items.map(item => (
        <option key={item.id} value={item.code}>
          {item.label}
        </option>
      ))}
      {!hasValue && (
        <option value={value}>{value} (미등록)</option>
      )}
    </select>
  );
}
