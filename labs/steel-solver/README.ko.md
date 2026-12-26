# Steel 솔버 실습: 스크립트와 출처

[실습 가이드](../../docs/ko/labs/steel-solver.md) · [English](README.md)

| 파일 | 하는 일 | 필요한 것 |
| --- | --- | --- |
| `steel.py` | 비탈, 상자 탑, 휴머노이드 장면을 솔버만 바꿔 계산합니다. 비탈과 탑은 GPU 없이도 됩니다. | Newton 1.9 |
| `render.py` | `towers.npz`로 실습 영상을 만듭니다. | NumPy, Pillow, FFmpeg |
| `check.py` | `recorded.json`, `towers.npz`와 가이드의 표를 대조합니다. | NumPy |

`recorded.json`의 `slope`, `stack`, `worlds`는 `steel.py`로 잰 값이고 `presets`는 Steel 저장소의 측정 도구로 잰 값입니다. 모두 NVIDIA GB10에서 쟀습니다. `towers.npz`에는 영상에 나온 탑 네 개의 상자 위치가 프레임마다 들어 있습니다.

## 출처

- [Newton](https://github.com/newton-physics/newton) 1.9.0, Apache-2.0. 휴머노이드 모델은 Newton에 들어 있는 예제 파일입니다.
- [Steel](https://github.com/skild-ai/steel), Apache-2.0. Skild AI가 NVIDIA와 함께 만들었습니다.
- 비탈과 탑 장면, 측정 코드는 이 실습에서 새로 만들었습니다.
