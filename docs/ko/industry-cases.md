# 산업 적용 사례

[English](../en/industry-cases.md) · [Pages에서 검색·필터](https://james-joobs.github.io/awesome-nvidia-physical-ai/ko/industry-cases/)

기업이 차량, 공장, 로봇과 현장 장비를 개발하며 NVIDIA 피지컬 AI를 어디에 쓰는지 살펴본다. 사례마다 공개된 적용 범위와 발표 원문을 확인할 수 있다. 마지막 검토일은 2026년 12월 2일이다.

[자율주행·차량 컴퓨팅](#driving) · [제조·물류·디지털 트윈](#manufacturing) · [로봇·월드 모델](#robotics) · [엔지니어링·의료](#engineering) · [농업·건설](#field)

<a name="driving"></a>

## 자율주행·차량 컴퓨팅

<!-- case: bosch-hyperion | driving | development | Hyperion, Halos, DRIVE AGX Thor -->
<a name="bosch-hyperion"></a>

### Bosch, Hyperion 기반 레벨 4 지원 차량용 컴퓨터 양산 개발 착수

**Bosch Mobility · 보쉬**

Bosch는 레벨 4 주행을 지원할 차량용 컴퓨터를 개발하고 있습니다. Hyperion으로 센서와 컴퓨팅을 구성하고 Halos를 안전 시스템의 기반으로 삼습니다.

**공개된 적용 단계.** 양산 개발 착수 · 컴퓨터 생산 목표 2028년.

![Bosch ADAS Integration Platform 공식 제품 이미지](../../site/public/industry-cases/bosch-adas-platform.webp)

[Picture: Bosch](https://www.bosch-press.com.br/pressportal/be/en/image-37125.html)

#### 기술을 어떻게 연결했나

Hyperion은 센서와 컴퓨팅의 기준 구성을 제공하고 Halos는 안전 시스템의 기반을 제공한다. Bosch는 이 구성을 차량 제조사에 공급할 컴퓨터로 설계하고 통합한다. 2025년 발표는 Bosch ADAS 플랫폼에 DRIVE AGX Thor를 통합한다고 밝혔고, 2026년 양산 개발 발표에서는 탑재 주행 모델과 공급 차종이 공개되지 않았다.

#### 작업 흐름

1. 차량 센서 → Hyperion
2. Halos 안전 시스템
3. Bosch 차량용 컴퓨터

#### 공식 자료와 영상

- [Bosch Mobility](https://www.linkedin.com/posts/bosch-mobility_were-taking-the-next-step-in-our-collaboration-activity-7531052798998691840-x-cS)
- [Bosch의 DRIVE AGX Thor 통합 발표](https://us.bosch-press.com/pressportal/us/en/press-release-28736.html)

#### 이어지는 실습과 가이드

- [DRIVE 플랫폼 가이드](nvidia-drive.md)

<!-- case: volvo-alpamayo | driving | development | Hyperion, Halos OS, Alpamayo Stack -->
<a name="volvo-alpamayo"></a>

### Volvo, 차세대 자동 주행에 Hyperion과 Alpamayo 채택

**Volvo Cars · 볼보**

Volvo는 차세대 자동 주행에 Hyperion과 Halos OS, Alpamayo Stack을 함께 쓰겠다고 발표했습니다.

**공개된 적용 단계.** 채택 발표 · 차종별 출시 일정은 해당 발표에서 미공개.

#### 공식 자료와 영상

- [Volvo Cars](https://www.volvocars.com/intl/media/press-releases/6BDB4FC313366147/)

<!-- case: mercedes-drive-assist | driving | development | Hyperion, Halos, Alpamayo Stack, MB.OS -->
<a name="mercedes-drive-assist"></a>

### Mercedes-Benz, 독일에 목적지 기반 도심 주행 보조 기능 도입 추진

**Mercedes-Benz · 메르세데스-벤츠**

운전자가 목적지를 정하면 도심 경로를 따라 주행하도록 돕는 기능입니다. Mercedes-Benz는 MB.OS에 Hyperion, Halos, Alpamayo Stack을 연결합니다.

**공개된 적용 단계.** 독일 SAE L2 기능 발표 · 2027년 상반기 주문 목표.

#### 공식 자료와 영상

- [Mercedes-Benz](https://media.mercedes-benz.com/en/article/a05b5ec5-ce60-48cc-95ba-8fab86012b48)

<!-- case: porsche-av-data-flywheel | driving | integration | Cosmos Data Factory, NuRec, Voxel51 FiftyOne, Microsoft Azure -->
<a name="porsche-av-data-flywheel"></a>

### Porsche, 놓치기 쉬운 도로 상황을 찾아 자율주행 시험에 다시 활용

**Volkswagen Group · Porsche · CARIAD · Voxel51 · 폭스바겐 · 포르쉐**

시험에서 놓친 도로 상황을 주행 기록에서 다시 찾습니다. Porsche는 FiftyOne으로 데이터를 선별하고 NuRec과 Cosmos Data Factory로 같은 상황을 회귀 시험에 돌려 씁니다.

**공개된 적용 단계.** Porsche 주도 초기 워크플로 공개.

![이 저장소에서 복원한 프랑크푸르트 RGB 실습 장면](../../site/public/showcase/reality-kitscenes-surround.jpg)

[이 저장소 실습 화면](labs/frankfurt-reality.md)

#### 기술을 어떻게 연결했나

FiftyOne에서 필요한 구간을 고르고 카메라 캘리브레이션과 카메라–LiDAR 동기화를 확인한다. NuRec으로 선별한 장면을 복원하고, Cosmos Data Factory로 시험 조건을 넓힌다. 시험에서 다시 실패한 상황은 다음 시나리오 선정에 반영한다. 공개된 구성은 Microsoft Azure에서 실행된다.

#### 작업 흐름

1. 차량에서 수집한 주행 기록
2. FiftyOne으로 탐색·품질 확인
3. NuRec으로 복원하고 Cosmos로 상황 확장
4. 회귀 시험

#### 공식 자료와 영상

- [Voxel51](https://voxel51.com/blog/volkswagen-physical-ai-data-flywheel)
- [NVIDIA GTC Berlin 발표](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)
- [Voxel51의 복원 워크플로와 구성도](https://voxel51.com/blog/av-simulation-data-pipeline)
- [Microsoft의 Azure 통합 설명](https://www.microsoft.com/en-us/microsoft-cloud/blog/mobility/automotive/2026/10/21/advancing-autonomous-vehicle-development-with-microsoft-nvidia-porsche-and-voxel51/)

#### 이어지는 실습과 가이드

- [RGB 영상으로 프랑크푸르트 장면 복원](labs/frankfurt-reality.md)
- [AlpaSim에서 주행 정책 평가](workflows/alpasim-closed-loop.md)

<!-- case: volkswagen-id-buzz | driving | demo | Hyperion, ID. Buzz AD -->
<a name="volkswagen-id-buzz"></a>

### Volkswagen, Hyperion 탑재 ID. Buzz AD 플랫폼 공개

**Volkswagen Commercial Vehicles**

Volkswagen은 ID. Buzz AD에 Hyperion을 적용한 사례를 공개했습니다.

**공개된 적용 단계.** 시연 · 이 발표가 다루는 Hyperion 차량 기준.

#### 공식 자료와 영상

- [NVIDIA · GTC Berlin](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)

<!-- case: bolt-lucid-robotaxi | driving | development | Hyperion, Alpamayo Stack -->
<a name="bolt-lucid-robotaxi"></a>

### Bolt와 Lucid, Hyperion 기반 유럽 로보택시 개발 추진

**Bolt·Lucid**

Bolt의 유럽 로보택시 프로그램은 Hyperion 기반 Lucid 차량에 Alpamayo Stack을 적용할 계획입니다.

**공개된 적용 단계.** 개발 계획 · 마드리드 데이터 수집은 2027년 목표이며 승인 조건 있음.

#### 공식 자료와 영상

- [NVIDIA · GTC Berlin](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)

<!-- case: einride-autonomous-freight | driving | development | Hyperion, Alpamayo, Halos, Cosmos -->
<a name="einride-autonomous-freight"></a>

### Einride, 차세대 무인 화물차에 Alpamayo 통합

**Einride**

Einride는 운전자 없이 화물을 운송하는 트럭의 주행 기능을 개발합니다. 차량에는 Hyperion과 Alpamayo를 연결합니다.

**공개된 적용 단계.** 통합 개발 · 해당 구성 공공도로 투입은 2027년 하반기 목표.

#### 공식 자료와 영상

- [Einride](https://www.einride.tech/press/3385407)
- [NVIDIA 개발·검증 기술 발표](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)

<!-- case: nissan-wayve-robotaxi | driving | demo | Hyperion, Wayve AI Driver -->
<a name="nissan-wayve-robotaxi"></a>

### Nissan과 Wayve, Hyperion 기반 로보택시 공개

**Nissan·Wayve**

Nissan 로보택시에는 Wayve의 주행 소프트웨어와 Hyperion 차량 플랫폼이 함께 들어갑니다.

**공개된 적용 단계.** 차량 시연 공개 · L4 개발 프로그램.

#### 공식 자료와 영상

- [Wayve · Nissan](https://wayve.ai/press/wayve-nissan-robotaxi-gtc/)

<!-- case: stellantis-wayve-france | driving | development | Hyperion, Wayve AI Driver -->
<a name="stellantis-wayve-france"></a>

### Stellantis·Wayve·NVIDIA, 프랑스에서 자율주행 단계별 실증 추진

**Wayve·Stellantis**

Stellantis는 Wayve 주행 소프트웨어를 탑재한 차량으로 프랑스에서 NVIDIA와 협력합니다.

**공개된 적용 단계.** 단계적 시험·배치 계획.

#### 공식 자료와 영상

- [Wayve · Stellantis](https://wayve.ai/press/wayve-stellantis-nvidia-collaborate-on-deployment-across-france/)

<!-- case: byd-hyperion | driving | development | Hyperion, DRIVE -->
<a name="byd-hyperion"></a>

### BYD, 차세대 레벨 4 차량 개발에 Hyperion 채택

**BYD**

BYD는 차세대 레벨 4 차량에 Hyperion의 센서·컴퓨팅 구성을 적용할 계획입니다.

**공개된 적용 단계.** 채택·개발 발표.

#### 공식 자료와 영상

- [NVIDIA · GTC](https://nvidianews.nvidia.com/news/drive-hyperion-level-4)

<!-- case: geely-hyperion | driving | development | Hyperion, DRIVE -->
<a name="geely-hyperion"></a>

### Geely, 차세대 레벨 4 자율주행 프로그램에 Hyperion 채택

**Geely**

Geely는 차세대 레벨 4 차량의 센서와 컴퓨팅을 Hyperion을 기준으로 구성할 계획입니다.

**공개된 적용 단계.** 채택·개발 발표.

#### 공식 자료와 영상

- [NVIDIA · GTC](https://nvidianews.nvidia.com/news/drive-hyperion-level-4)

<!-- case: isuzu-tier-iv-bus | driving | development | DRIVE AGX Thor, Hyperion -->
<a name="isuzu-tier-iv-bus"></a>

### Isuzu와 TIER IV, DRIVE AGX Thor 기반 레벨 4 버스 공동 개발

**Isuzu·TIER IV**

Isuzu와 TIER IV는 자율주행 버스에 Hyperion의 차량용 컴퓨터인 DRIVE AGX Thor를 사용합니다.

**공개된 적용 단계.** L4 버스 공동 개발.

#### 공식 자료와 영상

- [NVIDIA · GTC](https://nvidianews.nvidia.com/news/drive-hyperion-level-4)

<!-- case: uber-robotaxi | driving | development | DRIVE AV, Hyperion, Cosmos -->
<a name="uber-robotaxi"></a>

### Uber, 로보택시 확대 위해 NVIDIA 기반 차량·자율주행 파트너 연결

**Uber**

Uber는 여러 차량 제조사와 자율주행 개발사를 DRIVE 기반 로보택시 프로그램에 연결합니다.

**공개된 적용 단계.** 파트너 프로그램 · 지역별 서비스 단계는 별도.

#### 공식 자료와 영상

- [NVIDIA · Uber](https://nvidianews.nvidia.com/news/nvidia-uber-robotaxi)

<!-- case: hyundai-kia-hyperion | driving | development | Hyperion, DRIVE, Motional -->
<a name="hyundai-kia-hyperion"></a>

### 현대차·기아, 주행 보조부터 로보택시까지 NVIDIA와 자율주행 협력 확대

**현대차·기아**

현대차·기아는 일부 차량에 Hyperion 기반 레벨 2 이상 기능을 넣을 계획입니다. Motional과는 레벨 4 로보택시 협력을 검토합니다.

**공개된 적용 단계.** 협력 확대 발표.

#### 공식 자료와 영상

- [NVIDIA · Hyundai Motor Group](https://nvidianews.nvidia.com/news/hyundai-motor-kia-autonomous-driving)

<!-- case: kakao-mobility-kia | driving | development | Hyperion, DRIVE AGX Thor, Halos, Kia PBV -->
<a name="kakao-mobility-kia"></a>

### 카카오모빌리티, 기아 PBV 기반 레벨 4 자율주행 시스템 개발

**카카오모빌리티·기아**

기아 PBV에 카카오모빌리티의 주행 소프트웨어를 연결합니다. 차량 플랫폼에는 Hyperion, DRIVE AGX Thor, Halos를 씁니다.

**공개된 적용 단계.** L4 개발 협력 · 서비스 목표.

#### 공식 자료와 영상

- [NVIDIA · AI Day Seoul](https://blogs.nvidia.com/blog/korea-physical-ai-ecosystem/)

<!-- case: aptiv-drive | driving | development | DRIVE, Hyperion -->
<a name="aptiv-drive"></a>

### Aptiv, 고도화된 주행 보조 개발 위해 NVIDIA와 협력 확대

**Aptiv**

Aptiv는 차량 센서와 소프트웨어를 통합하는 기술에 NVIDIA DRIVE를 더해 주행 보조 기능을 개발합니다.

**공개된 적용 단계.** 협력 확대 발표.

#### 공식 자료와 영상

- [Aptiv](https://ir.aptiv.com/news/news-details/2026/Aptiv-Expands-Collaboration-with-NVIDIA-to-Accelerate-Affordable-Highly-Automated-Driving/default.aspx)

<a name="manufacturing"></a>

## 제조·물류·디지털 트윈

<!-- case: siemens-pcb-inspection | manufacturing | pilot | Cosmos Data Factory, Teamcenter, Process Preparation X, AOI -->
<a name="siemens-pcb-inspection"></a>

### Siemens, 실제 기판 제작 전에 합성 결함으로 검사 시스템 준비

**Siemens · 지멘스**

Siemens는 Erlangen 공장의 기판 조립을 가상으로 재현합니다. Cosmos Data Factory로 정상 기판과 결함 기판 이미지를 준비해 광학 검사 모델 학습에 씁니다.

**공개된 적용 단계.** 현장 검증 공개.

![Siemens Erlangen 전자 공장의 자동화 생산 라인](../../site/public/industry-cases/siemens-erlangen-line.webp)

[www.siemens.com/press](https://press.siemens.com/global/en/pressrelease/siemens-partners-nvidia-advance-ai-driven-autonomous-factories)

#### 기술을 어떻게 연결했나

Teamcenter에서 기판 설계와 부품 목록을 가져온다. Process Preparation X가 이 자료를 정리해 기판 조립 디지털 트윈을 만든다. 검사 담당자는 실제 불량 기판이 충분히 쌓이기 전에도 부품 누락이나 위치 오류 같은 예시를 준비할 수 있다.

#### 작업 흐름

1. 기판 설계와 부품 목록
2. Process Preparation X에서 디지털 트윈 구성
3. Cosmos로 정상·결함 이미지 생성
4. 자동 광학 검사 준비

#### 공식 자료와 영상

- [Siemens](https://news.siemens.com/en-us/siemens-nvidia-pcba-digital-twin-factory/)
- [Siemens 공장 사진 및 보도자료](https://press.siemens.com/global/en/pressrelease/siemens-partners-nvidia-advance-ai-driven-autonomous-factories)
- [NVIDIA의 PCB 검사 시연 영상](https://www.youtube.com/watch?v=784YQBiZArk)

#### 이어지는 실습과 가이드

- [Replicator가 만든 RGB·깊이·마스크 검사](labs/replicator-outputs.md)

<!-- case: pepsico-digital-twins | manufacturing | use | Omniverse, Siemens Digital Twin Composer -->
<a name="pepsico-digital-twins"></a>

### PepsiCo, 공장 설비를 바꾸기 전에 디지털 트윈에서 검증

**PepsiCo · 펩시코**

설비를 바꾸기 전에 자재가 공장 안에서 어떻게 흐를지 확인합니다. PepsiCo는 Siemens Digital Twin Composer와 Omniverse로 공장 변경안을 가상 검증합니다.

**공개된 적용 단계.** 미국 초기 적용 · 처리량 20% 개선은 회사 발표의 초기 결과.

#### 공식 자료와 영상

- [PepsiCo](https://www.pepsico.com/en/newsroom/press-releases/2025/pepsico-announces-industry-first-ai-and-digital-twin-collaboration-with-siemens-and-nvidia)

<!-- case: bmw-virtual-factory | manufacturing | use | Omniverse, OpenUSD -->
<a name="bmw-virtual-factory"></a>

### BMW, 공장 레이아웃과 생산 계획을 검토하는 Virtual Factory 확대

**BMW Group**

BMW는 Omniverse에서 공장 배치와 생산 계획을 검토합니다. Virtual Factory에서는 설비 위치를 가상 공장에서 먼저 확인할 수 있습니다.

**공개된 적용 단계.** 생산 계획에 활용·확대.

#### 공식 자료와 영상

- [BMW Group · Virtual Factory](https://www.press.bmwgroup.com/global/article/detail/T0450699EN?forceSitePreference=DESKTOP)

<!-- case: bmw-figure-spartanburg | manufacturing | pilot | Figure 02, Figure 03, Isaac ecosystem -->
<a name="bmw-figure-spartanburg"></a>

### BMW, Spartanburg 공장의 차체 공정에서 Figure 휴머노이드 시험

**BMW·Figure**

Figure 02가 차체 판금 부품을 생산 공정에 올립니다. BMW는 별도의 Figure 03 프로젝트에서 물류 부품을 순서대로 정리하는 작업을 다룹니다.

**공개된 적용 단계.** Figure 02 현장 실적 공개 · Figure 03 별도 프로젝트.

#### 기술을 어떻게 연결했나

Figure 02는 가동 중인 차체 공정에서 판금 부품을 집어 정해진 위치에 넣었다. Figure 03은 별도로 물류 부품 준비 작업을 맡는다. NVIDIA는 Figure가 로봇 개발에 가속 컴퓨팅과 Isaac 생태계를 활용한다고 공개했다. BMW 시험 자료에서 운용한 정책과 GPU의 구체적인 모델명은 공개되지 않았다.

#### 공식 자료와 영상

- [BMW Group · Figure](https://www.press.bmwgroup.com/global/article/detail/T0458778EN?language=en)
- [BMW의 Figure 02 현장 시험 영상](https://b.mw/Figure_02)
- [NVIDIA가 공개한 Figure 개발 기술](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

#### 이어지는 실습과 가이드

- [GR00T 집기·배치 실행 결과 평가](labs/gr00t-placement.md)

<!-- case: kion-warehouse-twin | manufacturing | integration | Omniverse, Mega, Isaac Sim, NavVis -->
<a name="kion-warehouse-twin"></a>

### KION, 창고 스캔을 물류 로봇 시험 환경으로 전환

**KION·NavVis**

KION은 실제 창고를 스캔해 가상 창고를 만듭니다. Omniverse에서 공간을 구성하고 Mega와 Isaac Sim으로 창고에서 움직일 로봇을 개발합니다.

**공개된 적용 단계.** 디지털 트윈 워크플로 공개.

#### 공식 자료와 영상

- [KION Group](https://www.kiongroup.com/en/Newsroom/Story-Categories/Innovation/Article/How-KION-NavVis-and-NVIDIA-are-Collaborating-on-Industrial-Digital-Twins.html?storyid=61568)

<!-- case: gxo-digit | manufacturing | use | Isaac Sim, Isaac Lab, IGX Thor, Halos, Digit -->
<a name="gxo-digit"></a>

### GXO와 Agility, Digit의 물류 상자 운반을 다른 현장으로 확대 추진

**GXO·Agility**

GXO의 조지아 물류센터에서 Digit이 물류 상자를 옮깁니다. 차세대 Digit 5에는 IGX Thor와 Halos를 적용할 예정입니다.

**공개된 적용 단계.** 현장 운영 공개 · 차세대 하드웨어는 계획.

#### 기술을 어떻게 연결했나

조지아 물류센터에서 Digit은 기존 자동화 장비와 함께 상자를 컨베이어에 올린다. 로봇 운영에는 Agility Arc를 쓴다. Agility는 Digit 5의 사람 감지 안전 시스템에 IGX Thor와 Halos를 통합할 계획이다.

#### 공식 자료와 영상

- [GXO · Agility Robotics](https://www.agilityrobotics.com/content/gxo-and-agility-robotics-expand-partnership-to-accelerate-deployment-of-humanoids-in-u-s-operations)
- [Agility Robotics · Digit 5](https://www.agilityrobotics.com/content/agility-robotics-expands-nvidia-collaboration-as-it-prepares-digit-5-for-commercial-scale)
- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

#### 이어지는 실습과 가이드

- [Isaac Lab의 로봇 학습 환경 살펴보기](isaac-lab.md)

<!-- case: amazon-blue-jay | manufacturing | ended | Digital twin, Blue Jay -->
<a name="amazon-blue-jay"></a>

### Amazon, 다중 로봇 팔 Blue Jay 현장 시험 후 운영 종료

**Amazon Robotics**

여러 로봇 팔이 함께 일하는 Blue Jay를 디지털 트윈에서 개발했습니다. Amazon은 사우스캐롤라이나 물류 시설에서 이 시스템을 시험합니다.

**공개된 적용 단계.** 현장 시험 후 운영 종료 · Amazon 후속 공지.

#### 기술을 어떻게 연결했나

Amazon은 현장 시험 전에 장비 배치와 작업 흐름을 시뮬레이션했다. Amazon은 Blue Jay에서 개발한 기술을 다른 시제품과 운영 개선 프로젝트에 활용하고 있다고 밝혔다.

#### 공식 자료와 영상

- [Amazon Robotics](https://www.aboutamazon.com/news/operations/new-robots-amazon-fulfillment-agentic-ai)

<!-- case: foxconn-houston-twin | manufacturing | integration | Omniverse, OpenUSD -->
<a name="foxconn-houston-twin"></a>

### Foxconn, 휴스턴 생산 시설 설계와 검증에 Omniverse 활용

**Foxconn**

Foxconn은 휴스턴의 AI 인프라 생산 시설을 Omniverse에서 설계하고 시뮬레이션합니다.

**공개된 적용 단계.** 공장 설계 워크플로 공개.

#### 공식 자료와 영상

- [NVIDIA · manufacturing](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

<!-- case: foxconn-abb-assembly | manufacturing | pilot | RobotStudio HyperReality, Omniverse -->
<a name="foxconn-abb-assembly"></a>

### Foxconn과 ABB, 정밀 금속 조립을 가상 작업 셀에서 검증

**Foxconn·ABB Robotics**

Foxconn과 ABB는 RobotStudio HyperReality에서 정밀 금속 부품을 가상으로 조립해 봅니다.

**공개된 적용 단계.** 초기 파일럿.

#### 공식 자료와 영상

- [NVIDIA · ABB Robotics](https://blogs.nvidia.com/blog/abb-robotics-omniverse/)

<!-- case: foxconn-skild-assembly | manufacturing | development | Skild Brain, Blackwell production, Isaac ecosystem -->
<a name="foxconn-skild-assembly"></a>

### Foxconn과 Skild AI, 양팔 로봇으로 정밀 조립 자동화 개발

**Foxconn·Skild AI**

Foxconn은 Blackwell 생산 라인의 정밀 조립에 양팔 로봇을 쓰는 기술을 개발합니다. Skild AI의 범용 로봇 지능을 로봇에 연결합니다.

**공개된 적용 단계.** 개발 협력 공개.

#### 공식 자료와 영상

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: tsmc-virtual-fab | manufacturing | integration | Omniverse, Isaac -->
<a name="tsmc-virtual-fab"></a>

### TSMC, 팹 설계는 Omniverse로 검토하고 현장 로봇은 Isaac으로 개발

**TSMC**

TSMC는 Omniverse에서 팹 설계와 건설을 검토합니다. 피닉스 공장에서 특정 작업을 맡을 로봇은 Isaac으로 개발합니다.

**공개된 적용 단계.** 설계·로봇 개발 활용 공개.

#### 공식 자료와 영상

- [NVIDIA · manufacturing](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

<!-- case: wistron-digital-validation | manufacturing | integration | Omniverse, NVIDIA AI -->
<a name="wistron-digital-validation"></a>

### Wistron, 미국 텍사스 조립 공정에 디지털 검증 도입

**Wistron**

Wistron은 Fort Worth에서 조립하는 시스템을 디지털 환경에서 시험하고 검증합니다. 시험에 NVIDIA AI와 Omniverse를 활용합니다.

**공개된 적용 단계.** 검증 워크플로 구축 공개.

#### 공식 자료와 영상

- [NVIDIA · manufacturing](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

<!-- case: samsung-lightwheel-cables | manufacturing | integration | Newton, Lightwheel -->
<a name="samsung-lightwheel-cables"></a>

### 삼성전자와 Lightwheel, 조립 로봇의 케이블 취급을 Newton에서 검증

**삼성전자·Lightwheel**

로봇이 케이블을 다루려면 시뮬레이션에서도 케이블이 비슷하게 움직여야 합니다. 삼성과 Lightwheel은 이 동작에 맞춰 Newton을 보정합니다.

**공개된 적용 단계.** 시뮬레이션 개발 공개.

#### 공식 자료와 영상

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: caterpillar-edge-ai | manufacturing | development | Jetson Thor, Alpamayo 2 Edge, Omniverse -->
<a name="caterpillar-edge-ai"></a>

### Caterpillar, 건설 장비 보조·자율화와 공장 설계에 NVIDIA 기술 적용

**Caterpillar · 캐터필러**

Caterpillar는 Jetson Thor로 구동하는 작업 보조 기능을 시연했습니다. 12월에는 Alpamayo 2 Edge를 활용한 자율 장비 개발을 공개했습니다. 공장 배치 검증에는 Omniverse를 씁니다.

**공개된 적용 단계.** 운전자 보조 시연 · 자율 작업 개발 · 미국 공장 디지털 트윈 파일럿.

#### 공식 자료와 영상

- [Caterpillar](https://www.caterpillar.com/en/news/corporate-press-releases/h/cat-nvidia-collab.html)
- [NVIDIA · Caterpillar](https://blogs.nvidia.com/blog/caterpillar-ces-2026/)
- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: corning-optical-inspection | manufacturing | use | Cosmos, Jetson, Roboflow -->
<a name="corning-optical-inspection"></a>

### Corning과 Roboflow, 광케이블 부품 검사용 결함 데이터 확대

**Corning · 코닝 · Roboflow**

Corning은 광케이블 부품에서 결함을 찾을 수 있도록 Cosmos로 결함 샘플을 만듭니다. 현장 검사에는 Jetson 컴퓨터를 씁니다.

**공개된 적용 단계.** 통합 파트너 Roboflow는 이 검사 사례에서 오탐으로 불합격 처리한 건수가 95% 줄었다고 보고했다.

#### 기술을 어떻게 연결했나

기존 카메라 검사에서 이상으로 표시된 이미지를 RF-DETR이 한 번 더 검사한다. H100에서 학습하고 Jetson Orin NX에서 실행한 모델은 결함 후보의 면적도 확인한다. 오탐 감소와 수율 개선은 통합 파트너가 해당 적용 사례에서 보고한 결과다.

#### 작업 흐름

1. 광케이블 생산 라인 카메라
2. Cosmos로 합성 결함 예시 생성
3. Jetson Orin NX에서 RF-DETR 실행
4. 검출 영역 재검사

#### 공식 자료와 영상

- [NVIDIA · U.S. manufacturing](https://blogs.nvidia.com/blog/america-industrial-expansion-chip-production-jobs-local-suppliers/)
- [Roboflow의 Corning 적용 사례와 검사 이미지](https://roboflow.com/case-studies/corning)

#### 이어지는 실습과 가이드

- [합성 카메라 데이터 검사](labs/replicator-outputs.md)

<!-- case: graymatter-surface-finishing | manufacturing | use | Isaac Sim, Isaac Lab, Newton -->
<a name="graymatter-surface-finishing"></a>

### GrayMatter, 물리 시뮬레이션을 복합재 표면 마감 로봇에 적용

**GrayMatter Robotics·Performance Composites**

GrayMatter Robotics는 복합재 표면을 마감하는 작업을 자동화합니다. 로봇을 개발하는 플랫폼에는 Isaac Sim, Isaac Lab, Newton을 연결합니다.

**공개된 적용 단계.** 플랫폼 통합·적용 작업 공개.

#### 공식 자료와 영상

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: schaeffler-digit | manufacturing | use | Isaac Sim, Isaac Lab, Digit -->
<a name="schaeffler-digit"></a>

### Schaeffler, 시뮬레이션에서 학습한 Digit으로 공장 자재 운반

**Schaeffler·Agility**

Digit이 사우스캐롤라이나 공장에서 자재를 옮깁니다. 공장에 배치할 동작은 Isaac Sim과 Isaac Lab에서 학습하고 검증했습니다.

**공개된 적용 단계.** 현장 적용 공개.

#### 공식 자료와 영상

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<a name="robotics"></a>

## 로봇·월드 모델

<!-- case: lg-cloid-tennessee | robotics | pilot | Cosmos, GR00T, Jetson AGX Thor, CLOiD -->
<a name="lg-cloid-tennessee"></a>

### LG전자, GR00T 기반 CLOiD로 세탁기 공장 조립 작업 시험

**LG전자 · CLOiD**

LG는 CLOiD가 제조 현장에서 물체를 다루도록 개발하고 있습니다. 현장 데이터와 Cosmos, GR00T를 학습에 연결하고, 시뮬레이션 평가와 Jetson AGX Thor 실행으로 이어갑니다.

**공개된 적용 단계.** 테네시 세탁기 공장 부품 취급·조립 시험.

![이 저장소의 Isaac Sim GR00T 집기·배치 실습 장면](../../site/public/showcase/gr00t-placement.jpg)

[이 저장소 실습 화면](labs/gr00t-placement.md)

#### 기술을 어떻게 연결했나

현장에서 부품과 작업 과정을 기록한 뒤 Cosmos로 학습 데이터의 조건을 다양화한다. 학습한 동작은 실제 로봇에 적용하기 전에 시뮬레이션에서 평가한다. 현장 시험에 투입된 라인 수와 장기 운영 규모는 공개되지 않았다.

#### 작업 흐름

1. 제조 현장에서 작업 기록
2. Cosmos로 데이터 증강
3. GR00T 학습과 시뮬레이션 평가
4. Jetson AGX Thor를 탑재한 CLOiD

#### 공식 자료와 영상

- [LG Electronics · Tennessee plant](https://www.lg.com/us/newsroom/home-appliance/lg-electronics-tennessee-plant-produces-10-millionth-laundry-appliance)
- [NVIDIA · AI Day Seoul](https://blogs.nvidia.com/blog/korea-physical-ai-ecosystem/)
- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)
- [LG Data Factory 발표와 CLOiD 사진](https://www.lg.com/global/newsroom/news/corporate/lg-electronics-accelerates-robotics-collaboration-with-nvidia/)

#### 이어지는 실습과 가이드

- [GR00T 집기·배치 실행 결과 평가](labs/gr00t-placement.md)

<!-- case: boston-dynamics-atlas | robotics | integration | Jetson Thor, Isaac Lab, Isaac Sim, Atlas -->
<a name="boston-dynamics-atlas"></a>

### Boston Dynamics, Atlas에 Jetson Thor를 탑재하고 Isaac Lab에서 동작 학습

**Boston Dynamics · 보스턴 다이내믹스 · 현대차그룹**

Boston Dynamics는 Atlas를 Jetson Thor와 Isaac Lab으로 개발합니다. 별도로 마련한 훈련 시설에서는 제조 현장에서 할 작업을 연습합니다.

**공개된 적용 단계.** 기술 통합 공개 · RMAC 1단계 개소.

#### 공식 자료와 영상

- [Boston Dynamics · Atlas](https://bostondynamics.com/news/boston-dynamics-expands-collaboration-with-nvidia/)
- [Boston Dynamics · RMAC](https://bostondynamics.com/news/boston-dynamics-opens-robotics-metaplant-application-center-to-train-humanoid-robots-for-manufacturing-tasks)

<!-- case: abb-robotstudio | robotics | pilot | Omniverse, RobotStudio HyperReality -->
<a name="abb-robotstudio"></a>

### ABB, 로봇 가상 시운전에 물리 검증과 합성 데이터 도입

**ABB Robotics**

설비를 설치하기 전에 로봇 동작을 시험합니다. ABB는 RobotStudio HyperReality의 가상 시운전에 Omniverse의 물리 검증과 합성 데이터를 연결합니다.

**공개된 적용 단계.** 기술 공개 · 일부 조립 공정 파일럿.

#### 공식 자료와 영상

- [ABB Robotics](https://www.abb.com/global/en/news/137409/abb-robotics-and-nvidia-white-paper-defines-transformative-impact-of-physical-ai-on-manufacturing)
- [NVIDIA의 RobotStudio HyperReality 이미지와 워크플로](https://blogs.nvidia.com/blog/abb-robotics-omniverse/)

<!-- case: fanuc-virtual-commissioning | robotics | integration | Omniverse, Isaac, OpenUSD -->
<a name="fanuc-virtual-commissioning"></a>

### FANUC, OpenUSD 로봇 모델로 생산 라인 가상 시운전

**FANUC**

FANUC은 Omniverse와 Isaac을 가상 시운전에 연결합니다. OpenUSD 로봇 모델을 제공해 가상 공장에 로봇을 배치할 수 있게 합니다.

**공개된 적용 단계.** 통합 개발 공개.

#### 공식 자료와 영상

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: yaskawa-virtual-commissioning | robotics | integration | Omniverse, Isaac -->
<a name="yaskawa-virtual-commissioning"></a>

### Yaskawa, 생산 라인과 로봇 작업을 가상 시운전에서 검증

**Yaskawa**

Yaskawa는 Omniverse와 Isaac에서 로봇 작업과 생산 라인을 가상으로 시험합니다.

**공개된 적용 단계.** 통합 개발 공개.

#### 공식 자료와 영상

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: kuka-virtual-commissioning | robotics | integration | Omniverse, Isaac -->
<a name="kuka-virtual-commissioning"></a>

### KUKA, 물리 기반 디지털 트윈에서 로봇 작업 셀 검증

**KUKA**

KUKA는 Omniverse와 Isaac으로 생산 라인의 디지털 트윈을 구성하고, 로봇 작업을 가상으로 시운전합니다.

**공개된 적용 단계.** 통합 개발 공개.

#### 공식 자료와 영상

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: franka-groot | robotics | integration | GR00T, Isaac ecosystem -->
<a name="franka-groot"></a>

### Franka Robotics, GR00T 기반 흐름으로 로봇팔 동작 개발

**Franka Robotics**

Franka는 새 로봇 동작을 개발하면서 GR00T 기반으로 시뮬레이션, 정책 학습, 평가를 이어갑니다.

**공개된 적용 단계.** 기술 공개.

#### 공식 자료와 영상

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)

<!-- case: neura-humanoids | robotics | demo | GR00T, Jetson Thor, Isaac ecosystem -->
<a name="neura-humanoids"></a>

### NEURA Robotics, Jetson Thor와 GR00T 기반 로봇 개발 공개

**NEURA Robotics**

NEURA는 GR00T로 로봇의 새 동작을 개발하고 차세대 휴머노이드에 Jetson Thor를 적용합니다.

**공개된 적용 단계.** 로봇 공개 · 개발 활용.

#### 공식 자료와 영상

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)

<!-- case: humanoid-jetson | robotics | integration | Jetson Thor, GR00T, Isaac ecosystem -->
<a name="humanoid-jetson"></a>

### Humanoid, 휴머노이드에 Jetson Thor를 탑재하고 GR00T로 동작 개발

**Humanoid**

Humanoid는 Jetson Thor를 로봇에 통합합니다. 로봇 동작의 시뮬레이션, 학습, 검증에는 GR00T 기반 흐름을 씁니다.

**공개된 적용 단계.** 하드웨어 통합과 학습 흐름 공개.

#### 공식 자료와 영상

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)

<!-- case: agibot-genie-sim | robotics | integration | Genie Sim 3.0, Isaac Sim, GR00T -->
<a name="agibot-genie-sim"></a>

### AGIBOT, 휴머노이드 개발 환경 Genie Sim을 Isaac Sim에 연결

**AGIBOT**

AGIBOT은 Genie Sim 3.0을 Isaac Sim과 연결하고, GR00T N 모델 도입도 별도로 발표했습니다.

**공개된 적용 단계.** 시뮬레이션 통합·모델 채택 발표.

#### 공식 자료와 영상

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)
- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: universal-robots-skild | robotics | development | Skild Brain, Isaac ecosystem -->
<a name="universal-robots-skild"></a>

### Universal Robots와 Skild AI, 여러 작업에 쓰는 협동로봇 지능 개발

**Universal Robots·Skild AI**

Universal Robots와 Skild AI는 여러 산업 작업에 공통으로 활용할 로봇 지능을 협동로봇에서 개발합니다.

**공개된 적용 단계.** 협력 공개.

#### 공식 자료와 영상

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: fieldai-cosmos | robotics | integration | Cosmos, Isaac -->
<a name="fieldai-cosmos"></a>

### FieldAI, Cosmos로 데이터를 만들고 Isaac에서 로봇 정책 검증

**FieldAI**

FieldAI는 Cosmos로 로봇 학습에 쓸 데이터를 만들고, Isaac 시뮬레이션에서 범용 로봇 정책을 검증합니다.

**공개된 적용 단계.** 개발 흐름 공개.

#### 공식 자료와 영상

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: world-labs-isaac | robotics | integration | Isaac Sim, generative world models -->
<a name="world-labs-isaac"></a>

### World Labs, 생성형 월드 모델의 결과를 Isaac Sim에서 검증

**World Labs**

World Labs의 월드 모델이 만든 공간을 Isaac Sim에 가져와 시뮬레이션에서 쓸 수 있는지 확인합니다.

**공개된 적용 단계.** 시뮬레이션 검증 용도 공개.

#### 기술을 어떻게 연결했나

공개된 역할은 생성과 검증이다. 월드 모델이 장면을 생성하고 Isaac Sim에서 검증한다. 발표에서 에셋 형식과 변환 절차는 공개되지 않았다.

#### 공식 자료와 영상

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

#### 이어지는 실습과 가이드

- [텍스트나 이미지로 3D 장면 생성](labs/worldgen-scenes.md)

<!-- case: disney-newton | robotics | demo | Newton, Warp, Kamino -->
<a name="disney-newton"></a>

### Disney, Warp 기반 물리 시뮬레이션으로 Olaf와 BDX 드로이드 훈련

**Walt Disney Imagineering · 디즈니**

Disney는 Olaf와 BDX Droids의 동작 정책을 훈련합니다. NVIDIA Warp 기반 Kamino를 Newton에 통합해 물리를 계산합니다.

**공개된 적용 단계.** GTC 실물 로봇 시연 · 훈련 방식 공개.

#### 기술을 어떻게 연결했나

Kamino는 Warp로 만든 GPU 가속 물리 시뮬레이터로 Newton에 통합됐다. Disney는 이를 Olaf와 BDX 드로이드의 정책 학습에 사용했다. NVIDIA가 공개한 학습 과제에는 Olaf의 충돌 소음·발열 관리와 BDX 드로이드의 이동이 포함된다.

#### 공식 자료와 영상

- [Walt Disney Imagineering](https://disneyexperiences.com/nvidia-gtc-olaf-robotic-character/)
- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

#### 이어지는 실습과 가이드

- [Newton에서 접촉과 마찰 비교](labs/newton-materials.md)

<!-- case: ptc-onshape-isaac | robotics | development | Onshape, OpenUSD, Isaac Sim -->
<a name="ptc-onshape-isaac"></a>

### PTC, Onshape CAD 설계를 Isaac Sim 로봇 시뮬레이션에 연결

**PTC·FANUC America**

Onshape에서 그린 로봇을 OpenUSD로 옮겨 Isaac Sim에서 설계를 검증하는 연결을 개발합니다.

**공개된 적용 단계.** 통합 워크플로 발표.

#### 공식 자료와 영상

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<a name="engineering"></a>

## 엔지니어링·의료

<!-- case: samsung-physicsnemo | engineering | integration | PhysicsNeMo, CUDA-X, cuDSS, cuEST -->
<a name="samsung-physicsnemo"></a>

### 삼성전자, PhysicsNeMo를 반도체 열·구조 해석에 적용

**삼성전자**

삼성은 PhysicsNeMo가 추정한 소재 물성을 반도체의 열·구조 해석에 사용합니다. 계산에는 CUDA 라이브러리를 활용합니다.

**공개된 적용 단계.** 공동 연구·특정 벤치마크 공개.

#### 공식 자료와 영상

- [Samsung Electronics](https://semiconductor.samsung.com/kr/news-events/tech-blog/samsung-showcases-ai-driven-semiconductor-engineering-research-and-collaboration-with-nvidia-at-nvidia-ai-day-seoul-2026/)

<!-- case: honda-fluent | engineering | use | Ansys Fluent, Grace Blackwell -->
<a name="honda-fluent"></a>

### Honda, GPU 가속 Fluent로 차량 공력 해석 속도 높여

**Honda**

Honda는 Synopsys Ansys Fluent로 차량 주변의 공기 흐름을 해석합니다. Grace Blackwell에서 계산을 가속합니다.

**공개된 적용 단계.** 개발 워크플로 적용 · NVIDIA 공개 비교 결과.

#### 공식 자료와 영상

- [NVIDIA · industrial software](https://nvidianews.nvidia.com/news/nvidia-and-global-industrial-software-giants-bring-design-engineering-and-manufacturing-into-the-ai-era)

<!-- case: rivian-simulia | engineering | use | SIMULIA Abaqus, PowerFlow, NVIDIA accelerated computing -->
<a name="rivian-simulia"></a>

### Rivian, GPU 가속 SIMULIA 도구로 차량 설계 검증

**Rivian·Dassault Systèmes**

Rivian은 NVIDIA 가속 인프라에서 SIMULIA Abaqus와 PowerFlow를 실행해 차량을 시뮬레이션합니다.

**공개된 적용 단계.** 엔지니어링 적용 공개.

#### 공식 자료와 영상

- [NVIDIA · industrial software](https://nvidianews.nvidia.com/news/nvidia-and-global-industrial-software-giants-bring-design-engineering-and-manufacturing-into-the-ai-era)

<!-- case: ansys-virtual-wind-tunnel | engineering | integration | Omniverse, Ansys Fluent, Grace Hopper -->
<a name="ansys-virtual-wind-tunnel"></a>

### Ansys, Fluent 유체 해석을 가상 풍동에 연결

**Ansys**

Fluent의 유체 계산 결과를 가상 풍동에서 볼 수 있도록 합니다. Ansys는 NVIDIA Omniverse Blueprint로 시각화와 검토를 연결합니다.

**공개된 적용 단계.** 기술 통합과 유체 해석 사례 공개.

#### 공식 자료와 영상

- [NVIDIA · virtual wind tunnel](https://nvidianews.nvidia.com/news/nvidia-announces-omniverse-real-time-physics-digital-twins-with-industry-software-leaders)

<!-- case: cadence-ascendance | engineering | use | Cadence Fidelity, NVIDIA GPUs -->
<a name="cadence-ascendance"></a>

### Ascendance, GPU 가속 공력 해석으로 하이브리드 항공기 설계 검토

**Cadence·Ascendance**

Ascendance는 하이브리드 전기 추진과 수직 이착륙 때 공기가 어떻게 흐르는지 검토합니다. NVIDIA GPU에서 Cadence Fidelity를 실행합니다.

**공개된 적용 단계.** 엔지니어링 적용 공개.

#### 공식 자료와 영상

- [NVIDIA · industrial software](https://nvidianews.nvidia.com/news/nvidia-and-global-industrial-software-giants-bring-design-engineering-and-manufacturing-into-the-ai-era)

<!-- case: ge-healthcare-autonomous-imaging | engineering | development | Isaac for Healthcare, Cosmos, Omniverse, Jetson -->
<a name="ge-healthcare-autonomous-imaging"></a>

### GE HealthCare와 NVIDIA, 자율 X선·초음파 장비 공동 개발 추진

**GE HealthCare**

GE HealthCare는 자율 X선과 초음파를 연구합니다. Isaac for Healthcare, Cosmos, Omniverse와 Jetson 계열 플랫폼을 활용할 계획입니다.

**공개된 적용 단계.** 개발 협력 발표.

#### 공식 자료와 영상

- [GE HealthCare](https://investor.gehealthcare.com/news-releases/news-release-details/ge-healthcare-and-nvidia-reimagine-diagnostic-imaging-autonomous)

<!-- case: medtronic-holoscan | engineering | development | Holoscan, IGX, GI Genius AI Access -->
<a name="medtronic-holoscan"></a>

### Medtronic, 실시간 내시경 AI 개발을 위한 GI Genius 플랫폼 공개

**Medtronic**

Medtronic은 외부 개발자가 GI Genius용 의료 AI를 개발할 수 있도록 AI Access 운영 환경에 Holoscan과 IGX를 도입합니다.

**공개된 적용 단계.** 플랫폼 도입 발표 · 2023년 선행 사례.

#### 공식 자료와 영상

- [Medtronic](https://news.medtronic.com/2023-03-22-Medtronic-to-boost-AI-innovation-with-new-platform-introduction)

<!-- case: applied-materials-ginestra | engineering | use | CUDA-X, Ginestra -->
<a name="applied-materials-ginestra"></a>

### Applied Materials, CUDA-X로 소재 물리 시뮬레이션 가속

**Applied Materials**

Applied Materials는 소재의 물리 동작을 계산하는 Ginestra를 CUDA-X로 가속합니다.

**공개된 적용 단계.** 엔지니어링 적용 공개 · CPU 대비 최대 10배는 NVIDIA 발표의 비교값.

#### 공식 자료와 영상

- [NVIDIA · U.S. manufacturing](https://blogs.nvidia.com/blog/america-industrial-expansion-chip-production-jobs-local-suppliers/)

<!-- case: xrlabs-surgical-imaging | engineering | pilot | Holoscan, IGX Thor -->
<a name="xrlabs-surgical-imaging"></a>

### XRlabs, 수술 영상에 실시간 기구 추적과 해부학 정보 표시

**XRlabs·Lenox Hill Hospital**

수술 영상과 위치 정보를 맞춰 기구의 위치를 화면에 표시합니다. XrLabs는 영상 처리와 추적에 Holoscan과 IGX Thor를 사용합니다.

**공개된 적용 단계.** 초기 인체 적용 사례 공개.

#### 공식 자료와 영상

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: rovex-patient-transport | engineering | integration | Jetson AGX Orin, Isaac Sim -->
<a name="rovex-patient-transport"></a>

### Rovex, 병상 이송 로봇을 Isaac Sim에서 시험

**Rovex**

Rovex는 병원 운반 로봇의 컴퓨터로 Jetson AGX Orin을 씁니다. Isaac Sim에서는 운반 상황과 합성 데이터를 준비합니다.

**공개된 적용 단계.** 개발·시험 흐름 공개.

#### 공식 자료와 영상

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<a name="field"></a>

## 농업·건설

<!-- case: aigen-field-robots | field | use | Jetson Orin NX, Cosmos, Alchemy -->
<a name="aigen-field-robots"></a>

### Aigen, Jetson으로 태양광 제초 로봇을 구동하고 Cosmos로 학습 데이터 생성

**Aigen**

태양광으로 움직이는 Element가 밭에서 잡초를 제거합니다. Aigen은 Jetson Orin NX를 탑재하고, 현장 기록과 Cosmos로 학습 데이터를 만듭니다.

**공개된 적용 단계.** 제품 적용과 데이터 개발 흐름 공개.

#### 공식 자료와 영상

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: bonsai-robotics-cosmos | field | integration | Cosmos, Bonsai World -->
<a name="bonsai-robotics-cosmos"></a>

### Bonsai Robotics, 낯선 지형을 가상으로 만들어 자율 농기계 시험

**Bonsai Robotics**

Bonsai Robotics는 자율 농기계를 시험할 수 있도록 가상 지형과 특수 조건을 만듭니다. 이 과정에 Cosmos와 가속 컴퓨팅을 씁니다.

**공개된 적용 단계.** 시뮬레이션 활용 공개.

#### 공식 자료와 영상

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: burro-isaac-sim | field | use | Isaac Sim, field robot telemetry -->
<a name="burro-isaac-sim"></a>

### Burro, 현장 로봇 기록과 Isaac Sim으로 자율 운반 기능 개선

**Burro**

Burro는 17개국에 배치한 로봇 800대 이상에서 현장 데이터를 얻습니다. 이 기록과 Isaac Sim으로 운반·견인 기능을 평가합니다.

**공개된 적용 단계.** 현장 배치와 개발 환경 공개.

#### 공식 자료와 영상

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: bedrock-autonomous-excavators | field | use | Jetson, edge machine learning -->
<a name="bedrock-autonomous-excavators"></a>

### Bedrock, 상업 건설 현장에 Jetson 기반 자율 굴착기 배치

**Bedrock Robotics**

Bedrock의 자율 굴착기가 네바다와 텍사스 상업 건설 현장에서 작업합니다. 기계학습 모델은 장비의 Jetson에서 실행합니다.

**공개된 적용 단계.** 현장 배치 사례 · 기업 공개.

#### 공식 자료와 영상

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)
