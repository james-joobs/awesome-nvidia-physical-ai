# AnomalyGen

[← 프로젝트 홈](../../README.ko.md) · [English](../en/anomalygen.md)

AnomalyGen은 외관 검사용 결함 이미지와 결함 부위를 표시한 마스크를 만듭니다. 표면의 흠집을 재현하려면 실제 흠집이 있는 사진과 정상 제품 사진으로 해당 결함에 맞는 어댑터를 학습합니다.

## 결함 위치와 이미지 생성의 연결

![AnomalyGen 공식 Auto Mask Placement 워크플로](https://raw.githubusercontent.com/NVIDIA/cdf-anomalygen/main/anomalygen/auto_mask_placement/gui/frontend/public/detail_workflow.png)

그림 속 Auto Mask Placement는 정해진 규칙에 따라 기존 결함 마스크를 배치합니다. 기본 방식인 Agentic Mask Generation에서는 시각·언어 모델이 후보 영역을 제안하고 평가한 뒤 수정합니다. 두 방식 모두 이미지의 어느 위치에 결함을 만들지 정합니다. [공식 워크플로](https://github.com/NVIDIA/cdf-anomalygen#overview) · [Agentic Mask Generation](https://github.com/NVIDIA/cdf-anomalygen/blob/main/docs/tutorial/texture/3-agentic-mask-generation.md)

```mermaid
flowchart LR
    A["실제 결함 이미지와 마스크"] --> B["결함별 LoRA 학습"]
    C["정상 이미지와 대상 마스크"] --> D["영역 마스킹 후 잠재 표현 인코딩"]
    E["결함 텍스트 프롬프트"] --> F["확산 모델의 생성 조건"]
    D --> F
    B --> F
    F --> G["생성 이미지 디코딩"]
    G --> H["점수 평가, 개선, 의사 라벨 내보내기"]
```

그림에서 어댑터 학습에 쓰는 사진과 이미지 생성에 쓰는 입력을 구분해 보세요. 생성한 이미지는 실제 결함 사진과 비교해 점수를 매깁니다. 점수가 높은 후보를 골라 인스턴스 주석이나 분류용 라벨로 내보낼 수 있습니다. [공식 평가와 개선 문서](https://github.com/NVIDIA/cdf-anomalygen/blob/main/docs/tutorial/texture/6-evaluation-and-refinement.md)

## 활용 예시 — 유리 표면 흠집 생성

실제 흠집 사진 일부를 검증용으로 따로 둡니다. 정상 사진에 마스크를 씌우고 지정한 영역 안에만 흠집이 생겼는지 확인하세요. 조명이 비슷한 조건에서 실제 흠집과도 비교해 보세요. 마지막으로 합성 사진을 학습에 쓴 분류기와 쓰지 않은 분류기를 같은 검증용 사진으로 평가합니다. [유리 마스크 데이터셋](https://huggingface.co/datasets/nvidia/Cosmos-AnomalyGen-Glass-Masks)

코드, 기본 가중치, 어댑터, 입력 데이터의 조건을 각각 확인합니다. [공식 저장소](https://github.com/NVIDIA/cdf-anomalygen)
