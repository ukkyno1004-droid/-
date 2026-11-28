import { FormEvent, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  Phone,
  RotateCcw,
  Table2,
} from 'lucide-react';
import {
  ATTENDANCE_OPTIONS,
  AttendanceStatus,
  EventConfig,
  FormResponse,
  WorkspaceLinks,
} from '../types/event';
import { formatKoreanTimestamp } from '../utils/csv';

interface RegistrationFormProps {
  config: EventConfig;
  workspaceLinks: WorkspaceLinks;
  onSubmitResponse: (response: FormResponse) => void;
  onNavigateResponses: () => void;
}

export function RegistrationForm({
  config,
  workspaceLinks,
  onSubmitResponse,
  onNavigateResponses,
}: RegistrationFormProps) {
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus | ''>('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    department?: string;
    attendance?: string;
  }>({});
  const [submittedRecord, setSubmittedRecord] = useState<FormResponse | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const nextErrors: {
      name?: string;
      department?: string;
      attendance?: string;
    } = {};

    if (!name.trim()) {
      nextErrors.name = '이름을 입력해 주세요.';
    }
    if (!department.trim()) {
      nextErrors.department = '소속 부서를 입력해 주세요.';
    }
    if (!attendance) {
      nextErrors.attendance = '참석 여부를 선택해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const newRecord: FormResponse = {
      id: `resp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatKoreanTimestamp(new Date()),
      name: name.trim(),
      department: department.trim(),
      attendance: attendance as AttendanceStatus,
      note: note.trim(),
    };

    onSubmitResponse(newRecord);
    setSubmittedRecord(newRecord);
    setErrors({});
  };

  const handleResetForm = () => {
    setName('');
    setDepartment('');
    setAttendance('');
    setNote('');
    setErrors({});
    setSubmittedRecord(null);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <aside className="lg:col-span-5">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-xs font-medium tracking-wide text-emerald-700">
            행사 안내
          </p>
          <h1
            className="mt-2 text-2xl font-bold tracking-tight text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            {config.title}
          </h1>

          <dl className="mt-6 divide-y divide-slate-100 border-t border-slate-100">
            <div className="flex items-start gap-3 py-3.5">
              <Calendar
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <dt className="text-xs font-medium text-slate-500">일시</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums">
                  {config.when}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3.5">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <dt className="text-xs font-medium text-slate-500">장소</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">
                  {config.place}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3.5">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <dt className="text-xs font-medium text-slate-500">신청 마감</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums">
                  {config.deadline}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 py-3.5">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <dt className="text-xs font-medium text-slate-500">문의</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">
                  {config.contact}
                </dd>
              </div>
            </div>
          </dl>

          {config.notice.trim() && (
            <div className="mt-4 flex items-start gap-2.5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <span>{config.notice}</span>
            </div>
          )}

          {(workspaceLinks.publishedUrl.trim() || workspaceLinks.editUrl.trim()) && (
            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4">
              {workspaceLinks.publishedUrl.trim() && (
                <a
                  href={workspaceLinks.publishedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-emerald-700 underline-offset-4 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Google 폼 열기
                </a>
              )}
              {workspaceLinks.editUrl.trim() && (
                <a
                  href={workspaceLinks.editUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Google 폼 편집
                </a>
              )}
            </div>
          )}
        </div>
      </aside>

      <section className="lg:col-span-7">
        {submittedRecord ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-slate-900">
              {config.confirmationMessage}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              제출한 내역이 응답 시트에 즉시 반영되었습니다.
            </p>

            <dl className="mt-6 divide-y divide-slate-100 border-y border-slate-200 text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">접수 일시</dt>
                <dd className="font-mono text-xs text-slate-900 tabular-nums">
                  {submittedRecord.timestamp}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">이름</dt>
                <dd className="font-medium text-slate-900">{submittedRecord.name}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">부서</dt>
                <dd className="font-medium text-slate-900">
                  {submittedRecord.department}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">참석 여부</dt>
                <dd className="font-medium text-slate-900">
                  {submittedRecord.attendance}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">담당자에게 남길 말</dt>
                <dd className="max-w-sm text-right text-slate-700">
                  {submittedRecord.note || '없음'}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleResetForm}
                className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                다른 응답 제출
              </button>
              <button
                type="button"
                onClick={onNavigateResponses}
                className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <Table2 className="h-4 w-4" aria-hidden="true" />
                응답 시트 확인
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">참석 신청서</h2>
                <p className="mt-1 text-xs text-slate-500">
                  * 표시는 필수 입력 항목입니다.
                </p>
              </div>
              <span className="text-xs text-slate-500">총 4개 문항</span>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-sm font-medium text-slate-900"
                >
                  이름 <span className="text-rose-600">*</span>
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="성함을 입력해 주세요"
                  aria-invalid={Boolean(errors.name)}
                  className={`mt-2 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20 ${
                    errors.name
                      ? 'border-rose-500 focus:border-rose-600'
                      : 'border-slate-300 focus:border-emerald-700'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs text-rose-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="rsvp-department"
                  className="block text-sm font-medium text-slate-900"
                >
                  부서 <span className="text-rose-600">*</span>
                </label>
                <input
                  id="rsvp-department"
                  type="text"
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    if (errors.department) {
                      setErrors((prev) => ({ ...prev, department: undefined }));
                    }
                  }}
                  placeholder="예: 경영지원팀"
                  aria-invalid={Boolean(errors.department)}
                  className={`mt-2 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20 ${
                    errors.department
                      ? 'border-rose-500 focus:border-rose-600'
                      : 'border-slate-300 focus:border-emerald-700'
                  }`}
                />
                {errors.department && (
                  <p className="mt-1.5 text-xs text-rose-600">{errors.department}</p>
                )}
              </div>

              <fieldset>
                <legend className="block text-sm font-medium text-slate-900">
                  참석 여부 <span className="text-rose-600">*</span>
                </legend>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {ATTENDANCE_OPTIONS.map((option) => {
                    const selected = attendance === option;
                    return (
                      <label
                        key={option}
                        className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          selected
                            ? 'border-emerald-700 bg-emerald-50/70 text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="attendance"
                          value={option}
                          checked={selected}
                          onChange={() => {
                            setAttendance(option);
                            if (errors.attendance) {
                              setErrors((prev) => ({ ...prev, attendance: undefined }));
                            }
                          }}
                          className="h-4 w-4 accent-emerald-700"
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
                {errors.attendance && (
                  <p className="mt-1.5 text-xs text-rose-600">{errors.attendance}</p>
                )}
              </fieldset>

              <div>
                <label
                  htmlFor="rsvp-note"
                  className="block text-sm font-medium text-slate-900"
                >
                  담당자에게 남길 말
                  <span className="ml-1.5 text-xs font-normal text-slate-500">
                    (선택)
                  </span>
                </label>
                <textarea
                  id="rsvp-note"
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="식사, 이동, 기타 전달사항이 있다면 작성해 주세요"
                  className="mt-2 block w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                />
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={handleResetForm}
                className="min-h-10 whitespace-nowrap shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                입력 지우기
              </button>
              <button
                type="submit"
                className="min-h-10 whitespace-nowrap shrink-0 rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                제출하기
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
