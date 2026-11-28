import { EventConfig } from '../types/event';

function quoteJsString(value: string): string {
  return JSON.stringify(value);
}

export function generateAppsScript(config: EventConfig): string {
  return `// 행사 정보만 바꿔서 다시 쓸 수 있습니다.
const EVENT = {
  title: ${quoteJsString(config.title)},
  when: ${quoteJsString(config.when)},
  place: ${quoteJsString(config.place)},
  deadline: ${quoteJsString(config.deadline)},
  contact: ${quoteJsString(config.contact)}
};

function createEventForm() {
  // 폼을 만들고 게시합니다.
  const form = FormApp.create(EVENT.title, true);
  form.setDescription([
    '일시: ' + EVENT.when,
    '장소: ' + EVENT.place,
    '신청 마감: ' + EVENT.deadline,
    '문의: ' + EVENT.contact,
    ${quoteJsString(config.notice)}
  ].join('\\n'));

  // 질문을 추가합니다.
  form.addTextItem().setTitle('이름').setRequired(true);
  form.addTextItem().setTitle('부서').setRequired(true);
  form.addMultipleChoiceItem().setTitle('참석 여부')
    .setChoiceValues(['참석', '불참', '아직 미정']).setRequired(true);
  form.addParagraphTextItem().setTitle('담당자에게 남길 말');
  form.setConfirmationMessage(${quoteJsString(config.confirmationMessage)});

  // 응답을 모을 시트를 만들어 연결합니다.
  const sheet = SpreadsheetApp.create(EVENT.title + ' 응답');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('신청 주소(페이지에 넣기): ' + form.getPublishedUrl());
  Logger.log('편집 주소(담당자만): ' + form.getEditUrl());
  Logger.log('응답 시트(담당자만): ' + sheet.getUrl());
}`;
}
