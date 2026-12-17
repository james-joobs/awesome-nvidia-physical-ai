# Cosmos Xenna

[← 프로젝트 홈](../../README.ko.md) · [English](../en/cosmos-xenna.md)

Cosmos Xenna는 영상 디코딩이나 태깅 같은 데이터 처리 단계를 여러 Ray 워커에 나눠 맡깁니다.

> **제한적 유지보수**

## 아키텍처와 데이터 흐름

각 처리 단계의 워커를 Ray 액터로 만들고 오케스트레이터가 한 단계의 데이터를 다음 단계로 전달합니다. 스트리밍 자동 확장은 처리량에 맞춰 자원을 배치합니다. NeMo Curator 문서에서는 Xenna 실행기를 설명하고 Cosmos Curator에는 Ray Data 경로도 있습니다.

```mermaid
flowchart LR
    N0["Ray 소스 작업"] --> N1["CPU 디코딩 워커"] --> N2["GPU 태깅 워커"] --> N3["정제 클립 레코드"]
```

아래 공식 자료를 참고해 그린 개념도입니다.

## 피지컬 AI 활용 예시

클립 파이프라인에서 디코딩과 GPU 태깅 처리량을 나눠 측정합니다. 병목이 줄어들도록 워커 구성을 조정하고 큐와 실패를 기록합니다. 단일 워커의 기준 결과와 최종 레코드를 대조합니다.

## 검증할 항목

공식 저장소는 제한적 유지보수 상태를 명시합니다. Xenna 의존성을 추가하기 전에 정제 도구 릴리스의 실행 백엔드와 버전을 확인합니다.

## 공개 범위와 라이선스

저장소 코드에는 Apache-2.0이 적용됩니다. 모델 가중치와 외부 서비스, 의존성은 이용 조건이 다를 수 있습니다.

## 공식 자료

- [저장소](https://github.com/nvidia-cosmos/cosmos-xenna)
- [공식 Curator 실행기 통합](https://docs.nvidia.com/nemo/curator/about/concepts/video/architecture)
- [저장소 라이선스](https://github.com/nvidia-cosmos/cosmos-xenna/blob/HEAD/LICENSE)

## 관련 가이드

[NeMo Curator](nemo-curator.md) · [Cosmos Curator](cosmos-curator.md)
