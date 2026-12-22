import workbenchImage from '../../../assets/lessons/workbench/workbench-viewport.webp?url&no-inline';
import alpasimImage from '../../../assets/project-marks/alpasim-hdmap.webp?url&no-inline';
import cosmosImage from '../../../assets/project-marks/cosmos.png?url&no-inline';
import switchyardImage from '../../../assets/project-marks/switchyard-logo.webp?url&no-inline';
import { modelGuide, workflows } from './catalog.mjs';
import { courseRoute, frankfurtGuide, workbenchProject } from './learning.mjs';
import { clips, grids, showcaseMedia } from './showcase.mjs';
import { toolGuides } from './tool-guides.mjs';

const workbench = {
  ...workbenchProject,
  image: workbenchImage,
  tools: ['OpenUSD', 'Isaac Sim 6.2', 'Replicator'],
  kind: 'screenshot',
  en: { ...workbenchProject.en, alt: 'CAD workbench open in the Isaac Sim viewport' },
  ko: { ...workbenchProject.ko, alt: 'Isaac Sim 뷰포트에 열린 CAD 작업대' },
};
const drivingGuide = workflows.find(({ slug }) => slug === 'alpasim-closed-loop');
const driving = {
  ...drivingGuide,
  page: `workflows/${drivingGuide.slug}`,
  image: alpasimImage,
  kind: 'official',
  credit: { label: 'AlpaSim', url: 'https://github.com/NVlabs/alpasim/blob/affc2eab209fa43bdfa2f26c0f8d437922d78a68/docs/VIDEO_MODEL.md#how-it-works' },
  en: { ...drivingGuide.en, alt: 'Official AlpaSim frame with a high-definition map overlaid on a road scene' },
  ko: { ...drivingGuide.ko, alt: '도로 카메라 영상에 정밀지도를 겹친 AlpaSim 공식 예시' },
};
const frankfurt = {
  ...frankfurtGuide, image: showcaseMedia('reality-kitscenes-surround.jpg'),
  kind: 'screenshot', tools: ['KITScenes', 'LoMa', 'COLMAP', 'gsplat', 'RT-DETR'],
};

export const topicGuides = [
  {
    page: 'tools/cosmos', source: 'cosmos', image: cosmosImage, kind: 'official', fit: 'contain',
    sections: ['architecture', 'example', 'access', 'related-tools'], tools: ['Cosmos', 'Cosmos Data Factory'],
    credit: { label: 'NVIDIA Cosmos', url: 'https://github.com/NVIDIA/cosmos-framework/blob/5950e7b4ea3677b99a2de279a7ed7058b5446e42/tools/docs/images/cosmos-logo.png' },
    en: { title: 'Cosmos world models', description: 'See how video and scene conditions become inputs for generation or reasoning.', alt: 'NVIDIA Cosmos logo' },
    ko: { title: 'Cosmos 월드 모델', description: '영상과 장면 조건을 모델에 입력해 새 영상을 만들거나 장면을 해석하는 과정을 살펴봅니다.', alt: 'NVIDIA Cosmos 로고' },
  },
  {
    page: 'tools/nemo-switchyard', source: 'nemo-switchyard', image: switchyardImage, kind: 'official', fit: 'contain',
    sections: ['architecture', 'example', 'verification', 'license', 'official-sources', 'related-tools'], tools: ['NeMo Switchyard', 'NIM'],
    credit: { label: 'NVIDIA NeMo', url: 'https://github.com/NVIDIA-NeMo/Switchyard' },
    en: { title: 'Route model requests with NeMo Switchyard', description: 'Follow a request from a video analysis app to a model endpoint and see what to check before serving it.', alt: 'NeMo Switchyard project artwork' },
    ko: { title: 'NeMo Switchyard로 모델 요청 보내기', description: '영상 분석 앱에서 보낸 요청이 모델 서버에 어떻게 도착하는지 따라가며 서비스 연결에 필요한 설정을 확인합니다.', alt: 'NeMo Switchyard 공식 프로젝트 이미지' },
  },
];

function recording(id, tools, kind = 'recording') {
  const clip = [...clips, ...grids].find((item) => item.id === id);
  return { ...clip, page: `labs/${id}`, clip, image: showcaseMedia(`${id}.jpg`), tools, kind };
}

export const topics = [
  {
    slug: 'simulation', theme: 'lime', icon: 'cube', course: 'physics-engines',
    stacks: ['Isaac Sim', 'PhysX', 'Newton', 'Warp', 'SimReady'],
    resources: [[`workflows/${workflows[0].slug}`, workflows[0].en.action, workflows[0].ko.action]],
    en: { title: 'Simulation', description: 'See what changes when you swap a collider, adjust friction, or calculate forces on the GPU.' },
    ko: { title: '시뮬레이션', description: '충돌체나 마찰을 바꾸면 물체가 어디에서 멈출까요? 두 실험을 비교하고 GPU로 입자 충돌도 계산해 보세요.' },
    focus: {
      en: { title: 'Physics engines', outcome: 'Change the collision shape, friction and bounce in Isaac Sim. Compare the results of the Newton and Warp simulations.', availability: 'Recorded runs · scripts and USD scenes' },
      ko: { title: '물리 엔진·시뮬레이션', outcome: 'Isaac Sim에서 충돌체·마찰·반발력에 따른 차이를 보고, Newton과 Warp의 계산 결과도 확인합니다.', availability: '실행 영상 · 코드와 USD 장면' },
    },
    entries: [recording('newton-materials', ['Newton', 'Warp', 'Isaac Sim']), recording('physics', ['Isaac Sim', 'PhysX', 'SimReady', 'Newton']), recording('warp-particles', ['Warp', 'CUDA'])],
  },
  {
    slug: 'synthetic-data', theme: 'mint', icon: 'workbench', course: 'simulation-data',
    resources: [[`workflows/${workflows[1].slug}`, workflows[1].en.title, workflows[1].ko.title]],
    stacks: ['OpenUSD', 'Replicator', 'AIF Pipeline Samples', 'SimReady', 'fVDB Reality Capture'],
    en: { title: 'Synthetic data', description: 'Build a scene from CAD, capture color and depth, and check that the labels line up.' },
    ko: { title: '합성 데이터', description: 'CAD로 만든 장면을 촬영한 뒤 같은 프레임의 RGB 이미지와 깊이, 분할 마스크가 서로 맞는지 확인합니다.' },
    entries: [workbench, recording('scene-to-data', ['OpenUSD', 'Isaac Sim', 'Replicator']), recording('replicator-outputs', ['Replicator', 'Isaac Lab'], 'advanced')],
  },
  {
    slug: 'robotics', theme: 'lime', icon: 'robot', course: 'robot-policies',
    stacks: ['Isaac Lab', 'GR00T', 'cuRobo', 'Isaac Capture', 'AutoData'],
    resources: [[modelGuide.route, 'Compare robot foundation models', '로봇 파운데이션 모델 비교하기']],
    en: { title: 'Robotics', description: 'Check a pick-and-place policy, plan around obstacles, and replay a learned walk.' },
    ko: { title: '로보틱스', description: '로봇 팔이 큐브를 옮겼는지 판정하고 장애물을 피하는 경로를 계획합니다. 학습을 마친 로봇이 걷는 모습도 보세요.' },
    focus: {
      en: { title: 'Robotics', outcome: 'Judge a GR00T pick-and-place trial, explore obstacle avoidance, and follow a Microduck walking policy.', availability: 'Browser lab · recorded runs and code' },
      ko: { title: '로봇 학습·제어', outcome: 'GR00T의 집기 성공 여부를 판정하고, 장애물 회피 경로와 Microduck의 보행 정책을 살펴봅니다.', availability: '브라우저 실습 · 실행 영상과 코드' },
    },
    entries: [recording('gr00t-placement', ['GR00T', 'Isaac Lab-Arena']), recording('robot-motion', ['cuRobo', 'AutoData', 'GR00T', 'Newton']), recording('microduck', ['Isaac Lab', 'Newton']), recording('everyday-robots', ['Isaac Sim', 'PhysX'])],
  },
  {
    slug: 'autonomous-driving', theme: 'blue', icon: 'car', course: 'driving-evaluation',
    stacks: ['NVIDIA 3DGRUT', 'COLMAP', 'Spark', 'CARLA', 'AlpaSim', 'NuRec', 'Harmonizer', 'Alpamayo', 'AlpaGym', 'DRIVE Sim'],
    en: { title: 'Autonomous driving', description: 'Reconstruct a real road from RGB alone, orbit around a Volvo in 3D, then explore CARLA sensors, model predictions and closed-loop evaluation.' },
    ko: { title: '자율주행', description: 'RGB 사진으로 복원한 도로에서 볼보 주위를 3D로 둘러보세요. 이어서 CARLA 센서가 기록한 영상과 주행 모델의 예측을 보고 폐루프 평가 방법을 익힙니다.' },
    focus: {
      en: { title: 'Autonomous driving', outcome: 'Follow a run on one RTX 5090 from RGB photos and COLMAP camera poses to NuRec reconstruction and Harmonizer correction. Compare detections in the original photos with the path Alpamayo predicts.', availability: 'RGB only · interactive 3D · code and checks' },
      ko: { title: '자율주행', outcome: 'RTX 5090 한 장으로 RGB 사진을 처리한 과정을 따라가 보세요. COLMAP으로 카메라 위치를 구하고 NuRec으로 도로를 복원한 뒤 Harmonizer로 보정합니다. 원본에서 검출한 물체와 Alpamayo가 예측한 경로도 확인하세요.', availability: 'RGB 전용 · 3D 직접 조작 · 코드와 결과 검사' },
    },
    entries: [frankfurt, recording('nurec-rgb-reality', ['RGB only', 'NuRec', 'Harmonizer', 'Alpamayo 2 Edge']), recording('rgb-reality-view', ['RGB only', 'COLMAP', 'NVIDIA 3DGUT', 'Spark']), recording('pandaset-nurec', ['PandaSet', 'NuRec', 'Harmonizer', 'Blender']), recording('carla-ego', ['CARLA', 'Unreal Engine', 'Ego RGB']), recording('reality-view', ['NuRec', 'Harmonizer', 'Alpamayo 2 Edge', 'Isaac Sim']), driving, recording('world-driving', ['Isaac Sim', 'Alpamayo2-Edge', 'Cosmos3-Edge'])],
  },
  {
    slug: 'world-models', theme: 'blue', icon: 'layers', course: 'world-models',
    stacks: ['WorldGen', 'Lyra', 'fVDB', 'GEM-X', 'SOMA', '4DAnyone', 'MoGe-3', 'Spark / World Labs', 'Infinigen', 'Cosmos', 'Cosmos Curator', 'Cosmos Data Factory', 'Video-to-Data', 'NeMo Switchyard'],
    en: { title: 'World models', description: 'Explore 3D Gaussian scenes and generate indoor geometry. Compare both with 3D worlds and videos generated by neural models.' },
    ko: { title: '월드 모델', description: '3DGS로 복원한 공간을 둘러보고 실내 구조를 직접 만들어 보세요. 사진으로 복원한 공간과 모델이 만든 공간, 영상으로만 볼 수 있는 결과를 비교합니다.' },
    focus: {
      en: { title: '3D worlds & world models', outcome: 'Generate a 3D world with WorldGen, explore fVDB reconstruction and procedural houses, then compare Marble, Lyra and video models.', availability: 'Interactive 3DGS · Recorded experiments · generation and reconstruction separated' },
      ko: { title: '3D 세계·월드 모델', outcome: 'WorldGen으로 만든 공간과 fVDB 복원 장면을 직접 둘러보세요. 절차적 생성, Marble·Lyra, 영상 모델의 입출력도 비교합니다.', availability: '탐색 가능한 3DGS · GPU 실행 · 생성과 복원 구분' },
    },
    entries: [recording('worldgen-scenes', ['WorldGen', 'FLUX.1', 'DA-2']), recording('human-4d-gaussian', ['SOMA', 'Warp', '4D Gaussian']), recording('worldgen-isaac', ['WorldGen', 'Isaac Sim 6.2', 'PhysX']), recording('worldgen-navigation', ['WorldGen', 'Isaac Sim 6.2', 'Physics Raycast Sensor']), recording('worldgen-dynamic-navigation', ['WorldGen', 'Isaac Sim 6.2', 'Physics Raycast Sensor']), recording('spatial-reconstruction', ['fVDB', 'CARLA', 'Spark / World Labs']), recording('scene-generation', ['Infinigen', 'Blender']), recording('world-driving', ['Cosmos3-Edge', 'Alpamayo2-Edge', 'Isaac Sim']), ...topicGuides],
  },
].sort((left, right) => {
  const order = ['robotics', 'simulation', 'world-models', 'autonomous-driving', 'synthetic-data'];
  return order.indexOf(left.slug) - order.indexOf(right.slug);
}).map((topic) => ({
  ...topic,
  guides: toolGuides.filter((guide) => guide.topic === topic.slug || topic.stacks.includes(guide.en.title)),
}));

export const focusTopics = ['robotics', 'simulation', 'world-models', 'autonomous-driving']
  .map((slug) => topics.find((topic) => topic.slug === slug));

export function topicForPage(page) {
  return topics.find(({ entries, guides, resources, course }) => (course && courseRoute(course) === page) ||
    entries.some((entry) => entry.page === page) || guides.some((guide) => guide.page === page) ||
    resources?.some(([route]) => route === page));
}

export const topicsCopy = {
  en: {
    ask: 'Ask about this field', askQuestion: 'Which lab should I start with in {title}, and what will I learn?',
    nav: 'Labs', browse: 'Labs by field', all: 'All topics', topicNav: 'Browse by topic',
    intro: 'Pick a demo to see what the tool does. Open the lab for the commands, scene files and instructions for checking your result.',
    examples: 'Labs and examples', tools: 'Tools in this topic', principles: 'How these tools work', openLab: 'Open lab', openGuide: 'Read the guide',
    recording: 'Recorded run', screenshot: 'Lab capture', advanced: 'Advanced lab', official: 'Reference guide',
    officialMedia: 'Official visual', capturedMedia: 'Captured in Isaac Sim',
  },
  ko: {
    ask: '이 분야에 대해 묻기', askQuestion: '{title} 분야는 어떤 실습부터 시작하면 좋고, 무엇을 배울 수 있나요?',
    nav: '실습', browse: '분야별 실습', all: '전체 분야', topicNav: '분야 선택',
    intro: '데모를 보고 마음에 드는 예제를 고르세요. 실습 페이지에 실행 명령과 장면 파일, 결과를 확인하는 방법이 있습니다.',
    examples: '실습과 예제', tools: '이 분야의 도구', principles: '도구별 동작 원리', openLab: '실습 보기', openGuide: '가이드 보기',
    recording: '실행 영상', screenshot: '실습 화면', advanced: '심화 실습', official: '참고 가이드',
    officialMedia: '공식 이미지', capturedMedia: 'Isaac Sim 실습 화면',
  },
};
