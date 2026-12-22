// The draft's text with the lines that must say the visitor came from this learning site.
// Everything else is the company site's text (scripts/sync-inquiry.mjs).
import company from '../data/company.json' with { type: 'json' };

export const inquiryAddress = company.email;

const here = {
  en: {
    from: 'I am writing from your learning site, Awesome NVIDIA Physical AI.',
    text: { includeChat: 'Include my conversation with the AI', naver: 'For any other web mail, copy the draft and paste it into a new message.' },
    format: {
      chatSummary: 'I asked the AI on the learning site some questions and would like to follow up.',
      chat: 'CONVERSATION WITH THE AI ON THE LEARNING SITE',
      chatNotice: 'The answers below were written by AI.',
    },
  },
  ko: {
    from: '학습 사이트 Awesome NVIDIA Physical AI를 보고 메일 드립니다.',
    text: { includeChat: 'AI와 나눈 대화도 넣기', editChat: '대화 내용 보기·고치기', chatLabel: 'AI와 나눈 대화', naver: '네이버 메일을 쓰신다면 초안을 복사해 새 메일에 붙여 넣으세요.' },
    format: {
      chatSummary: '학습 사이트에서 AI에게 물어본 뒤 더 여쭤보고 싶은 점이 있어 문의드립니다.',
      chat: '■ 학습 사이트에서 AI와 나눈 대화',
      chatNotice: '아래 답변은 AI가 작성했습니다.',
    },
  },
};

export function inquiryText(locale, text) {
  const own = here[locale];
  for (const key of Object.keys(own.text)) if (!(key in text)) throw new Error(`Inquiry text has no "${key}"`);
  for (const key of ['greeting', ...Object.keys(own.format)]) if (!text.format?.[key]) throw new Error(`Inquiry text has no "format.${key}"`);
  return { ...text, ...own.text, format: { ...text.format, ...own.format, greeting: `${text.format.greeting}\n${own.from}` } };
}
