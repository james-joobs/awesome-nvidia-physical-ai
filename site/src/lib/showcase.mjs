import { pageUrl } from './catalog.mjs';

export function showcaseMedia(file) {
  return `${pageUrl('en')}showcase/${file}`;
}

export const pandasetCredit = {
  source: 'PandaSet: Scale AI / Hesai', url: showcaseMedia('reality-joint-geometry/ATTRIBUTION.txt'),
  en: 'Sources and licenses', ko: '출처·라이선스',
};

export const showcaseCopy = {
  en: {
    nav: 'Videos',
    homeAlt: 'Sixteen scenes recorded in Isaac Sim, with GR00T putting a cube in a bowl in the first tile',
    homeAction: 'Watch 16 Isaac Sim scenes',
    title: 'Physical AI in motion',
    intro: 'Pick a recording and open its lab to run the same experiment with the example code.',
    overview: '16 scenes',
    featured: '16 scenes from the Isaac Sim GUI',
    featuredDetail: 'In the top-left tile, GR00T places the cube in the bowl. In the next tile, the gripper loses the cube during an earlier attempt.',
    scenes: 'All 16 scenes in screen order',
    grids: 'Compare by topic',
    clips: 'Watch one result',
    play: 'Play',
    open: 'Open MP4',
    guide: 'Read the guide',
    source: 'Scene and tool credits',
    editNote: 'Each scene links to its lab and lists the tools used.',
  },
  ko: {
    nav: '영상',
    homeAlt: 'Isaac Sim에서 녹화한 16개 장면. 첫 칸에서 GR00T가 큐브를 그릇에 놓습니다.',
    homeAction: 'Isaac Sim 16개 장면 보기',
    title: '영상으로 보는 피지컬 AI',
    intro: '관심 있는 영상을 고르고 실습 페이지를 열어 예제 코드로 같은 실험을 해 보세요.',
    overview: '16개 장면',
    featured: 'Isaac Sim GUI로 찍은 16개 장면',
    featuredDetail: '왼쪽 위 칸에서는 GR00T가 큐브를 그릇에 놓습니다. 바로 옆 칸에서 그리퍼가 큐브를 놓쳤던 이전 시도와 비교해 보세요.',
    scenes: '화면 순서대로 16개 장면 보기',
    grids: '주제별로 비교하기',
    clips: '실험 하나씩 보기',
    play: '재생',
    open: 'MP4 열기',
    guide: '가이드 보기',
    source: '장면과 도구 출처',
    editNote: '각 장면의 순서와 사용 도구를 아래에서 확인할 수 있습니다.',
  },
};

export const featured = { id: 'isaac-sim-grid', duration: '0:09', width: 1200, height: 676 };

export const grids = [
  {
    id: 'robot-motion', duration: '0:09', width: 768, height: 432, route: 'models/selection',
    en: { title: 'Robot motion', description: 'Watch GR00T place a cube and cuRobo plan a detour. AutoData replays generated demonstrations, and Microduck walks in Newton using a trained policy.' },
    ko: { title: '로봇은 어떻게 움직일까', description: 'GR00T가 큐브를 옮기고 cuRobo가 장애물을 피해 경로를 짭니다. AutoData로 만든 시연도 재생해 보세요. Microduck은 Isaac Lab에서 학습한 보행 정책으로 Newton에서 걷습니다.' },
  },
  {
    id: 'physics', duration: '0:09', width: 768, height: 432, route: 'workflows/isaac-sim-first-cube',
    en: { title: 'Physics you can see', description: 'Colliders change where objects stop. Friction changes how far they slide, and restitution changes how high they bounce.' },
    ko: { title: '눈으로 확인하는 물리', description: '충돌체를 바꾸면 물체가 멈추는 높이가 달라집니다. 마찰은 미끄러지는 거리, 반발계수는 튀어 오르는 높이를 바꿉니다.' },
  },
  {
    id: 'scene-to-data', duration: '0:09', width: 768, height: 432, route: 'workflows/workbench-cad-to-isaac-sim',
    en: { title: 'From a scene to sensor data', description: 'Load the workbench from CAD and vary the camera setup in Replicator. Inspect the RGB frames, depth maps and labels, then look at the reconstructed point cloud.' },
    ko: { title: '작업대에서 센서 데이터까지', description: 'CAD로 만든 작업대를 불러와 Replicator에서 촬영 조건을 바꿉니다. RGB 이미지와 깊이, 라벨을 확인하고 복원한 점군도 살펴보세요.' },
  },
  {
    id: 'everyday-robots', duration: '0:09', width: 768, height: 432, route: 'workflows/workbench-cad-to-isaac-sim',
    en: { title: 'Experiments around a desk', description: 'An alarm rolls away, a snack drawer responds to a card, a cleanup rule puts a mouse in the bin, and a cart tests aisle widths.' },
    ko: { title: '책상 주변에서 해 본 실험', description: '도망가는 알람, 카드를 인식하는 과자 서랍, 마우스까지 치우는 정리 규칙, 통로 폭을 비교하는 카트를 담았습니다.' },
  },
];

export const clips = [
  {
    id: 'nurec-rgb-reality', duration: '0:30', width: 1920, height: 1080,
    media: { en: 'nurec-adaptive-live.en', ko: 'nurec-adaptive-live.ko' },
    en: { title: 'Reality View: explore a road reconstructed from RGB', description: 'Explore a PandaSet road in 3D and open the photos from the same instant. Compare the surface details that DA3, Aether and NuRec recover and inspect the path Alpamayo predicts.' },
    ko: { title: 'Reality View: RGB로 복원한 도로 둘러보기', description: 'PandaSet 도로를 돌려 보고 같은 시각의 RGB 사진을 열어 보세요. 비교 뷰어에서는 DA3·Aether·NuRec이 채운 도로와 건물 표면도 살펴볼 수 있습니다.' },
  },
  {
    id: 'rgb-reality-view', duration: '0:25', width: 1280, height: 720,
    media: { en: 'rgb-perception.en', ko: 'rgb-perception.ko' },
    en: { title: 'Standalone 3DGUT comparison: RGB reconstruction and perception', description: 'Turn real camera images into a 3DGUT scene and inspect cars, people and their estimated 3D positions.' },
    ko: { title: '독립 실행형 3DGUT 비교: RGB 복원·객체 인식', description: '볼보 주위로 시점을 옮겨 보세요. 3DGUT로 복원한 도로에서 원본 사진 속 차와 사람의 위치를 어떻게 추정했는지 볼 수 있습니다.' },
  },
  {
    id: 'pandaset-nurec', duration: '0:15', width: 1024, height: 576,
    media: { en: 'pandaset-nurec.en', ko: 'pandaset-nurec.ko' },
    en: { title: 'RGB + LiDAR reference: NuRec and Harmonizer', description: 'Explore a road reconstructed in NuRec from PandaSet RGB and LiDAR data. Look at vehicle outlines and the road surface before and after Harmonizer.' },
    ko: { title: 'RGB + LiDAR 비교 실험: NuRec·Harmonizer', description: '같은 도로를 다른 높이에서 보세요. PandaSet의 RGB와 LiDAR로 복원한 장면에서 Harmonizer 적용 전후의 도로 표면과 차량 윤곽을 비교합니다.' },
  },
  {
    id: 'reality-view', duration: '0:20', width: 1280, height: 720,
    media: { en: 'reality-view.en', ko: 'reality-view.ko' },
    en: { title: 'Synthetic road test: neural views and a predicted route', description: 'Look down on a simulated road. Compare the NuRec render with the image Harmonizer produces, then overlay the path Alpamayo predicts.' },
    ko: { title: '합성 도로로 확인하는 NuRec·Alpamayo 연결', description: '직접 만든 도로를 위에서 내려다보세요. NuRec 원본과 Harmonizer 보정 화면을 비교하고, Alpamayo의 예측 경로를 그 위에 표시합니다.' },
  },
  {
    id: 'worldgen-scenes', duration: '0:20', width: 960, height: 540,
    en: { title: 'Generate and explore a world from text or an image', description: 'Generate a robotics lab, living room and forest trail, then explore them in 3D.' },
    ko: { title: '글과 이미지로 만든 3D 공간 둘러보기', description: '같은 실험실을 출입구와 작업대 쪽에서 보세요. 글로 만든 실험실과 이미지에서 확장한 거실, 생성한 숲길을 브라우저에서 돌려 볼 수 있습니다.' },
  },
  {
    id: 'worldgen-dynamic-navigation', duration: '0:36', width: 960, height: 540,
    media: { ko: 'worldgen-dynamic-navigation-ko' },
    en: { title: 'When an obstacle moves, the map must change too', description: 'A moving gate blocks the robot’s path. Watch it stop, update the map with new range measurements and find a way through.' },
    ko: { title: '움직이는 장애물에 멈추고 다시 출발하기', description: '차단벽 앞에서 바퀴가 멈추는 순간을 보세요. 센서가 열린 통로를 다시 확인하면 로봇이 새 경로를 찾아 출발합니다.' },
  },
  {
    id: 'worldgen-navigation', duration: '0:26', width: 960, height: 540,
    media: { ko: 'worldgen-navigation-ko' },
    en: { title: 'Fixed waypoints or a route from sensor scans?', description: 'Compare fixed waypoints with sensor-guided obstacle avoidance in a generated laboratory.' },
    ko: { title: '정해 둔 경유점과 센서로 찾은 경로 비교', description: '상자를 통로 반대편으로 옮기면 로봇은 어느 쪽으로 돌까요? 경유점을 그대로 따른 주행과 센서로 다시 경로를 찾은 주행을 비교합니다.' },
  },
  {
    id: 'worldgen-isaac', duration: '0:25', width: 960, height: 540,
    en: { title: 'Drive inside the generated WorldGen laboratory', description: 'Bring the WorldGen lab into Isaac Sim. Watch the robot recover from a blocked path and follow a set of waypoints.' },
    ko: { title: 'WorldGen 실험실에서 로봇 움직이기', description: '실험실 벽 앞에서 로봇이 어디에 멈추는지 보세요. WorldGen으로 만든 장면을 Isaac Sim에 가져와 크기와 충돌체를 확인한 뒤 주행합니다.' },
  },
  {
    id: 'spatial-reconstruction', duration: '0:16', width: 640, height: 360,
    en: { title: 'Explore a plaza reconstructed with 3DGS', description: 'Move behind the fountain in your browser. The scene comes from CARLA camera views reconstructed with fVDB. The video shows the full model along a new camera path.' },
    ko: { title: '3DGS로 복원한 광장 둘러보기', description: '분수 뒤로 카메라를 옮겨 보세요. CARLA에서 찍은 사진을 fVDB로 복원했고, 브라우저에서 시점을 바꾸거나 전체 모델의 렌더링 영상을 볼 수 있습니다.' },
  },
  {
    id: 'carla-ego', duration: '0:16', width: 1280, height: 720,
    en: { title: 'Four environments from the driver’s seat', description: 'How clearly can you see the car ahead in rain or fog? Compare four views from the driver’s seat as CARLA Traffic Manager controls the car.' },
    ko: { title: '운전자 시점으로 보는 네 도로 환경', description: '비 오는 교차로와 안개 낀 고속도로에서 앞차와 차선이 얼마나 잘 보이는지 운전자 시점으로 확인하세요. 도심과 해 질 무렵 주택가도 함께 볼 수 있습니다.' },
  },
  {
    id: 'scene-generation', duration: '0:06', width: 640, height: 360,
    en: { title: 'Walk through a procedurally generated house', description: 'Generate a furnished house with Infinigen and render a camera tour in Blender.' },
    ko: { title: '새로 생성한 집 안 둘러보기', description: '카메라가 소파를 지나 옆방으로 이동합니다. Infinigen으로 방과 가구를 배치한 뒤 Blender에서 이 경로를 따라 실내를 렌더링했습니다.' },
  },
  {
    id: 'world-driving', duration: '0:14', width: 960, height: 540, guide: 'cosmos',
    en: { title: 'World generation and driving-model outputs', description: 'Compare a Cosmos video generated from a camera path with a replay of Alpamayo’s predicted trajectory in Isaac Sim.' },
    ko: { title: '월드 모델 생성과 주행 모델의 출력', description: 'Cosmos가 사진 한 장으로 만든 카메라 이동 영상과 Alpamayo가 교차로 영상에서 예측한 차량 경로를 나란히 보세요.' },
  },
  {
    id: 'heat-operator', duration: '0:12', width: 960, height: 540, guide: 'physicsnemo',
    en: { title: 'Can AI replace a solver? Check it on a heated part', description: 'A cut moves through three parts. Compare the solver with two networks: one saw a single pair of materials in training, the other saw many.' },
    ko: { title: 'AI가 해석을 대신할 수 있을까? 부품 온도로 확인하기', description: '부품 세 개의 단면을 차례로 훑습니다. 한 가지 소재 조합만 배운 모델과 여러 조합을 배운 모델이 기존 해석과 얼마나 다른지 비교해 보세요.' },
  },
  {
    id: 'steel-solver', duration: '0:11', width: 960, height: 540, guide: 'newton',
    en: { title: 'Is the Steel solver really faster? Measure it in Newton', description: 'Five light boxes hold a 100 kg box. See which solver settings keep the tower standing, then compare speed and error.' },
    ko: { title: 'Steel 솔버는 정말 더 빠를까? Newton에서 직접 재 보기', description: '가벼운 상자 다섯 개 위에 100kg 상자를 올립니다. 어떤 설정에서 탑이 버티는지 보고 속도와 오차를 비교해 보세요.' },
  },
  {
    id: 'nedo-optimizer', duration: '0:13', width: 960, height: 540, guide: 'newton',
    en: { title: 'Solve cloth and soft bodies with a learned optimizer', description: 'Five sheets of cloth fall on a turning ball. Then compare three beams: how close does each get to the exact answer with 5, 15 and 30 iterations?' },
    ko: { title: '학습된 최적화기로 천과 말랑한 물체 풀어 보기', description: '천 다섯 장이 돌아가는 공 위로 떨어집니다. 이어서 5회, 15회, 30회 반복한 막대가 정확한 답에 얼마나 가까워지는지 비교해 보세요.' },
  },
  {
    id: 'newton-materials', duration: '0:24', width: 960, height: 540, guide: 'newton',
    en: { title: 'Cloth and cables in Newton', description: 'Compare how a piece of cloth folds under Newton’s XPBD and VBD solvers. Replay the cloth and twisting cable simulations in Isaac Sim.' },
    ko: { title: 'Newton으로 천과 케이블 움직여 보기', description: '천이 바닥에 닿는 모습과 케이블이 꼬이는 모습을 보세요. Newton이 계산한 결과를 Isaac Sim에서 재생합니다.' },
  },
  {
    id: 'gr00t-placement', duration: '0:21', width: 768, height: 432, guide: 'groot-model',
    en: { title: 'GR00T puts the cube in the bowl', description: 'Watch where the cube lands when the gripper opens. Decide whether the robot succeeded, then check your answer against the trial log.' },
    ko: { title: 'GR00T가 큐브를 그릇에 놓기까지', description: '그리퍼가 열리는 순간 큐브가 어디로 떨어지나요? 성공인지 실패인지 고른 뒤 실행 기록에 남은 판정과 비교하세요.' },
  },
  {
    id: 'replicator-outputs', duration: '0:07', width: 768, height: 198, guide: 'replicator',
    en: { title: 'Three outputs from one camera', description: 'Inspect RGB, camera-plane depth, and semantic masks from 12 captured frames.' },
    ko: { title: '카메라 한 대에서 나온 세 가지 데이터', description: '큐브가 떨어지는 순간을 RGB·깊이·분할 마스크에서 찾아보세요. 카메라 한 대로 12프레임을 촬영해 프레임마다 세 가지 데이터를 함께 저장했습니다.' },
  },
  {
    id: 'microduck', duration: '0:11', width: 768, height: 432, guide: 'microduck',
    en: { title: 'Microduck walks in Newton', description: 'Watch Microduck shift its weight from foot to foot in Newton. Its walking policy was trained in Isaac Lab.' },
    ko: { title: 'Newton에서 걷는 Microduck', description: 'Microduck의 발이 번갈아 바닥을 딛는 모습을 보세요. Isaac Lab에서 학습한 보행 정책을 Newton에서 실행합니다.' },
  },
  {
    id: 'warp-particles', duration: '0:17', width: 768, height: 432, guide: 'nvidia-warp',
    en: { title: 'Particles collide in Warp', description: 'Watch the particles pile up and spread across the floor. Warp simulates all 65,536 particles on the GPU. The viewer draws one in four.' },
    ko: { title: 'Warp로 입자 충돌 계산하기', description: '입자가 바닥에 쌓이고 옆으로 퍼지는 모습을 보세요. Warp는 GPU에서 입자 65,536개를 계산하고, 화면에는 네 개당 한 개만 그립니다.' },
  },
];

// Extra runs share an existing lab and its reading order.
export const labMediaFiles = {
  'site/public/showcase/reality-road-novel.mp4': 'reality-road-novel.mp4',
  'site/public/showcase/reality-dense.en.mp4': 'reality-dense.en.mp4',
  'site/public/showcase/reality-dense.ko.mp4': 'reality-dense.ko.mp4',
  'labs/nurec-rgb-reality/evidence/unified/interaction.en.mp4': 'reality-joint.en.mp4',
  'labs/nurec-rgb-reality/evidence/unified/interaction.ko.mp4': 'reality-joint.ko.mp4',
  'labs/nurec-rgb-reality/evidence/unified/generation.en.mp4': 'reality-aether-generation.en.mp4',
  'labs/nurec-rgb-reality/evidence/unified/generation.ko.mp4': 'reality-aether-generation.ko.mp4',
  'labs/nurec-rgb-reality/evidence/adaptive/interaction.en.mp4': 'nurec-adaptive-live.en.mp4',
  'labs/nurec-rgb-reality/evidence/adaptive/interaction.ko.mp4': 'nurec-adaptive-live.ko.mp4',
  'labs/nurec-rgb-reality/evidence/adaptive/browser.en.mp4': 'nurec-browser-preview.en.mp4',
  'labs/nurec-rgb-reality/evidence/adaptive/browser.ko.mp4': 'nurec-browser-preview.ko.mp4',
  'labs/nurec-rgb-reality/evidence/adaptive/quality.en.mp4': 'nurec-adaptive-quality.en.mp4',
  'labs/nurec-rgb-reality/evidence/adaptive/quality.ko.mp4': 'nurec-adaptive-quality.ko.mp4',
  'labs/nurec-rgb-reality/evidence/speed/interaction.en.mp4': 'nurec-speed-live.en.mp4',
  'labs/nurec-rgb-reality/evidence/speed/interaction.ko.mp4': 'nurec-speed-live.ko.mp4',
  'labs/nurec-rgb-reality/evidence/speed/quality.en.mp4': 'nurec-speed-quality.en.mp4',
  'labs/nurec-rgb-reality/evidence/speed/quality.ko.mp4': 'nurec-speed-quality.ko.mp4',
  'labs/nurec-rgb-reality/evidence/temporal/comparison.en.mp4': 'nurec-temporal.en.mp4',
  'labs/nurec-rgb-reality/evidence/temporal/comparison.ko.mp4': 'nurec-temporal.ko.mp4',
  'labs/nurec-rgb-reality/evidence/temporal/interaction.en.mp4': 'nurec-temporal-live.en.mp4',
  'labs/nurec-rgb-reality/evidence/temporal/interaction.ko.mp4': 'nurec-temporal-live.ko.mp4',
  'labs/nurec-rgb-reality/evidence/guidance/native-comparison.en.mp4': 'nurec-guidance.en.mp4',
  'labs/nurec-rgb-reality/evidence/guidance/native-comparison.ko.mp4': 'nurec-guidance.ko.mp4',
  'labs/nurec-rgb-reality/evidence/guidance/interaction.en.mp4': 'nurec-guided-interaction.en.mp4',
  'labs/nurec-rgb-reality/evidence/guidance/interaction.ko.mp4': 'nurec-guided-interaction.ko.mp4',
  'labs/nurec-rgb-reality/evidence/nurec-overview.en.mp4': 'nurec-overview.en.mp4',
  'labs/nurec-rgb-reality/evidence/nurec-overview.ko.mp4': 'nurec-overview.ko.mp4',
  'labs/nurec-rgb-reality/evidence/nurec-rgb-reality.en.mp4': 'nurec-rgb-reality.en.mp4',
  'labs/nurec-rgb-reality/evidence/nurec-rgb-reality.ko.mp4': 'nurec-rgb-reality.ko.mp4',
  'labs/nurec-rgb-reality/evidence/nurec-harmonizer.en.mp4': 'nurec-harmonizer.en.mp4',
  'labs/nurec-rgb-reality/evidence/nurec-harmonizer.ko.mp4': 'nurec-harmonizer.ko.mp4',
  'labs/rgb-reality-view/evidence/rgb-perception.en.mp4': 'rgb-perception.en.mp4',
  'labs/rgb-reality-view/evidence/rgb-perception.ko.mp4': 'rgb-perception.ko.mp4',
  'labs/rgb-reality-view/evidence/rgb-reality-view.en.mp4': 'rgb-reality-view.en.mp4',
  'labs/rgb-reality-view/evidence/rgb-reality-view.ko.mp4': 'rgb-reality-view.ko.mp4',
  'labs/pandaset-nurec/evidence/pandaset-nurec.en.mp4': 'pandaset-nurec.en.mp4',
  'labs/pandaset-nurec/evidence/pandaset-nurec.ko.mp4': 'pandaset-nurec.ko.mp4',
  'labs/pandaset-nurec/evidence/comparison.en.mp4': 'pandaset-comparison.en.mp4',
  'labs/pandaset-nurec/evidence/comparison.ko.mp4': 'pandaset-comparison.ko.mp4',
  'labs/pandaset-nurec/evidence/volvo-quarter.mp4': 'pandaset-volvo-quarter.mp4',
  'labs/pandaset-nurec/evidence/nurec-quarter.mp4': 'pandaset-nurec-quarter.mp4',
  'labs/reality-view/evidence/reality-view.en.mp4': 'reality-view.en.mp4',
  'labs/reality-view/evidence/reality-view.ko.mp4': 'reality-view.ko.mp4',
  'labs/reality-view/evidence/nurec-novel.mp4': 'reality-view-nurec.mp4',
  'labs/reality-view/evidence/harmonizer-novel.mp4': 'reality-view-harmonizer.mp4',
  'labs/reality-view/evidence/alpamayo-overlay.mp4': 'reality-view-alpamayo.mp4',
};

export const additionalRecordings = [
  {
    id: 'reality-road-novel', lab: 'nurec-rgb-reality', duration: '0:16', width: 1280, height: 638,
    en: { title: 'PandaSet road from new viewpoints', description: 'Orbit the reconstructed road and its building facades. The road texture is reprojected from RGB photos, and the sky is a separate layer.' },
    ko: { title: 'PandaSet 도로를 새 시점에서 보기', description: '카메라가 차량 옆으로 이동할 때 차선과 건물 외벽이 어떻게 보이는지 확인하세요. 노면의 질감은 RGB 사진에서 옮겼고 하늘은 별도 층에 담았습니다.' },
  },
  {
    id: 'reality-dense-latent', lab: 'nurec-rgb-reality', duration: '0:39', width: 1080, height: 938,
    dimensions: {en: [1080, 1036], ko: [1080, 938]},
    media: { en: 'reality-dense.en', ko: 'reality-dense.ko' },
    en: { title: '3DGS background, moving vehicles and joint diffusion compared', description: 'Compare the earlier sparse mesh with a 3DGS background that stays in place as time changes. Then inspect the left and right views, which were generated separately.' },
    ko: { title: '3DGS 배경·시간별 차량·공동 디퓨전 비교', description: '시간을 옮겨 차량이 움직일 때 건물과 도로가 얼마나 안정적으로 남는지 보세요. 깊이 메시와 3DGS 배경, 생성한 좌·우 시점을 비교합니다.' },
  },
  {
    id: 'reality-joint-geometry', lab: 'nurec-rgb-reality', duration: '0:21', width: 1440, height: 1080,
    media: { en: 'reality-joint.en', ko: 'reality-joint.ko' },
    en: { title: 'RGB, depth and camera views compared in 3D', description: 'Switch between the DA3, Aether and NuRec views, move through time, and locate an RGB pixel in 3D.' },
    ko: { title: 'RGB·깊이·카메라: 실제 3D 조작 비교', description: '같은 시각에서 DA3·Aether·NuRec을 바꿔 보세요. 화면에서 고른 RGB 픽셀이 3D 장면의 어디에 표시되는지 확인합니다.' },
  },
  {
    id: 'reality-aether-generation', lab: 'nurec-rgb-reality', duration: '0:05', width: 1440, height: 550,
    media: { en: 'reality-aether-generation.en', ko: 'reality-aether-generation.ko' },
    en: { title: 'Observed RGB versus Aether-generated RGB', description: 'Compare observed RGB with frames Aether generated from one image and a camera path.' },
    ko: { title: '관측 RGB와 Aether 생성 RGB 비교', description: '왼쪽과 오른쪽에서 같은 도로 경계가 어떻게 이어지는지 보세요. 원본 RGB 영상, 그리고 이미지 한 장과 카메라 경로로 Aether가 생성한 영상입니다.' },
  },
  {
    id: 'nurec-browser-preview', lab: 'nurec-rgb-reality', duration: '0:30', width: 1920, height: 1080,
    media: { en: 'nurec-browser-preview.en', ko: 'nurec-browser-preview.ko' },
    en: { title: 'Smooth browser 3D preview, then GPU refinement', description: 'Move through the browser preview, then see the GPU-refined view appear when the camera stops.' },
    ko: { title: '부드러운 브라우저 3D 미리보기, 멈추면 GPU 보정', description: '마우스를 움직이는 동안 미리보기가 따라오고, 멈추면 GPU 보정 화면이 나타납니다. 두 화면이 바뀌는 순간을 보세요.' },
  },
  {
    id: 'nurec-adaptive-quality', lab: 'nurec-rgb-reality', duration: '0:08', width: 1920, height: 1080,
    media: { en: 'nurec-adaptive-quality.en', ko: 'nurec-adaptive-quality.ko' },
    en: { title: 'Fast preview and high-quality still view, compared against different references', description: 'Compare the fast preview and the refined output at the same camera position.' },
    ko: { title: '미리보기 화질과 정지 후 고화질: 다른 기준으로 비교하기', description: '카메라가 멈춘 위치를 기준으로 도로와 건물 윤곽을 맞춰 보세요. 빠른 미리보기에서 GPU 보정으로 바뀔 때 어떤 부분이 달라지는지 볼 수 있습니다.' },
  },
  {
    id: 'nurec-exact-speed', lab: 'nurec-rgb-reality', duration: '0:30', width: 1920, height: 1080,
    media: { en: 'nurec-speed-live.en', ko: 'nurec-speed-live.ko' },
    en: { title: 'Faster decoding with identical pixels', description: 'Compare the speed of the original and optimized decoders, and check that their RGB pixels match.' },
    ko: { title: '출력 픽셀은 그대로 두고 줄인 디코딩 계산', description: '같은 시점에서 디코더의 계산량을 줄였습니다. 최적화 전후의 처리 속도를 비교하고 출력 RGB 픽셀이 일치하는지 확인합니다.' },
  },
  {
    id: 'nurec-speed-quality', lab: 'nurec-rgb-reality', duration: '0:08', width: 1920, height: 1080,
    media: { en: 'nurec-speed-quality.en', ko: 'nurec-speed-quality.ko' },
    en: { title: 'Same pixels, less decoding: enlarged crops', description: 'Compare the same image regions before and after the decoder was optimized.' },
    ko: { title: 'RGB 픽셀은 그대로 두고 줄인 디코딩 계산: 화질 확대 비교', description: '디코딩 최적화 전후의 같은 이미지 영역을 확대해 살펴봅니다.' },
  },
  {
    id: 'nurec-temporal-initial', lab: 'nurec-rgb-reality', duration: '0:27', width: 1280, height: 888,
    media: { en: 'nurec-temporal-live.en', ko: 'nurec-temporal-live.ko' },
    en: { title: 'Mouse-controlled temporal enhancement', description: 'Explore the first mouse-controlled Harmonizer demo.' },
    ko: { title: '마우스로 조작하는 시간축 보정', description: '마우스로 시점을 바꾸는 Harmonizer 데모를 살펴봅니다.' },
  },
  {
    id: 'nurec-temporal', lab: 'nurec-rgb-reality', duration: '0:24', width: 1280, height: 640,
    media: { en: 'nurec-temporal.en', ko: 'nurec-temporal.ko' },
    en: { title: 'NuRec render, frame-by-frame and temporal enhancement compared', description: 'Compare original NuRec renders with two Harmonizer results: one enhanced frame by frame, the other also using earlier frames.' },
    ko: { title: '같은 시점의 원본·프레임별·시간축 보정 비교', description: '카메라가 움직일 때 차선과 외벽의 질감이 프레임 사이에 얼마나 이어지는지 보세요. NuRec 원본, 한 장씩 보정한 영상, 앞 프레임을 참고한 영상을 함께 재생합니다.' },
  },
  {
    id: 'nurec-overview', lab: 'nurec-rgb-reality', duration: '0:35', width: 1280, height: 720,
    media: { en: 'nurec-overview.en', ko: 'nurec-overview.ko' },
    en: { title: 'Reconstruction, recognition and prediction', description: 'Explore the NuRec road with objects recognized in the RGB images and the paths Alpamayo predicts.' },
    ko: { title: '복원·인식·예측 연결', description: 'NuRec 도로에서 RGB 객체 인식과 Alpamayo 경로를 살펴봅니다.' },
  },
  {
    id: 'nurec-guided-interaction', lab: 'nurec-rgb-reality', duration: '0:14', width: 1280, height: 720,
    media: { en: 'nurec-guided-interaction.en', ko: 'nurec-guided-interaction.ko' },
    en: { title: 'Explore the depth-guided scene', description: 'Switch between reconstruction models, orbit the road and replay the path.' },
    ko: { title: '깊이 기반 장면 직접 조작하기', description: '복원 모델을 바꾸고 도로를 회전하며 경로를 재생합니다.' },
  },
  {
    id: 'nurec-guidance', lab: 'nurec-rgb-reality', duration: '0:16', width: 1280, height: 720,
    media: { en: 'nurec-guidance.en', ko: 'nurec-guidance.ko' },
    en: { title: 'Depth-guided reconstruction: original and production model', description: 'Inspect original and depth-guided NuRec renders at matching camera views.' },
    ko: { title: '깊이 기반 복원: 기존 모델과 고해상도 모델 비교', description: '같은 시점에서 도로와 주변 표면의 윤곽을 맞춰 보세요. 기본 NuRec과 깊이 정보를 보조 기준으로 넣어 학습한 결과입니다.' },
  },
  {
    id: 'nurec-interactive', lab: 'nurec-rgb-reality', duration: '0:27', width: 1280, height: 720,
    media: { en: 'nurec-rgb-reality.en', ko: 'nurec-rgb-reality.ko' },
    en: { title: 'Exploring the NuRec-trained preview with a mouse', description: 'See objects detected in the original RGB, their 3D contact points and the path Alpamayo predicted. The recording turns the overlays on and off, changes cameras and rotates the same Gaussian scene.' },
    ko: { title: 'NuRec 학습 장면을 실제 마우스로 조작한 영상', description: '원본 RGB 인식, 3D 접점과 Alpamayo 실제 예측을 확인합니다. 표시를 껐다 켜고 카메라를 바꾸며 같은 Gaussian 장면을 회전합니다.' },
  },
  {
    id: 'nurec-harmonizer', lab: 'nurec-rgb-reality', duration: '0:08', width: 1280, height: 720,
    media: { en: 'nurec-harmonizer.en', ko: 'nurec-harmonizer.ko' },
    en: { title: 'NuRec renders before and after Harmonizer at the same 48 poses', description: 'Compare a NuRec render with its Harmonizer-enhanced view.' },
    ko: { title: '같은 시점 48곳의 NuRec 원본·Harmonizer 보정 비교', description: 'NuRec 원본과 Harmonizer 보정 화면을 나란히 비교합니다.' },
  },
  {
    id: 'rgb-reality-view-orbit', lab: 'rgb-reality-view', duration: '0:27', width: 1280, height: 720,
    media: { en: 'rgb-reality-view.en', ko: 'rgb-reality-view.ko' },
    en: { title: 'Original RGB reconstruction: mouse orbit and driver view', description: 'The same 400k-Gaussian scene before we added object perception. A mouse rotates, pans and zooms the view, and the recording also replays the camera path.' },
    ko: { title: '인식 표시를 추가하기 전의 RGB 복원 영상', description: '같은 Gaussian 40만 개 장면에서 실제 마우스로 회전·이동·확대하고 카메라 경로를 재생한 원래 영상입니다.' },
  },
  {
    id: 'reality-view-nurec', lab: 'reality-view', duration: '0:08', width: 1280, height: 720,
    tags: ['NuRec 26.04', 'gsplat'],
    en: { title: 'NuRec from new camera positions', description: 'Forty held-out camera poses, 1 m higher than the capture. This is the neural render before enhancement.' },
    ko: { title: 'NuRec 새 시점만 보기', description: '촬영할 때보다 1m 높은 카메라 40곳의 결과입니다. 보정을 적용하기 전의 신경 렌더링입니다.' },
  },
  {
    id: 'reality-view-harmonizer', lab: 'reality-view', duration: '0:08', width: 1280, height: 720,
    tags: ['Harmonizer', 'NVIDIA Cosmos', 'Non-temporal'],
    en: { title: 'Harmonizer at the same camera positions', description: 'The released non-temporal checkpoint processes each frame independently. Built on NVIDIA Cosmos.' },
    ko: { title: '같은 시점에 Harmonizer 적용', description: '같은 카메라 위치에서 노면과 물체의 색이 어떻게 바뀌는지 보세요. NVIDIA Cosmos 기반 Harmonizer 공개 체크포인트로 프레임을 한 장씩 보정했습니다.' },
  },
  {
    id: 'reality-view-alpamayo', lab: 'reality-view', duration: '0:08', width: 1280, height: 720,
    tags: ['Alpamayo 2 Edge', 'Predicted trajectory'],
    en: { title: 'The 64 poses Alpamayo predicted', description: 'One Alpamayo output, projected onto the display camera view and a bird’s-eye view. It does not control the car or trigger new decisions.' },
    ko: { title: '실제로 출력한 미래 자세 64개', description: '한 번 예측한 64개 위치와 방향을 전방 카메라와 위에서 내려다본 화면에 표시합니다. 두 화면에서 같은 경로가 어떻게 보이는지 확인하세요.' },
  },
  {
    id: 'worldgen-dynamic-navigation-gate', lab: 'worldgen-dynamic-navigation', duration: '0:23', width: 960, height: 540,
    en: { title: 'Stop for a closing gate, then continue', description: 'A moving physical collider blocks the passage. The robot waits with zero wheel commands and resumes from new observations when a path opens.' },
    ko: { title: '닫히는 차단벽 앞에서 기다렸다 다시 출발', description: '움직이는 실제 충돌체가 통로를 막습니다. 바퀴 명령을 0으로 두고 대기하다가 새 관측으로 통과할 경로를 찾으면 다시 움직입니다.' },
  },
  {
    id: 'worldgen-dynamic-navigation-cart', lab: 'worldgen-dynamic-navigation', duration: '0:28', width: 960, height: 540,
    en: { title: 'A moving box enters the first detour', description: 'A box enters the route, so the robot brakes and plans a detour.' },
    ko: { title: '주행하던 우회로에 상자가 들어오면', description: '주행 경로에 상자가 들어오면 로봇이 제동하고 우회합니다.' },
  },
  {
    id: 'worldgen-dynamic-navigation-static', lab: 'worldgen-dynamic-navigation', duration: '0:19', width: 960, height: 540,
    en: { title: 'Previous controller: the gate opens, but the map still shows it closed', description: 'Compare how the previous controller reacts when the gate reopens.' },
    ko: { title: '이전 방식: 벽이 물러나도 지도에는 관측이 남습니다', description: '차단벽이 다시 열렸을 때 이전 제어기의 반응을 비교합니다.' },
  },

  {
    id: 'worldgen-navigation-lower', lab: 'worldgen-navigation', duration: '0:16', width: 960, height: 540,
    en: { title: 'Lower passage blocked: the robot chooses the upper side', description: 'The controller receives only range measurements, the robot’s pose and a goal. It recomputes the cyan route as the robot drives, with no waypoint list supplied.' },
    ko: { title: '아래쪽 통로가 막히면 위쪽으로', description: '제어기에는 거리·현재 위치·목적지만 전달합니다. 청록색 경로는 실행 중 다시 계산하며, 미리 입력한 경유점 목록이 아닙니다.' },
  },
  {
    id: 'worldgen-navigation-upper', lab: 'worldgen-navigation', duration: '0:16', width: 960, height: 540,
    en: { title: 'Upper passage blocked: the choice changes', description: 'The added box moves to the opposite side and the planner stays the same. The robot’s measured route changes with the scan.' },
    ko: { title: '위쪽을 막으면 선택이 바뀝니다', description: '계획기는 그대로 두고 추가 상자만 반대편으로 옮겼습니다. 센서 관측에 따라 실제 이동 경로가 달라집니다.' },
  },
  {
    id: 'worldgen-navigation-center', lab: 'worldgen-navigation', duration: '0:16', width: 960, height: 540,
    en: { title: 'One box, no supplied detour', description: 'The robot detects the original central obstacle from range measurements. The planner builds its first route from an empty obstacle map.' },
    ko: { title: '상자 하나부터 경유점 없이', description: '원래의 중앙 상자를 거리 측정으로 감지합니다. 비어 있는 장애물 지도에서 첫 우회 경로를 계산합니다.' },
  },
  {
    id: 'worldgen-navigation-fixed', lab: 'worldgen-navigation', duration: '0:21', width: 960, height: 540,
    en: { title: 'The fixed-route baseline in the changed layout', description: 'The robot follows the previous waypoint list and ignores range data. It hits the added box, stops there and does not reach the goal.' },
    ko: { title: '바뀐 배치에서 기존 경유점을 그대로 실행', description: '앞선 경유점 목록을 수정하지 않고 거리 데이터도 제어에 쓰지 않습니다. 추가 상자에 실제로 막혀 목적지에 도착하지 못합니다.' },
  },

  {
    id: 'worldgen-isaac-blocked', lab: 'worldgen-isaac', duration: '0:11', width: 960, height: 540,
    tags: ['Isaac Sim 6.2', 'PhysX', 'WorldGen'],
    en: { title: 'A forward command does not pass through a collider', description: 'The same robot receives equal speed targets for both wheels and stops against the crate. The lab saves the contact events and measured poses.' },
    ko: { title: '전진 명령을 줘도 충돌체는 통과하지 않습니다', description: '같은 로봇의 두 바퀴에 같은 속도를 줍니다. 상자 앞에서 멈추는 실제 접촉과 몸체 위치를 기록했습니다.' },
  },
  {
    id: 'worldgen-isaac-detour', lab: 'worldgen-isaac', duration: '0:21', width: 960, height: 540,
    tags: ['Isaac Sim 6.2', 'PhysX', 'Waypoint feedback'],
    en: { title: 'A closer view of waypoint control', description: 'Follow a planned detour through the generated laboratory.' },
    ko: { title: '경유점 제어를 가까이서 보기', description: '생성한 실험실에서 정해 둔 우회 경로를 주행합니다.' },
  },
  {
    id: 'worldgen-isaac-probes', lab: 'worldgen-isaac', duration: '0:03', width: 960, height: 540,
    tags: ['Isaac Sim 6.2', 'PhysX', 'Collision check'],
    en: { title: 'Check contact before you drive', description: 'Four 10 cm cubes drop onto the floor collider. Compare their saved heights with the no-collider and generated-mesh tests in the lab.' },
    ko: { title: '주행 전에 바닥 접촉 확인하기', description: '10cm 큐브 네 개를 바닥 충돌체에 떨어뜨립니다. 실습 기록에서 충돌체가 없는 경우와 추정 메시를 쓴 경우의 높이도 비교합니다.' },
  },
  ...[
    ['livingroom', 'Expand one image into a 360° living room', '이미지 한 장에서 360° 거실로 확장하기'],
    ['forest-trail', 'Generate a forest trail from text', '글로 생성한 숲길 둘러보기'],
  ].map(([id, en, ko]) => ({
    id: `worldgen-${id}`, lab: 'worldgen-scenes', duration: '0:20', width: 960, height: 540,
    tags: ['WorldGen', 'FLUX.1', 'DA-2', 'fVDB renderer'],
    en: { title: en, description: 'Explore the generated scene along a moving 3D camera path.' },
    ko: { title: ko, description: '생성한 3D 장면에서 카메라를 움직이며 공간을 둘러봅니다.' },
  })),
  ...[
    ['city-clear', 'Clear city', '맑은 도심'],
    ['junction-rain', 'Heavy-rain junction', '폭우가 내리는 교차로'],
    ['suburb-sunset', 'Wet suburb at sunset', '해 질 무렵의 젖은 주택가'],
    ['highway-fog', 'Foggy highway', '안개 낀 고속도로'],
  ].map(([id, en, ko]) => ({
    id: `carla-${id}`, lab: 'carla-ego', duration: '0:16', width: 768, height: 432,
    tags: ['CARLA 0.9.16', 'Ego RGB', 'Traffic Manager'],
    en: { title: en, description: 'See this environment through the RGB camera on a CARLA car.' },
    ko: { title: ko, description: 'CARLA 차량의 RGB 카메라로 이 도로 환경을 둘러봅니다.' },
  })),
  ...[
    ['city', 'City from one image', '사진 한 장에서 복원한 도심'],
    ['suburb', 'Suburb from one image', '사진 한 장에서 복원한 주택가'],
  ].map(([id, en, ko]) => ({
    id: `sharp-${id}`, lab: 'spatial-reconstruction', duration: '0:08', width: 640, height: 360,
    tags: ['Apple SHARP', 'fVDB renderer', 'Single-view reconstruction'],
    en: { title: en, description: 'Reconstruct a CARLA image with SHARP and render nearby views with fVDB.' },
    ko: { title: ko, description: 'CARLA 사진 한 장을 SHARP로 복원하고 fVDB로 주변 시점을 렌더링합니다.' },
  })),
  {
    id: 'four-domain-grid', lab: 'world-driving', route: 'topics', labRoute: 'topics', duration: '0:20', width: 1280, height: 720,
    tags: ['cuRobo', 'Newton', 'Cosmos3-Edge', 'Alpamayo2-Edge', 'Isaac Sim'],
    en: { title: 'Four fields on one GPU', description: 'See cuRobo planning, Newton physics, Alpamayo paths and Cosmos video in one grid.' },
    ko: { title: 'GPU 한 대에서 네 분야 실험하기', description: 'cuRobo가 계획한 경로와 Newton의 물리 시뮬레이션, Alpamayo의 예측 경로와 Cosmos 영상을 한 화면에서 비교합니다.' },
  },
  {
    id: 'gr00t-transfer-check', lab: 'gr00t-placement', duration: '0:20', width: 960, height: 540, guide: 'groot-model',
    en: { title: 'GR00T placement attempts', description: 'Compare two GR00T trials that lift the cube but miss the bowl.' },
    ko: { title: 'GR00T 배치 시도 비교', description: '큐브를 들었지만 그릇에 넣지 못한 GR00T 시도 두 개를 비교합니다.' },
  },
  {
    id: 'curobo-replan', lab: 'robot-motion', duration: '0:11', width: 960, height: 540, guide: 'curobo',
    en: { title: 'Same goal, a new obstacle', description: 'Add an obstacle and watch cuRobo plan a new arm trajectory in Isaac Sim.' },
    ko: { title: '같은 목적지, 새로 생긴 장애물', description: '장애물을 추가하고 cuRobo가 다시 계산한 팔의 경로를 Isaac Sim에서 확인합니다.' },
  },
];

export const sceneLabels = {
  en: [
    'GR00T places the cube · live policy', 'GR00T loses the cube · live policy',
    'cuRobo avoids a barrier · planned paths', 'AutoData stacks cubes · demonstration replay',
    'SimReady collider comparison · live PhysX', 'Collider shifted 12 cm · live PhysX',
    'Three friction settings · live PhysX', 'Three bounce heights · live PhysX',
    'Cube drop on a CAD workbench · live PhysX', 'Replicator camera and lighting changes · live capture',
    'Reconstructed RGB-D point cloud · replay', 'PhysX and Newton · solver replay',
    'Three aisle widths · planned routes', 'Runaway alarm · PhysX trajectory replay',
    'Snack drawer · replay', 'Two cleanup rules · PhysX trajectory replay',
  ],
  ko: [
    'GR00T 큐브 놓기 성공 · 정책 실행', 'GR00T 집기 실패 · 정책 실행',
    'cuRobo 장애물 우회 · 경로 계획', 'AutoData 큐브 쌓기 · 시연 재생',
    'SimReady 충돌체 비교 · PhysX 실행', '12cm 어긋난 충돌체 · PhysX 실행',
    '마찰계수 세 가지 · PhysX 실행', '반발계수 세 가지 · PhysX 실행',
    'CAD 작업대 위 큐브 낙하 · PhysX 실행', 'Replicator 시점과 조명 변경 · 데이터 생성',
    'RGB-D 점군 복원 · 기록 재생', 'PhysX와 Newton · 계산 결과 재생',
    '세 가지 통로 폭 · 경로 계획', '도망가는 알람 · PhysX 기록 재생',
    '과자 서랍 · 기록 재생', '책상 정리 규칙 두 가지 · PhysX 기록 재생',
  ],
};
