// What each lab asks for, checked against docs/*/labs, labs/<id> and the tutor steps.
// `start` is the least that gets a visitor going; the rest is what the whole lab takes. Only
// hardware the guides state is named: `tested` is the machine they ran on, not a minimum.
const starts = {
  browser: { en: 'Starts in the browser', ko: '브라우저에서 시작' },
  // These labs need a GPU to run, but their saved results can be checked on any computer.
  record: { en: 'Check saved results with Python', ko: '저장된 결과는 Python으로 확인' },
  recordFfmpeg: { en: 'Check saved results with Python and FFmpeg', ko: '저장된 결과는 Python과 FFmpeg로 확인' },
  pythonFfmpeg: { en: 'Starts with Python and FFmpeg', ko: 'Python과 FFmpeg로 시작' },
};
const rtx5090 = ['Linux', 'RTX 5090 32GB'];
const isaac62 = ['Linux', 'NVIDIA GPU', 'Isaac Sim 6.2'];

export const labNeeds = {
  'carla-ego': { start: 'record', needs: ['Linux', 'NVIDIA GPU', 'Docker'] },
  'everyday-robots': { start: 'pythonFfmpeg', needs: ['RTX GPU', 'Isaac Sim'] },
  'gr00t-placement': { start: 'browser', needs: ['Linux', 'RTX GPU', 'Isaac Lab-Arena'] },
  'heat-operator': { start: 'record', tested: ['Linux', 'NVIDIA GB10'] },
  microduck: { start: 'record', needs: ['RTX GPU', 'Isaac Lab'] },
  'nedo-optimizer': { cpu: ['Python 3.12'] },
  'newton-materials': { start: 'record', needs: ['Linux', 'NVIDIA GPU', 'Newton', 'Isaac Sim'] },
  'nurec-rgb-reality': { start: 'browser', tested: rtx5090 },
  'pandaset-nurec': { start: 'record', tested: rtx5090 },
  physics: { needs: ['RTX GPU', 'Isaac Sim 6.1'] },
  'reality-view': { start: 'record', tested: [...rtx5090, 'Isaac Sim 6.1'] },
  'replicator-outputs': { start: 'record', needs: ['RTX GPU', 'Isaac Sim 6.1', 'Isaac Lab'] },
  'rgb-reality-view': { start: 'browser', tested: rtx5090 },
  'robot-motion': { needs: ['RTX GPU', 'Isaac Sim', 'cuRobo'] },
  'scene-generation': { cpu: ['Python 3.11', 'FFmpeg'] },
  'scene-to-data': { cpu: ['Python 3.12'] },
  'spatial-reconstruction': { start: 'browser', tested: ['Linux', 'RTX 5090'] },
  'warp-particles': { needs: ['Linux', 'NVIDIA GPU'] },
  'steel-solver': { cpu: ['Python 3.12'] },
  'world-driving': { start: 'recordFfmpeg', tested: [...rtx5090, 'Isaac Sim 6.1'] },
  'worldgen-dynamic-navigation': { start: 'record', needs: isaac62 },
  'worldgen-isaac': { start: 'record', needs: isaac62 },
  'worldgen-navigation': { start: 'record', needs: isaac62 },
  'worldgen-scenes': { start: 'browser', tested: rtx5090 },
  // Labs without a tutor.
  'workbench-capstone': { start: 'browser', needs: ['RTX GPU', 'Isaac Sim 6.2'] },
};

/** One short line, such as "Starts in the browser; full run needs Linux, RTX GPU". Null for pages that are not labs. */
export function labNeed(locale, id) {
  const need = labNeeds[id];
  if (!need) return null;
  const { start, needs, tested, cpu } = need;
  const ko = locale === 'ko';
  const list = (needs ?? tested ?? cpu).join(ko ? '·' : ', ');
  if (cpu) return ko ? `GPU 없이 가능, ${list} 필요` : `No GPU needed; uses ${list}`;
  if (!start) return ko ? `${list} 필요` : `Needs ${list}`;
  const full = ko ? `전체 실행${tested ? `은 ${list}에서 검증` : `에는 ${list} 필요`}` : `full run ${tested ? 'tested on' : 'needs'} ${list}`;
  return `${starts[start][locale]}${ko ? ', ' : '; '}${full}`;
}
