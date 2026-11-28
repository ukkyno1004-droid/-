export type AttendanceStatus = '참석' | '불참' | '아직 미정';

export interface EventConfig {
  title: string;
  when: string;
  place: string;
  deadline: string;
  contact: string;
  notice: string;
  confirmationMessage: string;
}

export interface FormResponse {
  id: string;
  timestamp: string;
  name: string;
  department: string;
  attendance: AttendanceStatus;
  note: string;
}

export interface WorkspaceLinks {
  publishedUrl: string;
  editUrl: string;
  sheetUrl: string;
}

export const DEFAULT_EVENT_CONFIG: EventConfig = {
  title: "2027 봄 워크숍 '함께 걷는 하루' 참석 신청",
  when: '2027년 4월 16일(금) 09:30~16:00',
  place: '광교호수공원',
  deadline: '4월 2일(금)',
  contact: '경영지원팀 (연락처 미정)',
  notice: '실습용 폼입니다. 실제 개인정보를 적지 마세요.',
  confirmationMessage: '신청이 접수되었습니다.',
};

export const DEFAULT_GOOGLE_FORM_ID =
  '1LtsFpBeLCm0iEkitEgwE0CqmWmuPn4d9NvKcd_o07D4';

export const DEFAULT_WORKSPACE_LINKS: WorkspaceLinks = {
  publishedUrl: `https://docs.google.com/forms/d/${DEFAULT_GOOGLE_FORM_ID}/viewform`,
  editUrl: `https://docs.google.com/forms/d/${DEFAULT_GOOGLE_FORM_ID}/edit`,
  sheetUrl: '',
};

export function extractGoogleFormId(url: string): string | null {
  const match = url.match(/docs\.google\.com\/forms\/d\/(?!e\/)([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

export function getGoogleFormResponsesUrl(editUrl: string): string | null {
  const formId = extractGoogleFormId(editUrl);
  if (formId) {
    return `https://docs.google.com/forms/d/${formId}/edit#responses`;
  }
  return editUrl.trim() ? editUrl.trim() : null;
}

export const ATTENDANCE_OPTIONS: AttendanceStatus[] = ['참석', '불참', '아직 미정'];

export const CSV_HEADERS = [
  '타임스탬프',
  '이름',
  '부서',
  '참석 여부',
  '담당자에게 남길 말',
] as const;
