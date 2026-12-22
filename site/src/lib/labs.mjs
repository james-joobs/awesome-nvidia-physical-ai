import manifest from '../../../labs/index.json';

const files = import.meta.glob(['../../../labs/*/*.{py,sh,json,yaml,patch,js,mjs,html,css,txt}', '../../../labs/*/guidance/*.{py,yaml,txt}', '../../../labs/*/temporal/*.{py,mjs,json}', '../../../labs/*/unified/*.{py,mjs,js,json,txt}', '../../../labs/*/dense/*.{py,mjs,json}', '../../../labs/*/road/*.{py,js}', '../../../labs/*/road/highres/*.{py,js}'], {
  query: '?raw', import: 'default', eager: true,
});

export const { labs, heroTags, scenes } = manifest;
const labsById = new Map(labs.map((lab) => [lab.id, lab]));

export function findLab(id) {
  const lab = labsById.get(id);
  if (!lab) throw new Error(`No lab for ${id}`);
  return lab;
}

export function labCode({ id, code }) {
  return code.map((name) => {
    const path = `labs/${id}/${name}`;
    const source = files[`../../../${path}`];
    if (source === undefined) throw new Error(`Missing lab source ${path}`);
    return { name, path, source };
  });
}

export const labCopy = {
  en: {
    ending: {
      done: 'Finished this lab?', doneMany: 'Finished these steps?', saved: 'Saved in this browser and shown on your learning path.',
      next: 'Next lab', open: 'Open the next lab', last: 'This is the last step', complete: 'You finished this learning path',
      backTitle: 'Review “{path}”', openPath: 'Back to the learning path', nextPath: 'Next path: {path}',
      related: 'Related lab', openRelated: 'Open this lab',
      step: 'Step {n} of {total}', steps: 'Steps {a}–{b} of {total}', path: 'Learning path', advanced: 'Optional advanced lab',
    },
    action: 'Try the lab',
    back: 'Video gallery',
    tools: 'Tools used',
    run: 'Run the lab',
    code: 'Source code',
    github: 'View files on GitHub',
    evidence: 'Open the recorded result',
    index: 'All labs on GitHub',
  },
  ko: {
    ending: {
      done: '이 실습을 마쳤나요?', doneMany: '마친 단계를 표시하세요', saved: '이 브라우저에 저장되며 학습 경로에도 함께 표시됩니다.',
      next: '다음 실습', open: '다음 실습 열기', last: '마지막 단계입니다', complete: '학습 경로를 모두 마쳤습니다',
      backTitle: '{path} 돌아보기', openPath: '학습 경로로 돌아가기', nextPath: '다음 학습 경로: {path}',
      related: '관련 실습', openRelated: '이 실습 열기',
      step: '{total}단계 중 {n}단계', steps: '{total}단계 중 {a}~{b}단계', path: '학습 경로', advanced: '별도 심화 실습',
    },
    action: '실습 따라 하기',
    back: '영상 갤러리',
    tools: '사용한 도구',
    run: '실습 실행하기',
    code: '실습 소스 코드',
    github: 'GitHub에서 파일 보기',
    evidence: '촬영 당시 결과 열기',
    index: 'GitHub에서 전체 실습 보기',
  },
};
