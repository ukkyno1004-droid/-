import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ATTENDANCE_OPTIONS,
  AttendanceStatus,
  CSV_HEADERS,
  FormResponse,
  WorkspaceLinks,
  getGoogleFormResponsesUrl,
} from '../types/event';
import { downloadResponsesCsv, parseResponsesCsv } from '../utils/csv';
import { ConfirmModal } from './ConfirmModal';

interface ResponseSheetProps {
  eventTitle: string;
  responses: FormResponse[];
  workspaceLinks: WorkspaceLinks;
  onImportResponses: (imported: FormResponse[]) => void;
  onDeleteResponse: (id: string) => void;
  onClearAllResponses: () => void;
  onNavigateForm: () => void;
  onNotify: (message: string) => void;
}

type FilterValue = '전체' | AttendanceStatus;

export function ResponseSheet({
  eventTitle,
  responses,
  workspaceLinks,
  onImportResponses,
  onDeleteResponse,
  onClearAllResponses,
  onNavigateForm,
  onNotify,
}: ResponseSheetProps) {
  const [filter, setFilter] = useState<FilterValue>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const counts = useMemo(() => {
    const summary = {
      total: responses.length,
      attending: 0,
      declined: 0,
      undecided: 0,
    };
    for (const item of responses) {
      if (item.attendance === '참석') summary.attending += 1;
      else if (item.attendance === '불참') summary.declined += 1;
      else summary.undecided += 1;
    }
    return summary;
  }, [responses]);

  const filteredResponses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return responses.filter((item) => {
      if (filter !== '전체' && item.attendance !== filter) {
        return false;
      }
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.department.toLowerCase().includes(query) ||
        item.note.toLowerCase().includes(query)
      );
    });
  }, [responses, filter, searchQuery]);

  const pendingDeleteRecord = useMemo(
    () => responses.find((item) => item.id === pendingDeleteId) ?? null,
    [responses, pendingDeleteId]
  );

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseResponsesCsv(text);
      if (result.error) {
        onNotify(result.error);
        return;
      }
      if (result.hasHeaderOnly) {
        onNotify('CSV 헤더만 확인되었습니다. 아직 등록된 응답 행이 없습니다.');
        return;
      }
      if (result.responses.length === 0) {
        onNotify('가져올 수 있는 응답 데이터가 없습니다.');
        return;
      }
      onImportResponses(result.responses);
      onNotify(`${result.responses.length}건의 응답을 CSV에서 불러왔습니다.`);
    } catch {
      onNotify('CSV 파일을 읽는 중 오류가 발생했습니다.');
    }
  };

  const renderAttendanceCell = (status: AttendanceStatus) => {
    if (status === '참석') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>참석</span>
        </span>
      );
    }
    if (status === '불참') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-700">
          <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>불참</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>아직 미정</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 divide-x divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-4">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">총 응답</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {counts.total}명
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">참석</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
            {counts.attending}명
          </p>
        </div>
        <div className="border-t border-slate-200 p-5 sm:border-t-0">
          <p className="text-xs font-medium text-slate-500">불참</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-700 tabular-nums">
            {counts.declined}명
          </p>
        </div>
        <div className="border-t border-slate-200 p-5 sm:border-t-0">
          <p className="text-xs font-medium text-slate-500">아직 미정</p>
          <p className="mt-1.5 text-2xl font-bold text-amber-700 tabular-nums">
            {counts.undecided}명
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="참석 여부 필터"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(['전체', ...ATTENDANCE_OPTIONS] as FilterValue[]).map((option) => {
                const active = filter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFilter(option)}
                    className={`min-h-8 whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[200px] flex-1 sm:w-56 sm:flex-none">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="이름, 부서, 남길 말 검색"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileSelected}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              CSV 불러오기
            </button>
            <button
              type="button"
              onClick={() => {
                downloadResponsesCsv(responses, eventTitle);
                onNotify('응답 시트 CSV 파일을 다운로드했습니다.');
              }}
              className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              CSV 내보내기
            </button>
            {getGoogleFormResponsesUrl(workspaceLinks.editUrl) && (
              <a
                href={getGoogleFormResponsesUrl(workspaceLinks.editUrl)!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-emerald-700 transition-colors hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Google 폼 응답
              </a>
            )}
            {workspaceLinks.sheetUrl.trim() && (
              <a
                href={workspaceLinks.sheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-emerald-700 transition-colors hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Google 시트 열기
              </a>
            )}
            {responses.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                전체 삭제
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-500">
          <span>시트 열 구조: {CSV_HEADERS.join(' · ')}</span>
          <span className="tabular-nums">
            표시 {filteredResponses.length}건 / 전체 {responses.length}건
          </span>
        </div>

        {responses.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              아직 접수된 응답이 없습니다
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-600">
              신청 페이지에서 직접 응답을 등록하거나 Google 스프레드시트에서 내보낸
              CSV 파일을 불러와 관리할 수 있습니다.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onNavigateForm}
                className="min-h-10 whitespace-nowrap shrink-0 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                첫 응답 작성하기
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-10 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                CSV 파일 불러오기
              </button>
            </div>
          </div>
        ) : filteredResponses.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-900">
              조건에 일치하는 응답이 없습니다.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              검색어 또는 참석 여부 필터를 변경해 보세요.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-500">
                  <th className="px-4 py-3">타임스탬프</th>
                  <th className="px-4 py-3">이름</th>
                  <th className="px-4 py-3">부서</th>
                  <th className="px-4 py-3">참석 여부</th>
                  <th className="px-4 py-3">담당자에게 남길 말</th>
                  <th className="w-16 px-4 py-3 text-right">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredResponses.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {item.timestamp}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                      {item.name}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {item.department}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {renderAttendanceCell(item.attendance)}
                    </td>
                    <td className="max-w-md px-4 py-3 text-slate-600">
                      {item.note || <span className="text-slate-400">-</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(item.id)}
                        aria-label={`${item.name} 응답 삭제`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={pendingDeleteRecord !== null}
        title="응답을 삭제할까요?"
        description={
          pendingDeleteRecord
            ? `${pendingDeleteRecord.name} (${pendingDeleteRecord.department})님의 신청 응답을 시트에서 삭제합니다. 이 작업은 되돌릴 수 없습니다.`
            : ''
        }
        confirmLabel="삭제"
        destructive
        onConfirm={() => {
          if (pendingDeleteRecord) {
            onDeleteResponse(pendingDeleteRecord.id);
            onNotify('선택한 응답을 삭제했습니다.');
          }
          setPendingDeleteId(null);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="모든 응답을 삭제할까요?"
        description={`현재 저장된 ${responses.length}건의 응답이 모두 삭제됩니다. 필요하면 먼저 CSV 내보내기로 백업해 주세요.`}
        confirmLabel="전체 삭제"
        destructive
        onConfirm={() => {
          onClearAllResponses();
          setConfirmClearOpen(false);
          onNotify('모든 응답 데이터를 삭제했습니다.');
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
