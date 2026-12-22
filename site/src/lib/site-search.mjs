import { catalogSearchUrl, modelGuide, pageUrl, workflows } from './catalog.mjs';
import { industryCases } from './industry-content.mjs';
import { caseRoute } from './industry.mjs';
import { courseRoute, courses, frankfurtGuide, lessonUrl, workbenchProject } from './learning.mjs';
import { catalogEntries, researchEntries } from './markdown.mjs';
import { readingTracks } from './principles.mjs';
import { clips, grids } from './showcase.mjs';
import { editionRoute, editions } from './weekly.mjs';

export function siteSearchEntries(locale) {
  const ko = locale === 'ko';
  const localized = (item) => [item.en.title, item.ko.title, item.en.description, item.ko.description].join(' ');
  const doc = (kind, item, route, extra = '') => ({
    kind, title: item[locale].title, description: item[locale].description,
    url: lessonUrl(locale, route), search: [localized(item), route, extra].join(' '),
  });
  const frankfurt = doc('lab', frankfurtGuide, frankfurtGuide.page, '리얼리티 뷰 프랑크푸르트 RGB KITScenes');
  frankfurt.title = ko ? 'Reality View · 프랑크푸르트 RGB 실습' : 'Reality View · Frankfurt RGB lab';

  const recordings = [...grids, ...clips].map((item) => doc('lab', item, `labs/${item.id}`));
  const labs = [
    frankfurt,
    {
      kind: 'lab', title: ko ? 'Volvo 자유 시점 · 360° + 3DGS' : 'Orbit the Volvo · 360° + 3DGS',
      description: ko ? '차 밖에서 본 모습과 위에서 내려다본 모습을 비교하세요. 파노라마를 끄면 어떤 부분이 달라지나요?' : 'Switch between exterior and overhead views and compare the panorama layer.',
      search: 'KITScenes 360 RGB Reality View 볼보 조감도 파노라마 Gaussian splatting',
      url: lessonUrl(locale, 'labs/nurec-rgb-reality#frankfurt-3d'),
    },
    {
      kind: 'lab', title: ko ? '360° 도로 주행 · 카메라 6대' : '360° drive · Six cameras',
      description: ko ? '같은 순간의 고해상도 원본과 시간축 보정 전후의 화면을 비교합니다.' : 'Look around the drive and compare the views before and after temporal correction with the full-resolution panorama.',
      search: 'KITScenes 360 Reality View RGB MeanFlow panorama 파노라마 시간축 보정',
      url: lessonUrl(locale, 'labs/nurec-rgb-reality#ring'),
    },
    {
      kind: 'lab', title: ko ? '스위스 툰 도로 복원 · MeanFlow' : 'Reconstruct a street in Thun · MeanFlow',
      description: ko ? '오른쪽 카메라로 왼쪽 시점을 복원하고 실제 사진과 비교합니다.' : 'Predict the left view from stereo RGB history and check it against a real photograph.',
      search: 'DSEC Thun Switzerland stereo RGB 스위스 툰 도로 스테레오 카메라 MeanFlow Flow Matching Reality View',
      url: lessonUrl(locale, 'labs/nurec-rgb-reality#meanflow'),
    },
    ...recordings,
    doc('lab', workbenchProject, workbenchProject.page),
    ...workflows.map((item) => doc('lab', item, `workflows/${item.slug}`)),
    ...courses.map((item) => doc('lab', item, courseRoute(item.slug))),
  ];
  const principles = readingTracks.flatMap(({ read }) => read).map((item) =>
    doc('guide', item, item.route));
  const tools = catalogEntries(locale).map(({ title, roleText, search }) => ({
    kind: 'tool', title, description: roleText, search, url: catalogSearchUrl(locale, title),
  }));
  const industry = industryCases.map((item) => ({
    kind: 'industry', title: item[locale].title, description: item[locale].summary,
    search: item.search + (item.id === 'bosch-hyperion' ? ' 보쉬 보슈 Bosch' : ''),
    url: pageUrl(locale, caseRoute(item.id)),
  }));
  const research = researchEntries(locale).map(({ id, title, description, terms }) => ({
    kind: 'research', title, description, search: [title, description, terms].join(' '),
    url: lessonUrl(locale, modelGuide.route + '#' + id),
  }));
  const weekly = editions.flatMap(({ date, entries }) => entries.map((entry) => ({
    kind: 'weekly', title: entry.title, description: entry[locale].summary,
    search: [entry.title, entry.en.summary, entry.ko.summary].join(' '),
    url: lessonUrl(locale, editionRoute(date) + '#update-' + entry.id),
  })));
  return [...labs, ...industry, ...principles, ...tools, ...research, ...weekly];
}
