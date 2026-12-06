import { pageUrl } from './catalog.mjs';

export const firstExerciseRoute = 'labs/gr00t-placement#first-exercise';
export const workbenchRoute = 'labs/workbench-capstone';
export const workbenchRecordingRoute = `${workbenchRoute}#check-recording`;

export const onboardingGuides = [
  {
    page: 'onboarding/nvidia-linux',
    sections: ['machine-and-driver', 'install-layers', 'ssh', 'container', 'troubleshooting'],
    en: {
      title: 'Set up an NVIDIA Linux machine',
      description: 'Check the driver and CUDA layers, then connect over SSH or test a GPU container.',
    },
    ko: {
      title: 'NVIDIA Linux 머신 준비하기',
      description: 'Linux 터미널에서 nvidia-smi를 실행해 GPU 이름과 드라이버를 확인하세요. SSH나 컨테이너를 쓸 때 어디서 같은 명령을 실행하는지도 알아봅니다.',
    },
  },
  {
    page: 'onboarding/isaac-sim-tools',
    sections: ['install', 'gui', 'cli', 'tool-selection'],
    en: {
      title: 'Get started with Isaac Sim',
      description: 'Install the simulator, open a USD scene, and learn when to switch from the GUI to the CLI.',
    },
    ko: {
      title: 'Isaac Sim 설치와 첫 실행',
      description: 'Isaac Sim에서 USD 장면을 열어 큐브와 작업대를 찾아보세요. 같은 작업을 터미널에서 실행해 결과 파일을 저장합니다.',
    },
  },
];

export const workbenchProject = {
  page: workbenchRoute,
  sections: ['implementation', 'check-recording', 'build-cad', 'capture', 'verify'],
  en: {
    title: 'Build and verify a workbench camera dataset',
    description: 'Turn CAD into an Isaac Sim scene, capture RGB, depth and masks, then check the result on a CPU.',
  },
  ko: {
    title: 'CAD 작업대부터 카메라 데이터셋까지',
    description: '큐브가 작업대에 떨어지는 모습을 찍어 RGB·깊이·분할로 나눠 봅니다. 저장된 데이터는 CPU로 먼저 검사하고 새 데이터는 Isaac Sim과 Replicator로 만듭니다.',
  },
};

export const frankfurtGuide = {
  page: 'labs/frankfurt-reality',
  sections: ['first-look', 'inspect-data', 'pipeline', 'setup', 'rebuild', 'verify'],
  flow: {
    en: [
      ['Read synchronized cameras', 'RGB × 6 + K per camera', 'Group the camera views by recording time. K relates a pixel to a ray.'],
      ['Reconstruct and track', 'LoMa + COLMAP → poses · RT-DETR → boxes', 'Recover the static scene from shared features and link real objects within each RGB stream.'],
      ['Display both on one timeline', 'scene.spz + ground.webp + tracks.json', 'Orbit the 3D road, or switch to the matching RGB observations and track IDs.'],
    ],
    ko: [
      ['같은 시간의 카메라 영상 읽기', 'RGB 6장 + 카메라별 내부 파라미터 K', '촬영 시간별로 영상을 묶습니다. K를 이용해 픽셀이 향하는 방향을 구합니다.'],
      ['장면 복원과 객체 추적', 'LoMa·COLMAP → 카메라 자세 · RT-DETR → 박스', '공통 특징점으로 정적 장면을 복원하고, 카메라 영상별로 같은 객체를 연결합니다.'],
      ['한 타임라인에서 보기', 'scene.spz + ground.webp + tracks.json', '3D 도로를 돌려 보거나, 같은 시간에 촬영한 실사 영상과 추적 ID를 확인합니다.'],
    ],
  },
  en: {
    title: 'Build the Frankfurt RGB Reality View',
    description: 'Explore the same intersection in 3D and through six vehicle cameras. Follow the tram with Python, then rebuild the scene on one RTX GPU.',
    alt: 'Volvo on the reconstructed Frankfurt road beside the synchronized RGB tracking view',
    preparation: 'Browser first. Python 3 can inspect the published data. Use Linux and an NVIDIA GPU to rebuild the scene.',
  },
  ko: {
    title: '프랑크푸르트 RGB Reality View 만들기',
    description: '3D 교차로를 돌려 본 뒤, 같은 시각의 전방 RGB에서 초록색 트램을 찾아보세요. Python으로 트램의 추적 ID와 위치를 확인하고 RTX GPU 한 장으로 장면을 복원할 수 있습니다.',
    alt: '복원한 프랑크푸르트 도로 위 Volvo와 같은 시간의 실사 추적 화면',
    preparation: '3D 조작은 브라우저에서 시작하세요. 저장된 데이터를 확인할 때는 Python 3, 새로 복원할 때는 Linux와 NVIDIA GPU가 필요합니다.',
  },
};

export const courses = [
  {
    slug: 'simulation-data',
    icon: 'workbench',
    theme: 'lime',
    en: {
      title: 'From CAD to camera data',
      description: 'Build a workbench scene and generate aligned RGB, depth, and segmentation data.',
      setup: 'Browser first, then Python. Use an RTX GPU and Isaac Sim 6.2 for new captures.',
      result: 'A USD scene, a reconstructed point cloud, and verified camera data.',
    },
    ko: {
      title: 'CAD에서 카메라 데이터까지',
      description: '작업대 장면을 만들고 같은 시점에서 RGB·깊이·분할 데이터를 생성합니다.',
      setup: '브라우저에서 시작해 Python으로 검사합니다. 새 촬영에는 RTX GPU와 Isaac Sim 6.2가 필요합니다.',
      result: 'USD 작업대, 복원한 점군, 검사를 마친 카메라 데이터',
    },
    lessons: [
      {
        route: `${workbenchRoute}#implementation`,
        mode: 'browser',
        en: ['Explore the workbench camera data', 'In your browser, switch between RGB, depth, and segmentation to see what each channel records.'],
        ko: ['작업대 카메라 데이터 살펴보기', '브라우저에서 RGB·깊이·분할 화면을 바꿔 보며 각 데이터가 무엇을 담는지 확인합니다.'],
      },
      {
        route: workbenchRecordingRoute,
        mode: 'cpu',
        en: ['Check saved camera data without a GPU', 'Open the bundled RGB, depth, and masks and calculate how far the cube moved.'],
        ko: ['GPU 없이 작업대 데이터 검사하기', '동봉한 사진·깊이·마스크를 읽고 큐브가 얼마나 이동했는지 계산합니다.'],
      },
      {
        route: `${workbenchRoute}#build-cad`,
        mode: 'gpu',
        en: ['Generate your own data in Isaac Sim 6.2', 'Build the workbench from STEP, capture four new frames, and run the same checker on your files.'],
        ko: ['Isaac Sim 6.2에서 새 데이터 만들기', 'STEP으로 작업대를 만들고 네 프레임을 촬영한 뒤, 같은 검사 코드로 내 결과를 확인합니다.'],
      },
    ],
    advanced: {
      route: 'labs/replicator-outputs',
      en: ['Capture 12 frames with a separate Replicator scene', 'Uses Isaac Sim 6.1 and Isaac Lab, with its own USD and checker. Compare masks as the camera, light, and occlusion change.'],
      ko: ['별도 장면으로 Replicator 12프레임 촬영하기', 'Isaac Sim 6.1과 Isaac Lab에서 별도 USD와 검사 코드를 사용합니다. 카메라·조명·가림에 따라 마스크가 어떻게 달라지는지 봅니다.'],
    },
  },
  {
    slug: 'robot-policies',
    icon: 'cube',
    theme: 'mint',
    en: {
      title: 'Robot policies and motion',
      description: 'Score a GR00T run, check an obstacle-aware path, and train a walking policy.',
      setup: 'A browser to start. The GPU labs list their own Isaac Sim or Isaac Lab setup.',
      result: 'Episode outcomes, planned paths, and a training checkpoint.',
    },
    ko: {
      title: '로봇 정책과 동작',
      description: 'GR00T의 집기 결과를 판정하고, 장애물을 우회하는 경로와 보행 정책을 만들어 봅니다.',
      setup: '브라우저로 시작. GPU 실습별로 Isaac Sim 또는 Isaac Lab 환경이 필요합니다.',
      result: '회차별 판정 로그, 장애물 우회 경로, 보행 정책 체크포인트',
    },
    lessons: [
      {
        route: firstExerciseRoute,
        mode: 'browser',
        en: ['Tell a lift from a placement', 'Read the Arena event log and check which trials complete the full task.'],
        ko: ['들기와 놓기 구분하기', 'Arena 이벤트 기록을 읽고 어디까지 성공했는지 직접 판정합니다.'],
      },
      {
        route: 'labs/gr00t-placement#example-run',
        mode: 'browser',
        en: ['Compare a placement and a miss', 'Watch where the cube ends up in the two recorded Isaac Sim runs.'],
        ko: ['같은 과제의 성공·실패 비교하기', 'Isaac Sim 실행 영상 두 개를 보며 큐브가 마지막에 어디에 놓이는지 비교합니다.'],
      },
      {
        route: 'labs/gr00t-placement#decision-data',
        mode: 'cpu',
        en: ['Read Arena’s decision data', 'Use saved JSONL and Python to identify the lift and placement events.'],
        ko: ['Arena 판정 데이터 읽기', '저장된 JSONL과 Python으로 들어 올린 시점과 그릇에 놓인 시점을 찾습니다.'],
      },
      {
        route: 'labs/gr00t-placement#run',
        mode: 'gpu',
        en: ['Run GR00T in Isaac Lab-Arena', 'Run the pick-and-place task and check your own episode JSONL.'],
        ko: ['Isaac Lab-Arena에서 GR00T 실행하기', '집기·놓기 과제를 실행하고 새로 생긴 JSONL을 검사합니다.'],
      },
      {
        route: 'labs/robot-motion',
        mode: 'gpu',
        en: ['Replan around an obstacle', 'Use cuRobo to compare two paths to the same target with and without a barrier.'],
        ko: ['장애물이 생겼을 때 경로 다시 계산하기', '같은 목표에 장애물을 추가하기 전후의 cuRobo 경로를 비교합니다.'],
      },
      {
        route: 'labs/microduck',
        mode: 'gpu',
        en: ['Train Microduck to walk', 'Train with Isaac Lab and Newton, then inspect the learning curve and replay the checkpoint.'],
        ko: ['Microduck 보행 정책 학습하기', 'Isaac Lab과 Newton으로 학습하고, 보상 추이를 확인한 뒤 체크포인트를 재생합니다.'],
      },
    ],
  },
  {
    slug: 'physics-engines',
    icon: 'cube',
    theme: 'lime',
    en: {
      title: 'Physics engines for beginners',
      description: 'See how contact geometry changes motion, then compare flexible objects in Newton.',
      setup: 'Watch the recordings in a browser. Use the Isaac Sim and Newton environments specified in each lab to run them.',
      result: 'A cube drop with and without a floor collider, plus a comparison of cloth and cable motion in Newton.',
    },
    ko: {
      title: '물리 엔진 입문',
      description: '충돌체가 물체의 움직임을 어떻게 바꾸는지 확인하고, Newton에서 천과 케이블의 움직임을 비교합니다.',
      setup: '영상은 브라우저에서 볼 수 있습니다. 직접 실행할 때는 각 실습에 안내된 Isaac Sim·Newton 환경을 준비하세요.',
      result: '바닥 충돌체를 켜고 끈 큐브 낙하 결과와 Newton의 천과 케이블 움직임 비교.',
    },
    lessons: [
      {
        route: 'labs/physics#example-run', mode: 'browser',
        en: ['See how colliders change motion', 'Watch how the same-looking objects move when their collision shapes differ.'],
        ko: ['충돌체에 따라 달라지는 움직임 보기', '화면에서 모양이 같아 보여도 충돌체가 다르면 움직임이 어떻게 달라지는지 확인합니다.'],
      },
      {
        route: 'workflows/isaac-sim-first-cube#open-the-scene', mode: 'gpu',
        en: ['Drop a cube twice in Isaac Sim', 'Open the practice scene and compare what happens with the floor collider enabled and disabled.'],
        ko: ['Isaac Sim에서 큐브 두 번 떨어뜨리기', '예제 씬을 열고 바닥 충돌체를 켰을 때와 껐을 때를 비교합니다.'],
      },
      {
        route: 'labs/newton-materials#run', mode: 'gpu',
        en: ['Compare cloth and cables in Newton', 'Replay cloth and cable examples, then compare the cable stiffness settings.'],
        ko: ['Newton에서 천과 케이블 비교하기', '천과 케이블 예제를 재생하고 케이블의 강성 설정에 따라 움직임이 어떻게 달라지는지 확인합니다.'],
      },
    ],
  },
  {
    slug: 'world-models',
    icon: 'layers',
    theme: 'blue',
    en: {
      title: '3D worlds and world models for beginners',
      description: 'Explore a generated room and a reconstructed scene, then put a robot inside a simulation.',
      setup: 'Explore the saved scenes in a browser. WorldGen generation and Isaac Sim use separate GPU environments.',
      result: 'A comparison of scene inputs and outputs, followed by a collision-checked robot route.',
    },
    ko: {
      title: '3D 장면과 월드 모델 입문',
      description: '생성한 공간과 사진으로 복원한 공간을 둘러보고, 로봇이 움직일 수 있는 시뮬레이션 장면을 만듭니다.',
      setup: '저장된 장면은 브라우저에서 볼 수 있습니다. WorldGen 생성과 Isaac Sim 실행은 각각 GPU 환경을 준비하세요.',
      result: '3D 생성과 복원의 입출력 비교, 충돌을 확인한 로봇 주행 경로.',
    },
    lessons: [
      {
        route: 'labs/worldgen-scenes#explore', mode: 'browser',
        en: ['Explore a generated room', 'Orbit the WorldGen robotics lab and inspect the floor and walls from a new viewpoint.'],
        ko: ['생성한 로봇 실험실 둘러보기', 'WorldGen으로 만든 3D 공간에서 시점을 바꿔 바닥과 벽을 살펴봅니다.'],
      },
      {
        route: 'labs/spatial-reconstruction#explore', mode: 'browser',
        en: ['Compare a reconstructed scene', 'Explore the 3DGS plaza and trace how camera images and calibration constrain its geometry.'],
        ko: ['사진으로 복원한 공간과 비교하기', '3DGS 광장을 둘러보고 카메라 사진과 보정값이 형상 복원에 어떻게 쓰이는지 확인합니다.'],
      },
      {
        route: 'labs/worldgen-scenes#run', mode: 'gpu',
        en: ['Generate a 3D scene from text', 'Follow the WorldGen commands and check the rendered result from more than one viewpoint.'],
        ko: ['텍스트로 새 3D 장면 생성하기', 'WorldGen 명령을 따라 실행하고 여러 시점에서 렌더링 결과를 확인합니다.'],
      },
      {
        route: 'labs/worldgen-isaac#run', mode: 'gpu',
        en: ['Drive a robot inside the prepared room', 'Import the example room into Isaac Sim, check its collision geometry, and compare two routes.'],
        ko: ['준비된 실험실에서 로봇 주행시키기', '예제 공간을 Isaac Sim에 불러와 충돌체를 확인하고 두 경로의 주행 결과를 비교합니다.'],
      },
      {
        route: 'labs/world-driving#implementation', mode: 'guide',
        en: ['See what a video world model outputs', 'Compare Cosmos video and Alpamayo trajectories with the 3D scene outputs from earlier steps.'],
        ko: ['영상 월드 모델의 출력 읽기', 'Cosmos의 생성 영상과 Alpamayo의 주행 경로를 앞에서 본 3D 장면의 출력과 비교합니다.'],
      },
    ],
  },
  {
    slug: 'driving-evaluation',
    icon: 'car',
    theme: 'blue',
    en: {
      title: 'Ego cameras to driving evaluation',
      description: 'Start with real CARLA camera recordings, inspect Alpamayo outputs, then follow AlpaSim policy evaluation.',
      setup: 'View saved videos without a GPU. CARLA requires Linux, NVIDIA GPU and Docker; AlpaSim needs separate NuRec scene access.',
      result: 'Camera frames and trajectories first; policy rollout metrics in the AlpaSim extension.',
      scope: 'CARLA recordings, a self-authored NuRec/Harmonizer lab and Alpamayo inference are provided. The AlpaSim steps remain an official-example guide.',
    },
    ko: {
      title: '운전자 카메라부터 주행 평가까지',
      description: '실제 CARLA 카메라 촬영부터 시작해 Alpamayo의 출력을 읽고 AlpaSim 정책 평가로 확장합니다.',
      setup: '저장된 영상은 GPU 없이 확인. CARLA는 Linux·NVIDIA GPU·Docker, AlpaSim은 별도 NuRec 장면 접근 권한 필요.',
      result: '카메라 프레임·경로를 확인한 뒤 AlpaSim의 주행 평가 지표로 확장',
      scope: 'CARLA 촬영, 자체 도로의 NuRec·Harmonizer 실습과 Alpamayo 추론 결과를 제공합니다. AlpaSim 단계는 공식 예제를 대조한 가이드입니다.',
    },
    lessons: [
      {
        route: 'labs/carla-ego#implementation', mode: 'gpu',
        en: ['See through the ego camera', 'Watch four recorded CARLA environments, then follow setup and record your own sensors.'],
        ko: ['운전자 시점에서 보기', '네 CARLA 환경의 촬영을 보고 설치 순서를 따라 내 센서 영상을 만듭니다.'],
      },
      {
        route: 'labs/world-driving#implementation', mode: 'gpu',
        en: ['Read a learned model’s output', 'Inspect six-camera inputs and Alpamayo’s future poses; distinguish inference from a driving rollout.'],
        ko: ['학습 모델의 출력 읽기', '여섯 카메라 입력과 Alpamayo의 미래 자세를 보고 추론과 실제 주행을 구분합니다.'],
      },
      {
        route: frankfurtGuide.page, mode: 'browser',
        en: ['Rebuild the Frankfurt RGB Reality View', 'Inspect a real object track first, then reproduce a road scene on one RTX GPU.'],
        ko: ['프랑크푸르트 RGB Reality View 만들기', '실사 차량 추적 데이터를 살펴본 뒤 RTX GPU 한 장으로 도로를 복원합니다.'],
      },
      {
        route: 'labs/nurec-rgb-reality#explore', mode: 'gpu',
        en: ['Reconstruct a road from RGB alone', 'Explore NuRec reconstruction, Harmonizer and actual Alpamayo predictions; then follow the RGB-only one-GPU pipeline.'],
        ko: ['RGB 사진만으로 도로 복원하기', 'NuRec 복원·Harmonizer 보정·Alpamayo 실제 예측을 둘러보고 GPU 한 장에서 RGB 전용 파이프라인을 따라 합니다.'],
      },
      {
        route: 'labs/reality-view#implementation', mode: 'gpu',
        en: ['Build a neural road view', 'Fit our own scene in NuRec, compare Harmonizer against held-out USD renders, and project an Alpamayo trajectory.'],
        ko: ['도로 장면의 새 시점 만들기', '직접 만든 도로를 NuRec으로 학습하고, Harmonizer를 원래 USD와 비교한 뒤 Alpamayo 경로를 표시합니다.'],
      },
      {
        route: 'workflows/alpasim-closed-loop#requirements',
        mode: 'guide',
        en: ['Prepare a NuRec scene', 'Check access, the example scene ID, and the pinned AlpaSim revision.'],
        ko: ['NuRec 예제 장면 준비하기', '데이터 접근 권한, 예제 장면 ID, 가이드가 지정한 AlpaSim 버전을 확인합니다.'],
      },
      {
        route: 'workflows/alpasim-closed-loop#run-the-scene',
        mode: 'guide',
        en: ['Run one baseline rollout', 'Follow the official setup and launch the baseline on a single scene.'],
        ko: ['기준 정책으로 한 장면 주행하기', '공식 예제 환경을 구성하고 기준 정책으로 장면 하나를 실행합니다.'],
      },
      {
        route: 'workflows/alpasim-closed-loop#inspect-the-results',
        mode: 'guide',
        en: ['Inspect the result and set up a comparison', 'Find the metrics and hold the scene and renderer fixed before changing the policy.'],
        ko: ['주행 결과 확인하고 비교 조건 정하기', '평가 지표를 확인하고 정책을 바꾸기 전에 장면과 렌더러를 고정합니다.'],
      },
    ],
  },
];

export const learningCopy = {
  en: {
    audience: 'Free hands-on learning for developers',
    firstExercise: 'Try a lab in your browser',
    paths: 'Learning paths',
    setup: 'Setup',
    result: 'What you’ll produce',
    openPath: 'View path',
    lessons: 'Lessons',
    advanced: 'Optional advanced lab',
    code: 'Lab code',
    galleryTitle: 'See what the tools do',
    galleryLink: 'Browse the video labs',
    modes: { browser: 'Browser', cpu: 'Python · no GPU', gpu: 'GPU lab', guide: 'Guided example' },
  },
  ko: {
    audience: '개발자를 위한 무료 실습',
    firstExercise: '설치 없이 첫 실습 해보기',
    paths: '학습 경로',
    setup: '준비 환경',
    result: '결과물',
    openPath: '학습 경로 보기',
    lessons: '실습 순서',
    advanced: '별도 심화 실습',
    code: '실습 코드',
    galleryTitle: '실습 결과를 영상으로',
    galleryLink: '영상과 실습 보기',
    modes: { browser: '브라우저', cpu: 'Python · GPU 없이', gpu: 'GPU 실습', guide: '가이드' },
  },
};

export const courseRoute = (slug) => `learn/${slug}`;

export function lessonUrl(locale, route) {
  const [path, fragment] = route.split('#');
  return pageUrl(locale, path) + (fragment ? `#${fragment}` : '');
}
