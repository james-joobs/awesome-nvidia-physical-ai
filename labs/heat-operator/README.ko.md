# 부품 온도 실습: 스크립트와 출처

[실습 가이드](../../docs/ko/labs/heat-operator.md) · [English](README.md)

| 파일 | 하는 일 | 필요한 것 |
| --- | --- | --- |
| `heat.py` | 두 소재로 된 부품을 만들고 온도를 계산합니다. 직접 실행하면 공식으로 구한 답과 비교합니다. | PyTorch |
| `train.py` | FNO를 학습하고 오차와 시간을 솔버와 비교합니다. `--small`은 GPU 없이도 됩니다. | PyTorch, neuraloperator 또는 PhysicsNeMo |
| `render.py` | `parts.npz`로 실습 영상을 만듭니다. | NumPy, Pillow, FFmpeg |
| `check.py` | `recorded.json`, `parts.npz`와 가이드의 표를 대조합니다. | NumPy |

`recorded.json`에는 라이브러리마다 두 학습 범위를 세 번씩 학습한 결과와 작은 실행의 결과가 들어 있습니다. `parts.npz`는 조건마다 첫 번째 시험 부품의 소재, 열원, 솔버의 답, 두 모델의 예측입니다. 예측은 neuraloperator로 처음 학습한 모델에서 얻었습니다. 온도에는 단위가 없습니다.

## 출처

- 모델: Zongyi Li 외, [Fourier Neural Operator for Parametric Partial Differential Equations](https://arxiv.org/abs/2010.08895).
- [neuraloperator](https://github.com/neuraloperator/neuraloperator) 2.0.0, MIT. NVIDIA 제품이 아닌 별도 오픈소스 프로젝트입니다.
- [NVIDIA PhysicsNeMo](https://github.com/NVIDIA/physicsnemo) 2.3.0, Apache-2.0.
- 부품과 솔버, 학습 코드는 이 실습에서 새로 만들었습니다. 외부 데이터는 쓰지 않습니다.
