<div align="center">

# Awesome NVIDIA Physical AI

[English](README.md) · **한국어**

<img src="assets/social-preview.jpg" alt="Awesome NVIDIA Physical AI · 시뮬레이션, 로보틱스, 월드 모델" width="460">

**개발자를 위한 무료 NVIDIA 피지컬 AI 실습**

로봇이 큐브를 집는 모습을 보거나 도로 사진으로 복원한 3D 거리를 둘러보세요. 로봇 제어, 물리 엔진, 월드 모델, 자율주행 실습마다 어떤 데이터를 넣으면 어떤 결과가 나오는지 설명합니다. 공개된 코드와 USD 장면으로 직접 실험해 볼 수 있습니다.

[로봇 학습·제어](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/topics/robotics/) · [물리 엔진](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/topics/simulation/) · [3D 세계·월드 모델](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/topics/world-models/) · [자율주행](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/topics/autonomous-driving/)

[🧪 **첫 실습**](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/gr00t-placement/#first-exercise) · [📖 **학습 경로**](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/#workflows) · [**동작 원리**](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/learn/principles/) · [🎬 **분야별 갤러리**](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/topics/)

[GitHub Pages](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/) · [사이트 둘러보기 영상 (48초)](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/tour/) · [실습 코드](labs/README.ko.md) · [도구 카탈로그](CATALOG.ko.md) · [산업 적용 사례](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/industry-cases/)

피지컬 AI 교육·구축 컨설팅 회사 [Falcon Eyes(팔콘아이즈)](https://falconoon.com/ko)가 만들고 관리합니다. 독립 가이드이며, NVIDIA와 제휴하지 않았고 NVIDIA의 보증도 받지 않았습니다.

</div>

## Isaac Sim으로 찍은 16개 장면

[![Isaac Sim에서 녹화한 16개 장면의 움직이는 미리보기. 첫 칸에서 GR00T가 큐브를 그릇에 놓습니다.](assets/showcase/isaac-sim-grid.gif)](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/showcase/)

`Isaac Sim` · `PhysX` · `GR00T` · `Replicator` · `cuRobo` · `AutoData`

[전체 영상 보기](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/showcase/) · [실습 흐름 직접 체험하기](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/#repo-tour)

## 기업은 피지컬 AI를 어떻게 쓰나요?

**산업 적용 사례 62건**에서 기업이 NVIDIA 기술을 어디에 쓰는지, 개발과 현장 적용은 어디까지 진행됐는지 공식 자료로 확인할 수 있습니다. [Bosch의 레벨 4 지원 차량용 컴퓨터](docs/ko/industry-cases.md#bosch-hyperion), [Porsche의 주행 장면 재검증](docs/ko/industry-cases.md#porsche-av-data-flywheel), [Siemens의 합성 기판 검사 데이터](docs/ko/industry-cases.md#siemens-pcb-inspection), [LG의 GR00T 기반 현장 시험](docs/ko/industry-cases.md#lg-cloid-tennessee)부터 살펴보세요.

[GitHub에서 목록 보기](docs/ko/industry-cases.md) · [Pages에서 기업·기술·적용 단계로 찾기](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/industry-cases/#browse)

## 동작 원리부터 실습까지

[동작 원리 가이드](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/learn/principles/)에서 그림과 데이터 예시로 각 도구의 작동 방식을 살펴볼 수 있습니다. 분야를 고르면 추천 순서와 관련 실습이 나옵니다.

- **[환경 설정](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/learn/principles/#setup)** · Linux에서 NVIDIA GPU를 설정하고 Isaac Sim의 GUI와 CLI를 익힌 뒤 [USD 장면을 열어 재생합니다](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/workflows/isaac-sim-first-cube/#open-the-scene).
- **[물리·시뮬레이션](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/learn/principles/#simulation)** · Isaac Sim에서 큐브를 떨어뜨려 봅니다. PhysX·SimReady와 Newton·Warp의 역할을 살펴보고 [충돌체·마찰·반발을 비교합니다](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/physics/#run).
- **[3D 에셋·합성 데이터](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/learn/principles/#synthetic-data)** · CAD 장면을 OpenUSD로 옮겨 Replicator로 촬영하고 RGB-D로 공간을 복원하는 과정을 배웁니다. 이어서 [GPU 없이 저장된 카메라 데이터를 검사합니다](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/workbench-capstone/#check-recording).
- **[로봇 학습·제어](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/learn/principles/#robotics)** · Isaac Lab·Arena와 GR00T의 역할을 알아봅니다. 로봇의 경로를 계획하는 방법과 시연 데이터로 정책을 학습하는 방법을 살펴보세요. 마지막으로 [GR00T 집기·놓기를 브라우저에서 판정합니다](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/gr00t-placement/#first-exercise).
- **[자율주행](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/learn/principles/#autonomous-driving)** · [CARLA 운전석 시점](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/carla-ego/)으로 녹화한 도로 네 곳을 봅니다. Alpamayo의 출력을 확인한 뒤 AlpaSim, AlpaGym, Cosmos RL 순으로 넘어갑니다.
- **[3D 세계·렌더링](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/learn/principles/#world-models)** · [WorldGen으로 글이나 이미지에서 3D 공간 만들기](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/worldgen-scenes/) → [생성한 공간에서 로봇 주행](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/worldgen-isaac/) → [센서로 장애물 우회](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/worldgen-navigation/) → [움직이는 장애물에 대응](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/worldgen-dynamic-navigation/) → [fVDB 3DGS 광장 탐색](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/spatial-reconstruction/) → [가구가 있는 집 생성](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/scene-generation/). [Marble·Lyra·복원 도구](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/tools/spatial-worlds/)를 비교하고 Cosmos로 생성한 영상도 살펴봅니다.

## 인체 동작과 4D Gaussian 재구성

**춤 영상을 한 장면에서 멈추고 3D 모델을 옆으로 돌려 보세요.** 원본 카메라에 보인 부분과 모델이 추정한 부분을 비교할 수 있습니다. 실습에서는 GEM-X로 몸과 손의 움직임을 추정하고 SOMA로 3D 인체에 그 동작을 입힙니다. 여러 각도에서 생성한 이미지와 깊이, 표면 법선을 이용해 형태를 다듬는 과정도 살펴봅니다.

[브라우저 실습 열기](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/human-4d-gaussian/#explore) · [구현 설명과 커리큘럼](docs/ko/labs/human-4d-gaussian.md) · [실습 코드](labs/human-4d-gaussian/)

## RGB로 NuRec·Harmonizer·Alpamayo 연결하기

실사 RGB 사진에서 COLMAP으로 카메라 위치와 방향을 추정한 뒤 NuRec으로 도로를 복원합니다. Harmonizer로 보정하기 전후를 비교하고 원본 사진에서 검출한 물체와 Alpamayo가 예측한 주행 경로를 살펴보세요. RTX 5090 한 장으로 따라 할 수 있습니다.

[NuRec 학습 장면 둘러보기](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/labs/nurec-rgb-reality/#explore) · [실행 영상](site/public/showcase/nurec-overview.ko.mp4) · [파이프라인 따라 하기](docs/ko/labs/nurec-rgb-reality.md) · [독립 실행형 3DGUT 비교](docs/ko/labs/rgb-reality-view.md)

뷰어는 RGB 사진만으로 미리 복원한 정적 장면을 보여 줍니다. 실제 거리와 카메라 배치를 어떻게 가정했는지는 실습 가이드에서 설명합니다.

## 터미널에서 시작하기

GR00T가 큐브를 그릇에 넣었을까요? 아래 Python 코드는 저장된 Arena 기록을 읽고 큐브를 언제 들어 올렸는지, 그릇에 놓았는지 출력합니다. GPU나 Isaac Sim 없이 실행할 수 있습니다.

```sh
git clone https://github.com/james-joobs/awesome-nvidia-physical-ai.git
cd awesome-nvidia-physical-ai
python3 labs/gr00t-placement/check_result.py labs/gr00t-placement/recorded-24s.jsonl
```

세 번 중 두 번은 큐브를 들어 올렸지만 세 번 모두 `placed no`가 나옵니다. 같은 코드로 [두 번째 기록](labs/gr00t-placement/recorded-70s.jsonl)을 확인해 보세요. 이번에는 두 번 모두 성공해 각각 34.73초와 38.27초에 큐브가 그릇에 들어갑니다. [실습 가이드](docs/ko/labs/gr00t-placement.md)

## 만들고 싶은 것부터 시작하세요

**GPU 환경이 처음이라면** [NVIDIA Linux 환경 준비](docs/ko/onboarding/nvidia-linux.md) · [Isaac Sim GUI·CLI 시작하기](docs/ko/onboarding/isaac-sim-tools.md) · [작업대 실습과 GPU 없이 결과 검사하기](docs/ko/labs/workbench-capstone.md)

| 목표 | 시작할 가이드 | 먼저 확인할 내용 |
| --- | --- | --- |
| **시뮬레이션 기초 익히기** | [Isaac Sim에서 큐브 떨어뜨리기](docs/ko/workflows/isaac-sim-first-cube.md) | 충돌체를 켰을 때와 껐을 때 큐브가 어떻게 움직이는지 비교합니다. |
| **CAD로 시뮬레이션 장면 만들기** | [작업대 CAD → OpenUSD → Isaac Sim](docs/ko/workflows/workbench-cad-to-isaac-sim.md) | 상판의 크기가 설계와 맞는지, 큐브가 상판 위에 멈추는지 확인합니다. |
| **가상 카메라로 라벨이 붙은 데이터 만들기** | [SimReady](docs/ko/simready.md) → [Isaac Sim](docs/ko/isaac-sim.md) → [Replicator](docs/ko/replicator.md) | 같은 프레임의 RGB, 깊이값, 분할 마스크를 저장합니다. |
| **자율주행 정책 평가하기** | [AlpaSim 폐루프 평가 실습](docs/ko/workflows/alpasim-closed-loop.md) | 주행 영상과 충돌·도로 이탈 지표를 확인합니다. |
| **로봇 정책 테스트하기** | [로봇 파운데이션 모델 고르고 평가하기](docs/ko/robot-foundation-models.md) | 로봇이나 벤치마크에 맞는 체크포인트를 골라 비교 기준이 될 실행 기록을 남깁니다. |

**시뮬레이션에서 실물 로봇까지.** [Microduck 가이드](docs/ko/microduck.md)에서 Isaac Lab과 Newton으로 보행 정책을 학습시키는 과정을 볼 수 있습니다. [브라우저에서 조종해 보기](https://huggingface.co/spaces/pollen-robotics/microduck-simulator).

## 생태계 한눈에 보기

CAD로 만든 작업대를 시뮬레이션에 불러와 라벨이 붙은 카메라 데이터를 만들 수 있습니다. 주행 로그로 자율주행 정책을 평가하거나 시연 데이터로 로봇 정책을 학습할 때는 어떤 도구가 필요한지도 지도에서 찾을 수 있습니다.

![NVIDIA 피지컬 AI 생태계 지도. CAD로 시뮬레이션 장면을 만들고, 주행 로그를 복원해 자율주행 정책을 평가하고, 로봇 시연으로 정책을 학습하는 세 가지 흐름.](assets/ecosystem/physical-ai-ecosystem.ko.svg)

## 분야별 자료 찾아보기

<a name="1-오픈소스-코드가-확인된-프로젝트"></a>
<a name="데이터와-시뮬레이션-자산"></a>
<a name="nemo와-물리-ai-도구"></a>
<a name="최근-업스트림-릴리스"></a>
<a name="2-플랫폼모델제품표준-및-제한적-공개-항목"></a>
<a name="3-대화에서-함께-언급된-외부-모델도구"></a>
<a name="4-연결-관계와-명칭-정리"></a>
<a name="로봇-파운데이션-모델과-vla"></a>

| 분야 | 대표 가이드 | 카탈로그 |
| --- | --- | --- |
| **물리·3D·시뮬레이션** | [OpenUSD](docs/ko/openusd.md) · [Isaac Sim](docs/ko/isaac-sim.md) · [Newton](docs/ko/newton.md) | [시뮬레이션 도구](CATALOG.ko.md#물리-3d-및-시뮬레이션) |
| **로봇 학습·제어** | [Isaac Capture](docs/ko/isaac-capture.md) · [Isaac Lab](docs/ko/isaac-lab.md) | [로봇 도구](CATALOG.ko.md#로봇-학습-수집-및-제어) |
| **데이터·시뮬레이션 에셋** | [SimReady](docs/ko/simready.md) · [Video to Data](docs/ko/video-to-data.md) · [AutoData](docs/ko/autodata.md) | [데이터셋과 에셋](CATALOG.ko.md#데이터와-시뮬레이션-자산) |
| **로봇 파운데이션 모델** | [GR00T](docs/ko/groot-model.md) · [Physical Intelligence π](docs/ko/physical-intelligence-pi.md) | [로봇 모델과 VLA](CATALOG.ko.md#로봇-파운데이션-모델과-vla) |
| **자율주행** | [NuRec](docs/ko/nurec.md) · [Alpamayo](docs/ko/alpamayo.md) · [AlpaSim](docs/ko/alpasim.md) | [자율주행 도구](CATALOG.ko.md#자율주행) |
| **월드 모델·NeMo** | [Cosmos](docs/ko/cosmos.md) · [NeMo Curator](docs/ko/nemo-curator.md) · [NeMo Switchyard](docs/ko/nemo-switchyard.md) | [NeMo와 피지컬 AI 도구](CATALOG.ko.md#nemo와-물리-ai-도구) |

카탈로그에서 공식 자료, 라이선스, 공개 범위를 확인할 수 있습니다. 오픈소스 목록에는 각 저장소의 최근 커밋 날짜도 표시합니다.

[📚 전체 Markdown 카탈로그](CATALOG.ko.md) · [🔎 Pages에서 검색·필터](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/catalog/) · [📰 주요 도구 업데이트](CATALOG.ko.md#최근-업스트림-릴리스)

[🤝 기여 방법](CONTRIBUTING.md#기여-방법) · [📄 MIT 라이선스](LICENSE) · [🖼️ 외부 자료 출처](NOTICE.md) · [🏷️ 저장소 최신 릴리스](https://github.com/james-joobs/awesome-nvidia-physical-ai/releases/latest)
