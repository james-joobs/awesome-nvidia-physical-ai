# Isaac Lab과 Newton으로 Microduck 보행 학습하기

## 동작 원리

### 무엇을 보고 발을 움직일까요?

Isaac Lab에서 로봇의 목표 속도를 정합니다. 로봇의 자세와 움직임을 관측해 숫자로 나타냅니다. 정책은 이 관측값을 읽고 각 관절을 어떻게 움직일지 계산합니다. Newton은 발이 바닥에 닿는 위치와 힘, 몸이 균형을 잃는지 등을 물리적으로 계산합니다. 다음 스텝에서는 그 결과가 새 관측값이 됩니다. [Isaac Lab Microduck 설정](https://isaac-sim.github.io/IsaacLab/main/source/how-to/train_microduck.html)

### 512개 연습장에서 한 정책이 배우는 과정

이 실습은 512개 환경에서 같은 정책을 실행해 여러 관측·행동·보상 기록을 모읍니다. **보상**은 로봇이 목표 속도를 얼마나 잘 따라갔는지처럼 과제의 기준에 맞춰 동작을 평가한 점수입니다. RSL-RL은 모은 경험으로 정책의 가중치를 갱신합니다. 종료 조건을 충족하거나 시간 제한에 도달한 에피소드는 초기화해 다음 시도를 시작합니다. [NVIDIA의 Microduck 학습 파이프라인](https://huggingface.co/blog/nvidia/microduck-isaac-lab-sim-to-real)

```json
{ "iteration": 499, "mean_reward": 32.69, "mean_episode_length": 421.18 }
```

위 값은 [테스트 기록](../../../labs/microduck/recorded.json)에서 마지막 학습 반복의 일부입니다. `mean_reward`는 과제 보상이고 `mean_episode_length`는 평균 스텝 수입니다. 보행 속도나 초 단위의 시간으로 그대로 읽지 않습니다. 재생은 `model_499.pt`의 학습된 가중치를 사용해 새 관측마다 동작을 정합니다. 별도의 ONNX 파일은 내보낸 정책이며, 시뮬레이션 재생은 실제 로봇에서의 검증과 구분합니다.

## 따라 하기

**준비물** · 새 학습은 RTX 머신에서 합니다. [NVIDIA Microduck 설정](https://huggingface.co/blog/nvidia/microduck-isaac-lab-sim-to-real)을 따라 Isaac Lab `d7e49f0` 환경과 `uv`를 준비합니다. 아래는 Isaac Lab을 홈 폴더에 받았다는 예입니다.

### 1. 보행 정책 학습하기

이 레포 폴더에서 터미널을 엽니다. Isaac Lab을 다른 곳에 받았다면 첫 줄의 경로를 바꾸세요. 학습 중에는 터미널에 반복 횟수와 보상이 표시됩니다. 이 예제는 가상 환경 512개로 500회 학습합니다.

```sh
ISAAC_LAB_DIR="$HOME/IsaacLab"
bash labs/microduck/train.sh "$ISAAC_LAB_DIR"
```

### 2. 학습을 마친 로봇 재생하기

프롬프트가 돌아오면 로그에 나온 `model_499.pt` 경로를 확인합니다. 아래 첫 줄의 예시를 내 파일의 전체 경로로 바꾼 뒤, 같은 터미널에서 두 줄을 실행합니다. 재생은 학습된 정책으로 가상 로봇을 걷게 합니다.

```sh
CHECKPOINT="/actual/training/path/model_499.pt"
bash labs/microduck/play.sh "$ISAAC_LAB_DIR" "$CHECKPOINT"
```

함께 제공하는 [ONNX 파일](../../../labs/microduck/policy.onnx)은 다른 런타임으로 내보낸 모델입니다. 위 Isaac Lab 재생에서는 학습으로 생성한 `.pt` 파일을 사용합니다. 공개 모델은 가중치가 포함된 단일 파일이며 디버그 메타데이터를 제거했습니다. 관측값 61개를 받아 관절 목표값 14개를 출력합니다. 별도 환경에 `onnxruntime==1.32.0`을 설치한 뒤 `python labs/microduck/check_policy.py`로 GPU 없이 입출력을 확인할 수 있습니다. 원본 내보내기 결과와의 비교는 [검사 기록](../../../labs/microduck/policy-publication.json)에 남겼습니다.

## 테스트 결과

내 실행에서는 보상이 학습 초반보다 올라가는지, 로봇이 목표 속도로 걷는지 확인합니다. 보상은 주어진 목표를 얼마나 잘 따랐는지 나타내는 점수입니다.

**GPU 없이 기존 학습 기록 읽기** · 이 레포 폴더에서 아래 명령을 실행합니다. 학습을 다시 실행할 필요는 없습니다. 저장된 로그에서 처음과 마지막 50회의 평균을 각각 계산합니다.

```sh
python3 labs/microduck/read_training.py labs/microduck/training-metrics.txt ./runs/microduck-metrics
```

촬영 당시 평균 보상은 0.65에서 23.46으로, 에피소드 길이는 35.50스텝에서 320.94스텝으로 늘었습니다. [촬영 당시 학습 기록](../../../labs/microduck/recorded.json)
