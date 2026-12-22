export const weeklyRoute = 'weekly';

const sources = import.meta.glob('../data/weekly/*.json', { eager: true, import: 'default' });

export const editions = Object.entries(sources).map(([path, edition]) => {
  if (!path.endsWith('/' + edition.date + '.json') || !edition.entries.length) {
    throw new Error('Invalid weekly edition: ' + path);
  }
  return edition;
}).sort((a, b) => b.date.localeCompare(a.date));

export const editionRoute = (date) => weeklyRoute + '/' + date;

export function editionDate(locale, date) {
  return new Intl.DateTimeFormat(locale === 'ko' ? 'ko-KR' : 'en-US', {
    dateStyle: 'long', timeZone: 'UTC',
  }).format(new Date(date + 'T00:00:00Z'));
}

export const weeklyCopy = {
  en: {
    nav: 'Weekly',
    title: 'Physical AI Weekly',
    intro: 'Explore recent NVIDIA Physical AI releases and research. Start with a demo, then try a related lab.',
    latest: 'Latest edition',
    archive: 'Weekly archive',
    archiveIntro: 'Choose an edition to find the demos, code, model weights and datasets we covered.',
    all: 'All',
    filter: 'Filter updates',
    kinds: { research: 'Research', model: 'Models', dataset: 'Data', repo: 'Code', release: 'Releases' },
    detail: 'How it works and what’s available',
    sources: 'Sources and access terms',
    official: 'Open the official source',
    related: 'Related lab',
    research: 'Full research archive',
    browseLabs: 'Browse labs by field',
  },
  ko: {
    nav: '위클리',
    title: '피지컬 AI 위클리',
    intro: 'NVIDIA 피지컬 AI의 새 연구와 릴리스를 모았습니다. 데모에서 동작을 확인하고 관련 실습을 따라 해 보세요.',
    latest: '최신호',
    archive: '지난 위클리',
    archiveIntro: '날짜를 고르면 그 호에서 소개한 데모와 코드, 모델 가중치, 데이터셋을 볼 수 있습니다.',
    all: '전체',
    filter: '업데이트 유형별 보기',
    kinds: { research: '연구', model: '모델', dataset: '데이터', repo: '코드', release: '릴리스' },
    detail: '동작 원리와 공개 자료',
    sources: '출처와 이용 조건',
    official: '공식 출처 열기',
    related: '관련 실습',
    research: '전체 연구 아카이브',
    browseLabs: '분야별 실습 보기',
  },
};
