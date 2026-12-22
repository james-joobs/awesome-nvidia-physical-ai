# NeDO 실습: 스크립트와 출처

[실습 가이드](../../docs/ko/labs/nedo-optimizer.md) · [English](README.md)

| 파일 | 하는 일 | 필요한 것 |
| --- | --- | --- |
| `prepare.py` | 솔버 코드와 가중치를 정해진 버전으로 내려받아 확인합니다. | Git |
| `laptop.py` | 학습된 최적화기로 막대를 풀고 뉴턴법의 답과 비교합니다. | NumPy, SciPy, PyTorch |
| `reference.py` | 같은 막대를 배정밀도 뉴턴법으로 풉니다. | NumPy |
| `measure.py` | GPU에서 천과 막대 장면을 실행하고 잔차와 시간을 기록합니다. | Linux, NVIDIA GPU |
| `count.py`, `contacts.py` | 저장한 천에서 모서리가 삼각형을 뚫은 곳을 셉니다. | NumPy, SciPy |
| `render.py` | 저장한 위치로 실습 영상을 만듭니다. | PyVista, FFmpeg |
| `limits.py` | 시스템 메모리를 8GB 쓰면 실행을 멈춥니다. | |
| `check.py` | `recorded.json`을 저장된 막대 위치와 대조합니다. | NumPy |

`recorded.json`에는 버전, 잔차 곡선, 프레임별 접촉 수, 막대 실행별 오차가 들어 있습니다. 천은 두 번 실행하고 시간은 네 번 쟀습니다. 막대는 설정마다 한 번씩 쟀습니다.

## 출처

- 솔버: [NeDO](https://github.com/zhojyu/nedo), Jingyu Zhou, Chenyang Zhou, Junjie Cao, Miles Macklin, Anka He Chen(다롄이공대학교, NVIDIA), Apache-2.0. [논문](https://zhoujingyu.com/nedo.pdf). `reference.py`의 막대와 `laptop.py`의 신경망은 이 코드를 따랐습니다.
- 가중치: felidai-studio가 만든 커뮤니티 모델 [nedo-clean-v1](https://huggingface.co/felidai-studio/nedo-clean-v1), Apache-2.0. 학습에 쓴 동작 데이터의 출처는 [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu)이며, 이 데이터베이스는 NSF EIA-0196217의 지원으로 만들어졌습니다.
- 저자들은 직접 공개한 체크포인트와 예제 데이터를 연구용으로만 써 달라고 안내합니다. 그래서 이 실습은 그 파일들을 담거나 내려받지 않습니다. [저자 답변](https://github.com/zhojyu/nedo/issues/3)
