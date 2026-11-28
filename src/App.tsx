import { useEffect, useState } from 'react';
import { Check, Download } from 'lucide-react';
import { EventSettings } from './components/EventSettings';
import { RegistrationForm } from './components/RegistrationForm';
import { ResponseSheet } from './components/ResponseSheet';
import {
  DEFAULT_EVENT_CONFIG,
  DEFAULT_WORKSPACE_LINKS,
  EventConfig,
  FormResponse,
  WorkspaceLinks,
} from './types/event';
import { downloadResponsesCsv } from './utils/csv';

type ActiveTab = 'form' | 'responses' | 'settings';

const STORAGE_KEYS = {
  config: 'workshop_rsvp_event_config_v1',
  responses: 'workshop_rsvp_responses_v1',
  links: 'workshop_rsvp_workspace_links_v1',
} as const;

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('form');
  const [config, setConfig] = useState<EventConfig>(() =>
    loadFromStorage<EventConfig>(STORAGE_KEYS.config, DEFAULT_EVENT_CONFIG)
  );
  const [responses, setResponses] = useState<FormResponse[]>(() =>
    loadFromStorage<FormResponse[]>(STORAGE_KEYS.responses, [])
  );
  const [workspaceLinks, setWorkspaceLinks] = useState<WorkspaceLinks>(() => {
    const stored = loadFromStorage<WorkspaceLinks>(
      STORAGE_KEYS.links,
      DEFAULT_WORKSPACE_LINKS
    );
    return {
      publishedUrl: stored.publishedUrl || DEFAULT_WORKSPACE_LINKS.publishedUrl,
      editUrl: stored.editUrl || DEFAULT_WORKSPACE_LINKS.editUrl,
      sheetUrl: stored.sheetUrl || DEFAULT_WORKSPACE_LINKS.sheetUrl,
    };
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.responses,
        JSON.stringify(responses)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [responses]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.links,
        JSON.stringify(workspaceLinks)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [workspaceLinks]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleSubmitResponse = (newRecord: FormResponse) => {
    setResponses((prev) => [newRecord, ...prev]);
    setToastMessage('참석 신청이 응답 시트에 저장되었습니다.');
  };

  const handleImportResponses = (imported: FormResponse[]) => {
    setResponses((prev) => [...imported, ...prev]);
  };

  const handleDeleteResponse = (id: string) => {
    setResponses((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllResponses = () => {
    setResponses([]);
  };

  const handleResetConfig = () => {
    setConfig(DEFAULT_EVENT_CONFIG);
  };

  const handleExportCsv = () => {
    downloadResponsesCsv(responses, config.title);
    setToastMessage('응답 시트 CSV 파일을 다운로드했습니다.');
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'form', label: '신청 페이지' },
    { id: 'responses', label: '응답 시트' },
    { id: 'settings', label: '설정 및 스크립트' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('form');
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            함께 걷는 하루
          </a>

          <nav
            aria-label="주요 메뉴"
            className="flex items-center gap-6 overflow-x-auto text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 ${
                    active
                      ? 'text-emerald-800'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-emerald-700"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              CSV 내보내기
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {activeTab === 'form' && (
          <RegistrationForm
            config={config}
            workspaceLinks={workspaceLinks}
            onSubmitResponse={handleSubmitResponse}
            onNavigateResponses={() => setActiveTab('responses')}
          />
        )}

        {activeTab === 'responses' && (
          <ResponseSheet
            eventTitle={config.title}
            responses={responses}
            workspaceLinks={workspaceLinks}
            onImportResponses={handleImportResponses}
            onDeleteResponse={handleDeleteResponse}
            onClearAllResponses={handleClearAllResponses}
            onNavigateForm={() => setActiveTab('form')}
            onNotify={setToastMessage}
          />
        )}

        {activeTab === 'settings' && (
          <EventSettings
            config={config}
            workspaceLinks={workspaceLinks}
            onUpdateConfig={setConfig}
            onUpdateWorkspaceLinks={setWorkspaceLinks}
            onResetConfig={handleResetConfig}
            onNotify={setToastMessage}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <span>{config.title}</span>
          <span>문의: {config.contact}</span>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-md"
        >
          <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
