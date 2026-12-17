export const industryRoute = 'industry-cases';
export const caseRoute = (id) => `${industryRoute}/${id}`;

export const industryFields = [
  { id: 'driving', icon: 'car', en: 'Autonomous driving', ko: '자율주행' },
  { id: 'manufacturing', icon: 'workbench', en: 'Manufacturing and logistics', ko: '제조·물류' },
  { id: 'robotics', icon: 'robot', en: 'Robotics and world models', ko: '로봇·월드 모델' },
  { id: 'engineering', icon: 'layers', en: 'Engineering and healthcare', ko: '엔지니어링·의료' },
  { id: 'field', icon: 'cube', en: 'Agriculture and construction', ko: '농업·건설' },
];

export const industryStages = {
  development: { en: 'Development announced', ko: '개발 발표' },
  integration: { en: 'Workflow published', ko: '기술 적용 공개' },
  demo: { en: 'Demonstrated', ko: '시연' },
  pilot: { en: 'Field trial', ko: '현장 시험' },
  use: { en: 'In use', ko: '현장 적용' },
  ended: { en: 'Ended', ko: '운영 종료' },
};

export const industryCopy = {
  en: {
    title: 'Industry case studies',
    description: 'See how companies test driving policies, inspect parts on the factory floor and train robots with NVIDIA Physical AI tools.',
    featured: 'Featured cases',
    allCases: 'Browse all cases',
    query: 'Search by company, tool or task',
    placeholder: 'Porsche, GR00T, optical inspection',
    field: 'Industry',
    stage: 'Deployment stage',
    allFields: 'All industries',
    allStages: 'All stages',
    clear: 'Clear',
    count: '{count} cases',
    none: 'No cases match. Try a different term or clear the filters.',
    evidence: 'Published status',
    original: 'Read the Markdown on GitHub',
    tools: 'Technologies',
    viewTool: 'Tool catalog',
    more: 'More cases in this field',
    searchCases: 'Search industry cases',
  },
  ko: {
    title: '산업 적용 사례',
    description: '기업이 NVIDIA 도구로 주행 정책을 시험하고 공장에서 부품을 검사하는 과정을 살펴보세요. 현장에 투입할 로봇을 어떻게 훈련하는지도 볼 수 있습니다.',
    featured: '대표 사례',
    allCases: '전체 사례 살펴보기',
    query: '기업·기술·작업 검색',
    placeholder: '포르쉐, GR00T, 광학 검사',
    field: '분야',
    stage: '적용 단계',
    allFields: '모든 분야',
    allStages: '모든 단계',
    clear: '초기화',
    count: '{count}건',
    none: '검색 결과가 없습니다. 검색어를 바꾸거나 필터를 초기화해 보세요.',
    evidence: '공개된 적용 단계',
    original: 'GitHub에서 Markdown 보기',
    tools: '사용 기술',
    viewTool: '도구 카탈로그',
    more: '이 분야의 다른 사례',
    searchCases: '산업 사례 검색',
  },
};
