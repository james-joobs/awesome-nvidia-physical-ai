# Steel 솔버는 정말 더 빠를까? Newton에서 직접 재 보기

## 어떻게 동작하나요?

### 솔버를 바꾸면 무엇이 달라지나요?

상자를 바닥에 놓으면 물리 엔진은 시간을 잘게 나눠 다음 위치를 계산합니다. 이 한 칸을 **스텝**이라고 합니다. 스텝마다 상자가 바닥을 뚫지 않게 막는 힘을 찾는 프로그램이 **솔버**입니다. 솔버는 답을 어림잡고 조금씩 고치는 일을 되풀이합니다. 이 횟수를 **반복**이라고 합니다.

Newton에서는 장면을 그대로 두고 솔버만 바꿀 수 있습니다. Steel은 Skild AI가 NVIDIA와 함께 만든 솔버로, Newton 1.8부터 실험 기능으로 들어 있습니다. 개발사는 로봇 작업 20가지에서 PhysX보다 평균 3.8배 빨랐다고 발표했습니다. 이 실습에서는 PhysX 대신 Newton 안에 있는 세 솔버를 비교합니다. [발표 글](https://www.skild.ai/blogs/steel) · [Steel 저장소](https://github.com/skild-ai/steel) · [Newton](https://github.com/newton-physics/newton)

| 솔버 | 이번 실습의 반복 횟수 | 접촉을 다루는 방식 |
| --- | --- | --- |
| XPBD | 8회 | 겹친 물체의 위치를 바로 밀어냅니다. |
| MuJoCo Warp | 최대 100회. 답에 가까워지면 먼저 멈춥니다. | 접촉을 조금 눌리는 스프링처럼 다룹니다. |
| Steel | 12회(기본값) | 접촉마다 필요한 충격량을 차례로 고칩니다. |

### 먼저 예상해 보세요

1kg 상자 다섯 개를 쌓고 맨 위에 100kg 상자를 올립니다. 현실이라면 그대로 서 있어야 합니다. 무거운 물체를 가벼운 물체가 받치는 장면은 솔버가 어려워하는 문제입니다.

**영상을 보기 전에 답을 적어 보세요.** 어느 탑이 무너질까요? XPBD 8회, MuJoCo, Steel 12회, Steel 64회 가운데 고르세요.

### 영상에서는 무엇을 보나요?

탑 네 개를 세 배 느리게 보여 줍니다. 빨간 상자가 100kg입니다. 3초 안에 Steel 12회의 탑이 기울다가 무너집니다. 같은 Steel도 64회 반복하면 서 있습니다. XPBD의 탑은 무너지지는 않지만 눌렸다가 튀어 오르기를 되풀이합니다.

Steel도 반복 횟수를 늘리면 이 탑을 버티게 할 수 있습니다. 다만 기본 설정이 모든 장면에 맞지는 않습니다.

## 직접 실행하기

### GPU 없이 탑 쌓아 보기

Python 3.12에서 확인했습니다. 이 저장소 폴더에서 터미널을 열고 실행하세요. 첫 실행에서는 코드를 컴파일하느라 시간이 걸립니다. Arm 기반 Linux에서 CPU만으로 돌렸을 때 명령마다 1분이 안 걸렸습니다.

```sh
python3 -m venv .venv-steel
.venv-steel/bin/python -m pip install -r labs/steel-solver/requirements.txt
.venv-steel/bin/python labs/steel-solver/steel.py stack --device cpu
.venv-steel/bin/python labs/steel-solver/steel.py stack --device cpu --solvers steel --ratio 100 --iterations 16 32 64 128
```

`top_sink_mm`은 5초 뒤 맨 위 상자가 원래 높이보다 내려온 거리이고, `standing`은 탑이 서 있는지를 나타냅니다.

### 답을 아는 문제로 확인하기

기울기 20도인 비탈에 상자를 놓습니다. 미끄러진 거리는 물리 공식으로 구할 수 있어서 솔버의 오차가 바로 보입니다. 마찰 계수가 0.5면 상자는 움직이지 않아야 합니다.

```sh
.venv-steel/bin/python labs/steel-solver/steel.py slope --device cpu
.venv-steel/bin/python labs/steel-solver/steel.py slope --device cpu --solvers steel --mu 0.2 --substeps 1 2 8 16
```

`--substeps`는 60분의 1초인 한 프레임을 몇 스텝으로 나눌지 정합니다.

### NVIDIA GPU에서 휴머노이드 4,096개 돌리기

Linux와 NVIDIA GPU가 필요합니다. 휴머노이드가 바닥에 넘어진 채 관절을 계속 움직입니다.

```sh
.venv-steel/bin/python labs/steel-solver/steel.py worlds --count 4096 --solvers mujoco steel --substeps 1 4
.venv-steel/bin/python labs/steel-solver/steel.py worlds --count 4096 --solvers steel --iterations 2 --substeps 1 4
```

### 개발사의 측정 도구 써 보기

Steel 저장소에는 솔버마다 설정을 맞춰 둔 예제와 측정 도구가 있습니다. Newton 정식판이 아니라 개발용 버전을 설치하므로 환경을 따로 만듭니다.

```sh
git clone https://github.com/skild-ai/steel.git runs/steel
git -C runs/steel checkout 6386f2a0fb0006b2998a05e890b7140f75b079de
python3 -m venv .venv-shelf
.venv-shelf/bin/python -m pip install -e runs/steel/examples
cd runs/steel/examples
../../../.venv-shelf/bin/python -m shelf bench robot_g1 --solver steel --world-count 4096 --frames 200
../../../.venv-shelf/bin/python -m shelf bench robot_g1 --solver mujoco --world-count 4096 --frames 200
```

## 결과 확인하기

### 얼마나 더 빠른가요?

개발사의 도구와 설정을 그대로 써서 NVIDIA GB10에서 네 번씩 쟀습니다. 로봇 4,096대를 동시에 돌렸고 값은 중앙값입니다.

| 로봇, 솔버 | 프레임당 스텝 | 프레임 하나의 시간 | 스텝 하나의 시간 |
| --- | ---: | ---: | ---: |
| Unitree G1, Steel | 1 | 4.2ms | 4.2ms |
| Unitree G1, MuJoCo | 6 | 32.8ms | 5.5ms |
| ANYmal D, Steel | 1 | 1.4ms | 1.4ms |
| ANYmal D, MuJoCo | 4 | 5.7ms | 1.4ms |

![G1과 ANYmal D에서 스텝 하나와 프레임 하나를 계산할 때 Steel이 몇 배 빠른지 비교](../../../assets/lessons/steel-solver/speed.ko.svg)

프레임으로 재면 Steel이 G1에서 7.8배, ANYmal D에서 4.0배 빠릅니다. 스텝으로 재면 1.3배와 1.0배입니다. Steel 설정은 프레임을 한 스텝으로 끝내고, MuJoCo 설정은 네 번이나 여섯 번으로 나눕니다. 빨라진 이유는 대부분 여기에 있습니다. 그렇다면 스텝을 크게 잡아도 결과가 괜찮은지 확인해야 합니다.

### 스텝을 크게 잡아도 괜찮을까요?

같은 휴머노이드 4,096개를 GB10에서 세 번씩 돌렸습니다. 파고든 깊이는 마지막 순간에 몸이 바닥 아래로 가장 깊이 들어간 거리입니다. 표에는 세 번 가운데 중앙값을 적었습니다.

| 솔버 | 프레임당 스텝 | 1초를 계산한 시간 | 파고든 깊이 |
| --- | ---: | ---: | ---: |
| MuJoCo | 1 | 0.15초 | 96.2mm |
| MuJoCo | 4 | 0.52초 | 39.6mm |
| Steel, 12회 | 1 | 0.41초 | 6.1mm |
| Steel, 12회 | 4 | 1.62초 | 0.5mm |
| Steel, 2회 | 1 | 0.24초 | 8.9mm |
| Steel, 2회 | 4 | 0.96초 | 2.9mm |

스텝 수가 같으면 이 장면에서는 MuJoCo가 Steel 기본 설정보다 약 3배 빠릅니다. 그런데 Steel은 스텝을 하나만 써도 훨씬 얕게 파고듭니다. 반복을 2회로 줄인 Steel 한 스텝은 MuJoCo 네 스텝보다 두 배쯤 빠르고, 파고든 깊이는 4분의 1 이하입니다.

MuJoCo의 깊이는 솔버의 한계만 보여 주는 값이 아닙니다. MuJoCo는 접촉이 조금 눌리도록 설계됐고, 얼마나 눌릴지는 모델 파일에서 정합니다. 접촉을 단단하게 바꾸면 결과가 달라집니다.

### 비탈에서는 얼마나 정확한가요?

2초 뒤 상자가 있어야 할 곳과의 차이입니다. 프레임당 네 스텝을 썼습니다.

| 솔버 | 미끄러지는 상자(정답 3.023m) | 멈춰 있어야 하는 상자 |
| --- | ---: | ---: |
| XPBD | 6.3mm | 13.9mm |
| MuJoCo | 6.5mm | 3.7mm |
| Steel | 6.3mm | 0.0mm |

미끄러지는 상자의 오차는 솔버보다 스텝 크기가 정합니다. Steel에서 프레임당 스텝을 1, 2, 4, 8, 16으로 늘리면 오차가 25.2, 12.6, 6.3, 3.1, 1.5mm로 매번 절반이 됩니다. 멈춰 있어야 하는 상자에서는 솔버의 차이가 드러납니다. Steel만 제자리에 있었습니다.

### 탑은 언제 무너지나요?

5초 뒤 맨 위 상자가 내려온 거리입니다.

| 맨 위 상자의 무게 | XPBD 8회 | MuJoCo | Steel 12회 | Steel 64회 |
| --- | ---: | ---: | ---: | ---: |
| 1kg | 6.4mm | 0.9mm | 1.0mm | 재지 않음 |
| 10kg | 16.0mm | 2.5mm | 4.6mm | 재지 않음 |
| 100kg | 155.8mm | 12.3mm | 무너짐 | 7.3mm |

100kg에서 Steel은 16회까지 무너졌고 32회부터 섰습니다. 무너지는 모양은 실행할 때마다 다릅니다. XPBD도 어떤 실행에서는 5초 안에 무너졌습니다. 내 장면에 무게 차이가 큰 물체가 있다면 반복 횟수부터 늘려 보세요.

### 이해했는지 확인하기

- "4배 빠르다"는 발표를 보면 스텝당 시간인지 프레임당 시간인지 왜 물어봐야 할까요?
- 로봇 손이 무거운 공구를 드는 장면이라면 이 실습의 어느 결과를 먼저 떠올려야 할까요?

[측정 기록](../../../labs/steel-solver/recorded.json) · [스크립트와 출처](../../../labs/steel-solver/README.ko.md) · [Newton 안내](../newton.md) · [NeDO 실습: 학습된 솔버](nedo-optimizer.md)
