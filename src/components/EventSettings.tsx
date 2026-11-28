import { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, RotateCcw } from 'lucide-react';
import {
  DEFAULT_EVENT_CONFIG,
  EventConfig,
  WorkspaceLinks,
  extractGoogleFormId,
} from '../types/event';
import { generateAppsScript } from '../utils/appsScript';
import { ConfirmModal } from './ConfirmModal';

interface EventSettingsProps {
  config: EventConfig;
  workspaceLinks: WorkspaceLinks;
  onUpdateConfig: (next: EventConfig) => void;
  onUpdateWorkspaceLinks: (next: WorkspaceLinks) => void;
  onResetConfig: () => void;
  onNotify: (message: string) => void;
}

export function EventSettings({
  config,
  workspaceLinks,
  onUpdateConfig,
  onUpdateWorkspaceLinks,
  onResetConfig,
  onNotify,
}: EventSettingsProps) {
  const [copied, setCopied] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const generatedScript = useMemo(() => generateAppsScript(config), [config]);

  const isDefaultConfig =
    config.title === DEFAULT_EVENT_CONFIG.title &&
    config.when === DEFAULT_EVENT_CONFIG.when &&
    config.place === DEFAULT_EVENT_CONFIG.place &&
    config.deadline === DEFAULT_EVENT_CONFIG.deadline &&
    config.contact === DEFAULT_EVENT_CONFIG.contact &&
    config.notice === DEFAULT_EVENT_CONFIG.notice &&
    config.confirmationMessage === DEFAULT_EVENT_CONFIG.confirmationMessage;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedScript);
      setCopied(true);
      onNotify('Google Apps Script 코드를 클립보드에 복사했습니다.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('클립보드 복사에 실패했습니다. 코드를 직접 선택해 복사해 주세요.');
    }
  };

  const handleDownloadScript = () => {
    const blob = new Blob([generatedScript], {
      type: 'text/plain;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'createEventForm.gs');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('createEventForm.gs 파일을 다운로드했습니다.');
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <section className="space-y-6 lg:col-span-5">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">행사 정보 설정</h2>
              <p className="mt-1 text-xs text-slate-500">
                수정하면 신청 페이지와 Apps Script 코드가 함께 반영됩니다.
              </p>
            </div>
            {!isDefaultConfig && (
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                기본값 복원
              </button>
            )}
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="cfg-title"
                className="block text-xs font-medium text-slate-700"
              >
                행사명 (폼 제목)
              </label>
              <input
                id="cfg-title"
                type="text"
                value={config.title}
                onChange={(e) =>
                  onUpdateConfig({ ...config, title: e.target.value })
                }
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-when"
                className="block text-xs font-medium text-slate-700"
              >
                일시
              </label>
              <input
                id="cfg-when"
                type="text"
                value={config.when}
                onChange={(e) =>
                  onUpdateConfig({ ...config, when: e.target.value })
                }
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-place"
                className="block text-xs font-medium text-slate-700"
              >
                장소
              </label>
              <input
                id="cfg-place"
                type="text"
                value={config.place}
                onChange={(e) =>
                  onUpdateConfig({ ...config, place: e.target.value })
                }
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cfg-deadline"
                  className="block text-xs font-medium text-slate-700"
                >
                  신청 마감
                </label>
                <input
                  id="cfg-deadline"
                  type="text"
                  value={config.deadline}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, deadline: e.target.value })
                  }
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                />
              </div>
              <div>
                <label
                  htmlFor="cfg-contact"
                  className="block text-xs font-medium text-slate-700"
                >
                  문의처
                </label>
                <input
                  id="cfg-contact"
                  type="text"
                  value={config.contact}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, contact: e.target.value })
                  }
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cfg-notice"
                className="block text-xs font-medium text-slate-700"
              >
                안내 문구
              </label>
              <input
                id="cfg-notice"
                type="text"
                value={config.notice}
                onChange={(e) =>
                  onUpdateConfig({ ...config, notice: e.target.value })
                }
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-confirmation"
                className="block text-xs font-medium text-slate-700"
              >
                제출 완료 메시지
              </label>
              <input
                id="cfg-confirmation"
                type="text"
                value={config.confirmationMessage}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    confirmationMessage: e.target.value,
                  })
                }
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700/20"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-semibold text-slate-900">
            Google 폼 · 시트 주소 메모
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Apps Script 실행 로그에 출력된 3가지 주소를 저장해 두고 바로 열 수 있습니다.
          </p>

          <div className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="link-published"
                className="block text-xs font-medium text-slate-700"
              >
                신청 주소 (페이지에 넣기)
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="link-published"
                  type="url"
                  value={workspaceLinks.publishedUrl}
                  onChange={(e) =>
                    onUpdateWorkspaceLinks({
                      ...workspaceLinks,
                      publishedUrl: e.target.value,
                    })
                  }
                  placeholder="https://docs.google.com/forms/d/e/..."
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
                />
                {workspaceLinks.publishedUrl.trim() && (
                  <a
                    href={workspaceLinks.publishedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="신청 주소 열기"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="link-edit"
                  className="block text-xs font-medium text-slate-700"
                >
                  편집 주소 (담당자만)
                </label>
                {extractGoogleFormId(workspaceLinks.editUrl) && (
                  <span className="font-mono text-[11px] text-slate-500">
                    ID: {extractGoogleFormId(workspaceLinks.editUrl)}
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="link-edit"
                  type="url"
                  value={workspaceLinks.editUrl}
                  onChange={(e) => {
                    const nextEditUrl = e.target.value;
                    const extractedId = extractGoogleFormId(nextEditUrl);
                    const nextPublished =
                      extractedId &&
                      (!workspaceLinks.publishedUrl.trim() ||
                        workspaceLinks.publishedUrl.includes('/viewform'))
                        ? `https://docs.google.com/forms/d/${extractedId}/viewform`
                        : workspaceLinks.publishedUrl;
                    onUpdateWorkspaceLinks({
                      ...workspaceLinks,
                      editUrl: nextEditUrl,
                      publishedUrl: nextPublished,
                    });
                  }}
                  placeholder="https://docs.google.com/forms/d/.../edit"
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
                />
                {workspaceLinks.editUrl.trim() && (
                  <a
                    href={workspaceLinks.editUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="편집 주소 열기"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="link-sheet"
                className="block text-xs font-medium text-slate-700"
              >
                응답 시트 (담당자만)
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  id="link-sheet"
                  type="url"
                  value={workspaceLinks.sheetUrl}
                  onChange={(e) =>
                    onUpdateWorkspaceLinks({
                      ...workspaceLinks,
                      sheetUrl: e.target.value,
                    })
                  }
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
                />
                {workspaceLinks.sheetUrl.trim() && (
                  <a
                    href={workspaceLinks.sheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="응답 시트 열기"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lg:col-span-7">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Google Apps Script 코드
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Google Drive에서 새 스크립트 프로젝트를 만들고 아래 코드를 붙여넣어 실행하세요.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadScript}
                className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .gs 저장
              </button>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? '복사됨' : '코드 복사'}
              </button>
            </div>
          </div>

          <pre className="overflow-x-auto bg-slate-950 p-6 font-mono text-[13px] leading-relaxed text-slate-100">
            <code>{generatedScript}</code>
          </pre>

          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
            <h3 className="text-xs font-semibold text-slate-800">실행 순서</h3>
            <ol className="mt-2 list-inside list-decimal space-y-1 text-xs leading-relaxed text-slate-600">
              <li>
                <a
                  href="https://script.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald-700 underline-offset-2 hover:underline"
                >
                  script.google.com
                </a>
                에서 새 프로젝트를 열고 위 코드를 붙여넣습니다.
              </li>
              <li>
                상단 함수 목록에서 <code className="font-mono text-slate-800">createEventForm</code>을 선택하고 실행 버튼을 누릅니다.
              </li>
              <li>
                하단 실행 로그에 출력된 신청 주소, 편집 주소, 응답 시트 주소를 복사해 왼쪽 메모 영역에 저장합니다.
              </li>
            </ol>
          </div>
        </div>
      </section>

      <ConfirmModal
        isOpen={confirmResetOpen}
        title="행사 정보를 기본값으로 복원할까요?"
        description="수정한 행사명, 일시, 장소, 마감일, 문의처가 처음 설정된 2027 봄 워크숍 기본값으로 되돌아갑니다."
        confirmLabel="복원"
        onConfirm={() => {
          onResetConfig();
          setConfirmResetOpen(false);
          onNotify('행사 정보를 기본값으로 복원했습니다.');
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
