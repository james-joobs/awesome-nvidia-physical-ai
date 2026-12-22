// The draft's text with the lines that must say the visitor came from this learning site.
// Everything else is the company site's text (scripts/sync-inquiry.mjs).
export const inquiryAddress = 'ceo@falconoon.com';

const here = {
  en: {
    from: 'I am writing from your learning site, Awesome NVIDIA Physical AI.',
    text: { includeChat: 'Include my conversation with the AI' },
    format: {
      chatSummary: 'I asked the AI on the learning site some questions and would like to follow up.',
      chat: 'CONVERSATION WITH THE AI ON THE LEARNING SITE',
    },
  },
  ko: {
    from: '학습 사이트 Awesome NVIDIA Physical AI를 보고 메일 드립니다.',
    text: { includeChat: 'AI와 나눈 대화도 넣기', editChat: '대화 내용 보기·고치기', chatLabel: 'AI와 나눈 대화' },
    format: {
      chatSummary: '학습 사이트에서 AI에게 물어본 뒤 더 여쭤보고 싶은 점이 있어 문의드립니다.',
      chat: '■ 학습 사이트에서 AI와 나눈 대화',
    },
  },
};

export function inquiryText(locale, text) {
  const own = here[locale];
  for (const key of Object.keys(own.text)) if (!(key in text)) throw new Error(`Inquiry text has no "${key}"`);
  for (const key of ['greeting', ...Object.keys(own.format)]) if (!text.format?.[key]) throw new Error(`Inquiry text has no "format.${key}"`);
  return { ...text, ...own.text, format: { ...text.format, ...own.format, greeting: `${text.format.greeting}\n${own.from}` } };
}
