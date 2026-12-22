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
      description: 'Check your NVIDIA driver and CUDA setup, then connect over SSH or test a GPU container.',
    },
    ko: {
      title: 'NVIDIA Linux 머신 준비하기',
      description: 'Linux 터미널에서 nvidia-smi로 GPU 이름과 드라이버 버전을 확인하세요. SSH로 접속하거나 컨테이너를 쓸 때는 어느 터미널에서 실행해야 하는지도 알아봅니다.',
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
    description: '큐브가 작업대에 떨어지는 장면을 RGB 이미지, 깊이, 분할 마스크로 나눠 보세요. 저장된 데이터는 CPU로 검사하고 새 데이터는 Isaac Sim과 Replicator로 만듭니다.',
  },
};

export const frankfurtGuide = {
  page: 'labs/frankfurt-reality',
  sections: ['first-look', 'inspect-data', 'pipeline', 'setup', 'rebuild', 'verify'],
  flow: {
    en: [
      ['Read synchronized cameras', 'RGB × 6 + K per camera', 'Group the camera views by recording time. K relates a pixel to a ray.'],
      ['Reconstruct and track', 'LoMa + COLMAP → poses · RT-DETR → boxes', 'Match features across photos to reconstruct the static scene. Track each object across frames from the same camera.'],
      ['Display both on one timeline', 'scene.spz + ground.webp + tracks.json', 'Orbit the 3D road, or switch to the matching RGB observations and track IDs.'],
    ],
    ko: [
      ['같은 시각의 카메라 영상 읽기', 'RGB 6장 + 카메라별 내부 파라미터 K', '같은 시각에 촬영한 사진을 묶고 카메라 내부 파라미터 K로 각 픽셀에 해당하는 광선의 방향을 구합니다.'],
      ['장면 복원과 객체 추적', 'LoMa·COLMAP → 카메라 자세 · RT-DETR → 박스', '여러 사진에서 같은 특징점을 찾아 정적 장면을 복원합니다. 각 카메라 영상에서 프레임을 따라 같은 물체를 추적합니다.'],
      ['한 타임라인에서 보기', 'scene.spz + ground.webp + tracks.json', '3D 도로를 돌려 보거나, 같은 시각에 촬영한 실사 영상과 추적 ID를 확인합니다.'],
    ],
  },
  en: {
    title: 'Build the Frankfurt RGB Reality View',
    description: 'Explore the same intersection in 3D and through six vehicle cameras. Follow the tram with Python, then rebuild the scene on one RTX GPU.',
    alt: 'Volvo on the reconstructed Frankfurt road beside the synchronized RGB tracking view',
    preparation: 'Explore the scene in your browser. Use Python 3 to inspect the data and a Linux machine with an NVIDIA GPU to rebuild the scene.',
  },
  ko: {
    title: '프랑크푸르트 RGB Reality View 만들기',
    description: '3D 교차로를 돌려 보다가 같은 시각에 찍힌 전방 사진에서 초록색 트램을 찾으세요. Python으로 트램의 추적 ID와 위치를 확인한 뒤 RTX GPU 한 장으로 장면을 복원해 보세요.',
    alt: '복원한 프랑크푸르트 도로 위 Volvo와 같은 시각의 실사 추적 화면',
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
      setup: 'Start in the browser, then use Python. New captures need an RTX GPU and Isaac Sim 6.2.',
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
        ko: ['작업대 카메라 데이터 살펴보기', '브라우저에서 RGB, 깊이, 분할 마스크를 번갈아 보며 같은 픽셀에 어떤 값이 들어 있는지 비교합니다.'],
      },
      {
        route: workbenchRecordingRoute,
        mode: 'cpu',
        en: ['Check saved camera data without a GPU', 'Open the bundled RGB, depth, and masks and calculate how far the cube moved.'],
        ko: ['GPU 없이 작업대 데이터 검사하기', '예제에 포함된 사진과 깊이 데이터, 마스크로 큐브가 얼마나 움직였는지 계산합니다.'],
      },
      {
        route: `${workbenchRoute}#build-cad`,
        mode: 'gpu',
        en: ['Generate your own data in Isaac Sim 6.2', 'Build the workbench from STEP, capture four new frames, and run the same checker on your files.'],
        ko: ['Isaac Sim 6.2에서 새 데이터 만들기', 'STEP 파일로 작업대를 만들고 네 프레임을 촬영합니다. 앞에서 사용한 검사 코드로 직접 만든 데이터를 확인하세요.'],
      },
    ],
    advanced: {
      route: 'labs/replicator-outputs',
      en: ['Capture 12 frames with a separate Replicator scene', 'This lab uses Isaac Sim 6.1 and Isaac Lab with a separate USD file and checker. See how the masks change with the camera angle, lighting and occlusion.'],
      ko: ['별도 장면으로 Replicator 12프레임 촬영하기', 'Isaac Sim 6.1과 Isaac Lab에서 별도 USD와 검사 코드를 사용합니다. 카메라·조명·가림에 따라 마스크가 어떻게 달라지는지 봅니다.'],
    },
  },
  {
    slug: 'robot-policies',
    icon: 'cube',
    theme: 'mint',
    en: {
      title: 'Robot policies and motion',
      description: 'Score a GR00T run, check a path that avoids an obstacle, and train a walking policy.',
      setup: 'Start in your browser. Each GPU lab explains which Isaac Sim or Isaac Lab setup you need.',
      result: 'Episode outcomes, planned paths, and a training checkpoint.',
    },
    ko: {
      title: '로봇 정책과 동작',
      description: 'GR00T가 큐브를 그릇에 넣었는지 판정합니다. 이어서 장애물을 피하는 경로를 계획하고 보행 정책을 학습합니다.',
      setup: '첫 실습은 브라우저에서 진행합니다. GPU를 쓰는 단계에서는 실습에 따라 Isaac Sim이나 Isaac Lab을 준비하세요.',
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
        ko: ['Arena 판정 데이터 읽기', 'Python으로 저장된 JSONL을 읽고 큐브를 들어 올린 시점과 그릇에 놓은 시점을 찾습니다.'],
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
        ko: ['장애물이 생겼을 때 경로 다시 계산하기', '같은 목표 지점으로 가는 길에 장애물을 놓으면 cuRobo가 경로를 어떻게 바꾸는지 비교합니다.'],
      },
      {
        route: 'labs/microduck',
        mode: 'gpu',
        en: ['Train Microduck to walk', 'Train with Isaac Lab and Newton, then inspect the learning curve and replay the checkpoint.'],
        ko: ['Microduck 보행 정책 학습하기', 'Isaac Lab과 Newton으로 보행 정책을 학습합니다. 보상이 어떻게 변하는지 확인한 뒤 저장한 체크포인트로 로봇을 걷게 해 보세요.'],
      },
    ],
  },
  {
    slug: 'physics-engines',
    icon: 'cube',
    theme: 'lime',
    en: {
      title: 'Physics engines for beginners',
      description: 'Drop a cube with the floor collider on and off. Then compare how cloth and cables bend in Newton.',
      setup: 'Watch the recordings in a browser. Use the Isaac Sim and Newton environments specified in each lab to run them.',
      result: 'A cube drop with and without a floor collider, plus a comparison of cloth and cable motion in Newton.',
    },
    ko: {
      title: '물리 엔진 입문',
      description: '충돌체가 물체의 움직임을 어떻게 바꾸는지 확인하고, Newton에서 천과 케이블의 움직임을 비교합니다.',
      setup: '영상은 브라우저에서 볼 수 있습니다. 직접 실행할 때는 각 실습에 안내된 Isaac Sim·Newton 환경을 준비하세요.',
      result: '바닥 충돌체에 따른 큐브 낙하 비교와 Newton의 천·케이블 시뮬레이션',
    },
    lessons: [
      {
        route: 'labs/physics#example-run', mode: 'browser',
        en: ['See how colliders change motion', 'Watch how the same-looking objects move when their collision shapes differ.'],
        ko: ['충돌체에 따라 달라지는 움직임 보기', '겉모양이 같은 물체에 서로 다른 충돌체를 적용하면 움직임이 어떻게 달라질까요?'],
      },
      {
        route: 'workflows/isaac-sim-first-cube#open-the-scene', mode: 'gpu',
        en: ['Drop a cube twice in Isaac Sim', 'Open the practice scene and compare what happens with the floor collider enabled and disabled.'],
        ko: ['Isaac Sim에서 큐브 두 번 떨어뜨리기', '예제 장면을 열고 바닥 충돌체를 켰을 때와 껐을 때를 비교합니다.'],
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
      setup: 'Open the saved scenes in your browser. To generate a scene with WorldGen and run it in Isaac Sim, set up a separate GPU environment for each tool.',
      result: 'A comparison of scene inputs and outputs, followed by a collision-checked robot route.',
    },
    ko: {
      title: '3D 장면과 월드 모델 입문',
      description: '생성한 공간과 사진으로 복원한 공간을 둘러보고, 로봇이 움직일 수 있는 시뮬레이션 장면을 만듭니다.',
      setup: '저장된 장면은 브라우저에서 볼 수 있습니다. 직접 실행하려면 WorldGen과 Isaac Sim에 쓸 GPU 환경을 각각 준비하세요.',
      result: '3D 생성과 복원의 입출력 비교, 충돌을 확인한 로봇 주행 경로',
    },
    lessons: [
      {
        route: 'labs/worldgen-scenes#explore', mode: 'browser',
        en: ['Explore a generated room', 'Orbit the WorldGen robotics lab and inspect the floor and walls from a new viewpoint.'],
        ko: ['생성한 로봇 실험실 둘러보기', 'WorldGen으로 만든 3D 공간에서 시점을 바꿔 바닥과 벽을 살펴봅니다.'],
      },
      {
        route: 'labs/spatial-reconstruction#explore', mode: 'browser',
        en: ['Compare a reconstructed scene', 'Explore the 3DGS plaza and see how camera images and calibration are used to recover its geometry.'],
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
        route: 'labs/world-driving#implementation', mode: 'browser',
        en: ['See what a video world model outputs', 'Compare Cosmos video and Alpamayo trajectories with the 3D scene outputs from earlier steps.'],
        ko: ['영상 월드 모델의 출력 읽기', 'Cosmos가 만든 영상, Alpamayo가 예측한 주행 경로, 앞에서 본 3D 장면은 각각 어떤 데이터를 담고 있을까요?'],
      },
    ],
  },
  {
    slug: 'driving-evaluation',
    icon: 'car',
    theme: 'blue',
    en: {
      title: 'From the driver’s view to driving policy evaluation',
      description: 'Watch recordings from CARLA’s simulated cameras, inspect the trajectories Alpamayo predicts, then evaluate a driving policy in AlpaSim.',
      setup: 'You can watch the recordings without a GPU. To run CARLA, you need Linux, an NVIDIA GPU and Docker. AlpaSim also requires access to a NuRec scene.',
      result: 'A review of the camera frames and predicted paths, and a comparison of driving metrics in AlpaSim.',
      scope: 'This path uses CARLA recordings, a NuRec and Harmonizer lab on a road we built, and saved Alpamayo predictions. The AlpaSim guide follows the official example.',
    },
    ko: {
      title: '운전석 시점 영상부터 주행 평가까지',
      description: 'CARLA의 가상 카메라 영상을 보고 Alpamayo가 예측한 경로를 읽어 보세요. 이어서 AlpaSim에서 주행 정책을 평가합니다.',
      setup: '영상은 GPU 없이 볼 수 있습니다. CARLA를 실행하려면 Linux, NVIDIA GPU, Docker가 필요합니다. AlpaSim에서 쓸 NuRec 장면은 별도로 접근 권한을 받아야 합니다.',
      result: '카메라 영상과 예측 경로 확인, AlpaSim 주행 지표 비교',
      scope: 'CARLA 녹화 영상과 직접 만든 도로에서 진행한 NuRec·Harmonizer 실습, Alpamayo 추론 결과를 볼 수 있습니다. AlpaSim은 공식 예제를 따라 실행하는 방법을 설명합니다.',
    },
    lessons: [
      {
        route: 'labs/carla-ego#implementation', mode: 'gpu',
        en: ['See through the ego camera', 'Watch recordings of four CARLA environments, then set up CARLA and record your own sensor data.'],
        ko: ['운전자 시점에서 보기', 'CARLA에서 녹화한 도로 네 곳을 둘러본 뒤 설치부터 센서 영상 녹화까지 따라 해 봅니다.'],
      },
      {
        route: 'labs/world-driving#implementation', mode: 'browser',
        en: ['Read Alpamayo’s predictions', 'Compare the six camera views with the positions and headings Alpamayo predicts. A simulated drive tests what happens when a policy controls the car.'],
        ko: ['Alpamayo의 예측 읽기', '카메라 6대의 영상과 Alpamayo가 예측한 차량의 위치와 방향을 대조해 보세요. 정책에 따라 차가 어떻게 움직이는지는 주행 시뮬레이션에서 확인합니다.'],
      },
      {
        route: frankfurtGuide.page, mode: 'browser',
        en: ['Rebuild the Frankfurt RGB Reality View', 'Inspect a real object track first, then reproduce a road scene on one RTX GPU.'],
        ko: ['프랑크푸르트 RGB Reality View 만들기', '실사 차량 추적 데이터를 살펴본 뒤 RTX GPU 한 장으로 도로를 복원합니다.'],
      },
      {
        route: 'labs/nurec-rgb-reality#explore', mode: 'browser',
        en: ['Reconstruct a road from RGB alone', 'Inspect the NuRec scene, compare the Harmonizer correction and follow the path Alpamayo predicts. Then rebuild the scene from RGB on one GPU.'],
        ko: ['RGB 사진만으로 도로 복원하기', 'NuRec으로 복원한 도로에서 Harmonizer 보정 전후를 비교하고 Alpamayo가 예측한 경로를 살펴봅니다. 이어서 GPU 한 장으로 RGB 사진만 써서 도로를 복원합니다.'],
      },
      {
        route: 'labs/reality-view#implementation', mode: 'gpu',
        en: ['Build a neural road view', 'Use NuRec to reconstruct a road we built, compare Harmonizer output with held-out USD renders, and project the path Alpamayo predicts.'],
        ko: ['도로 장면의 새 시점 만들기', '직접 만든 도로를 NuRec으로 복원합니다. Harmonizer 보정 결과를 원본 USD 렌더링과 비교하고 Alpamayo의 예측 경로를 표시합니다.'],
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
        en: ['Inspect the result and set up a comparison', 'Find the metrics. Keep the scene and renderer the same when you change the policy.'],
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
    startAt: 'Start: ',
    continueAt: 'Continue: ',
    nextPath: 'Next path: ',
    lessons: 'Lessons',
    advanced: 'Optional advanced lab',
    code: 'Lab code',
    galleryTitle: 'See what the tools do',
    galleryLink: 'Browse the video labs',
    modes: { browser: 'Browser', cpu: 'Python · no GPU', gpu: 'GPU lab', guide: 'Guided example' },
  },
  ko: {
    audience: '개발자를 위한 무료 실습',
    firstExercise: '설치 없이 첫 실습 해 보기',
    paths: '학습 경로',
    setup: '준비 환경',
    result: '결과물',
    openPath: '학습 경로 보기',
    startAt: '시작하기: ',
    continueAt: '이어서 하기: ',
    nextPath: '다음 학습 경로: ',
    lessons: '실습 순서',
    advanced: '별도 심화 실습',
    code: '실습 코드',
    galleryTitle: '실습 결과를 영상으로',
    galleryLink: '영상과 실습 보기',
    modes: { browser: '브라우저', cpu: 'Python · GPU 없이', gpu: 'GPU 실습', guide: '가이드' },
  },
};

export const courseRoute = (slug) => `learn/${slug}`;

const lessonPage = (route) => route.split('#')[0];

/**
 * Where a page sits in the learning paths: one entry per run of neighbouring steps it covers.
 * A page can cover several steps, return later in the same path, or belong to two paths.
 * `next` is the first step after the run, or null at the end of the path.
 */
export function pathPositions(page, list = courses) {
  const positions = [];
  for (const course of list) {
    const { lessons, advanced } = course;
    lessons.forEach(({ route }, index) => {
      if (lessonPage(route) !== page) return;
      const run = positions.at(-1);
      if (run?.course === course && run.last === index - 1) run.last = index;
      else positions.push({ key: `${course.slug}:${index}`, course, first: index, last: index });
    });
    if (advanced && lessonPage(advanced.route) === page) positions.push({ key: `${course.slug}:advanced`, course, advanced: true });
  }
  return positions.map((position) => (position.advanced ? position : {
    ...position,
    steps: position.course.lessons.slice(position.first, position.last + 1),
    next: position.course.lessons[position.last + 1] ?? null,
  }));
}


export function lessonUrl(locale, route) {
  const [path, fragment] = route.split('#');
  return pageUrl(locale, path) + (fragment ? `#${fragment}` : '');
}
