'use client';

import { AntigenName, AntigenProfile, AntigenValue, PanelCell } from '@/app/types';
import { ANTIGEN_GROUPS, ALL_ANTIGENS, ANTIGEN_DISPLAY_NAMES } from '@/app/lib/constants';

interface PanelEditorProps {
  cells: PanelCell[];
  onChange: (cells: PanelCell[]) => void;
  readOnly?: boolean;
}

// 빈 항원 프로파일 생성
function emptyProfile(): AntigenProfile {
  const profile = {} as AntigenProfile;
  ALL_ANTIGENS.forEach(a => { profile[a] = '0'; });
  return profile;
}

// 빈 패널 셀 11개 생성
export function createEmptyCells(): PanelCell[] {
  return Array.from({ length: 11 }, (_, i) => ({
    cellNumber: i + 1,
    cellName: '',
    lotNumber: '',
    antigens: emptyProfile(),
  }));
}

export default function PanelEditor({ cells, onChange, readOnly = false }: PanelEditorProps) {
  const toggleAntigen = (cellIdx: number, antigen: AntigenName) => {
    if (readOnly) return;
    const updated = cells.map((cell, i) => {
      if (i !== cellIdx) return cell;
      const newValue: AntigenValue = cell.antigens[antigen] === '+' ? '0' : '+';
      return { ...cell, antigens: { ...cell.antigens, [antigen]: newValue } };
    });
    onChange(updated);
  };

  const updateCellName = (cellIdx: number, value: string) => {
    const updated = cells.map((cell, i) =>
      i === cellIdx ? { ...cell, cellName: value } : cell
    );
    onChange(updated);
  };

  const updateLotNumber = (cellIdx: number, value: string) => {
    const updated = cells.map((cell, i) =>
      i === cellIdx ? { ...cell, lotNumber: value } : cell
    );
    onChange(updated);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          {/* 그룹 헤더 */}
          <tr className="bg-zinc-50 dark:bg-zinc-900">
            <th className="sticky left-0 z-10 bg-zinc-50 px-2 py-1 dark:bg-zinc-900" colSpan={3}></th>
            {ANTIGEN_GROUPS.map(group => (
              <th
                key={group.name}
                colSpan={group.antigens.length}
                className="border-l border-zinc-300 px-1 py-1 text-center text-xs font-semibold text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
              >
                {group.name}
              </th>
            ))}
          </tr>
          {/* 항원 이름 헤더 */}
          <tr className="bg-zinc-100 dark:bg-zinc-800">
            <th className="sticky left-0 z-10 bg-zinc-100 px-2 py-1 text-center dark:bg-zinc-800">No</th>
            <th className="sticky left-8 z-10 bg-zinc-100 px-2 py-1 text-center dark:bg-zinc-800">셀명</th>
            <th className="bg-zinc-100 px-2 py-1 text-center dark:bg-zinc-800">로트</th>
            {ALL_ANTIGENS.map((antigen, idx) => {
              // 그룹의 첫 번째 항원에 왼쪽 테두리 추가
              const isGroupStart = ANTIGEN_GROUPS.some(g => g.antigens[0] === antigen);
              return (
                <th
                  key={antigen}
                  className={`px-1 py-1 text-center text-xs font-medium ${
                    isGroupStart ? 'border-l border-zinc-300 dark:border-zinc-700' : ''
                  }`}
                >
                  {ANTIGEN_DISPLAY_NAMES[antigen]}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {cells.map((cell, cellIdx) => (
            <tr
              key={cell.cellNumber}
              className="border-t border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              <td className="sticky left-0 z-10 bg-white px-2 py-1 text-center font-medium dark:bg-zinc-950">
                {cell.cellNumber}
              </td>
              <td className="sticky left-8 z-10 bg-white px-1 py-1 dark:bg-zinc-950">
                {readOnly ? (
                  <span className="text-xs">{cell.cellName}</span>
                ) : (
                  <input
                    type="text"
                    value={cell.cellName}
                    onChange={e => updateCellName(cellIdx, e.target.value)}
                    className="w-16 rounded border border-zinc-300 px-1 py-0.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                    placeholder="R1R1"
                  />
                )}
              </td>
              <td className="px-1 py-1">
                {readOnly ? (
                  <span className="text-xs">{cell.lotNumber}</span>
                ) : (
                  <input
                    type="text"
                    value={cell.lotNumber}
                    onChange={e => updateLotNumber(cellIdx, e.target.value)}
                    className="w-16 rounded border border-zinc-300 px-1 py-0.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                    placeholder="로트번호"
                  />
                )}
              </td>
              {ALL_ANTIGENS.map(antigen => {
                const val = cell.antigens[antigen];
                const isGroupStart = ANTIGEN_GROUPS.some(g => g.antigens[0] === antigen);
                return (
                  <td
                    key={antigen}
                    className={`px-1 py-1 text-center ${
                      isGroupStart ? 'border-l border-zinc-300 dark:border-zinc-700' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleAntigen(cellIdx, antigen)}
                      disabled={readOnly}
                      className={`inline-flex h-6 w-6 items-center justify-center rounded text-xs font-bold transition-colors ${
                        val === '+'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                          : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-600'
                      } ${readOnly ? 'cursor-default' : 'cursor-pointer hover:opacity-80'}`}
                    >
                      {val === '+' ? '+' : '0'}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
