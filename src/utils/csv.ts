import { AttendanceStatus, CSV_HEADERS, FormResponse } from '../types/event';

export function formatKoreanTimestamp(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const period = hours < 12 ? '오전' : '오후';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;

  return `${year}. ${month}. ${day} ${period} ${hour12}:${minutes}:${seconds}`;
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r\n/g, '\n');
  if (/[",\n]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

export function buildResponsesCsv(responses: FormResponse[]): string {
  const headerLine = CSV_HEADERS.join(',');
  const rows = responses.map((item) =>
    [
      escapeCsvCell(item.timestamp),
      escapeCsvCell(item.name),
      escapeCsvCell(item.department),
      escapeCsvCell(item.attendance),
      escapeCsvCell(item.note),
    ].join(',')
  );

  return [headerLine, ...rows].join('\r\n');
}

export function downloadResponsesCsv(responses: FormResponse[], eventTitle: string): void {
  const csvContent = '\uFEFF' + buildResponsesCsv(responses);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = eventTitle.replace(/[\\/:*?"<>|]/g, '').trim() || '행사_응답';
  link.href = url;
  link.setAttribute('download', `${safeName} 응답.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function parseCsvRows(text: string): string[][] {
  const cleaned = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const char = cleaned[i];
    const nextChar = cleaned[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentCell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentCell);
      currentCell = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim() !== ''));
}

function normalizeAttendance(raw: string): AttendanceStatus {
  const trimmed = raw.trim();
  if (trimmed === '참석' || trimmed === '불참' || trimmed === '아직 미정') {
    return trimmed;
  }
  return '아직 미정';
}

export interface CsvParseResult {
  responses: FormResponse[];
  hasHeaderOnly: boolean;
  error?: string;
}

export function parseResponsesCsv(text: string): CsvParseResult {
  const rows = parseCsvRows(text);
  if (rows.length === 0) {
    return { responses: [], hasHeaderOnly: false, error: 'CSV 파일에 읽을 수 있는 데이터가 없습니다.' };
  }

  const firstRow = rows[0].map((cell) => cell.trim());
  const isExpectedHeader =
    firstRow[0] === '타임스탬프' ||
    firstRow[1] === '이름' ||
    firstRow[2] === '부서' ||
    firstRow[3] === '참석 여부';

  const dataRows = isExpectedHeader ? rows.slice(1) : rows;

  if (isExpectedHeader && dataRows.length === 0) {
    return { responses: [], hasHeaderOnly: true };
  }

  const parsed: FormResponse[] = dataRows
    .map((cols, index) => {
      const timestamp = (cols[0] ?? '').trim() || formatKoreanTimestamp();
      const name = (cols[1] ?? '').trim();
      const department = (cols[2] ?? '').trim();
      const attendance = normalizeAttendance(cols[3] ?? '');
      const note = (cols[4] ?? '').trim();

      if (!name && !department && !note) {
        return null;
      }

      return {
        id: `csv-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp,
        name: name || '(이름 없음)',
        department: department || '(부서 미기재)',
        attendance,
        note,
      };
    })
    .filter((item): item is FormResponse => item !== null);

  return { responses: parsed, hasHeaderOnly: false };
}
