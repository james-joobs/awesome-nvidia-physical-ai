# WorldLatent 기반 Reality View 연결 준비

[English](README.md) · [공식 프로젝트](https://worldlatent.github.io/) · [논문](https://arxiv.org/html/2611.31209v1) · [공식 코드 저장소](https://github.com/WorldLatent/WorldLatent)

**2026-11-25 상태: 입력·기하 연결 준비 단계. WorldLatent 모델 추론 결과는 없습니다.** 공식 코드 저장소는 비어 있고, 공식 14B·WorldVAE 가중치 다운로드는 확인되지 않았습니다. 코드·모델 라이선스도 아직 확인할 수 없습니다. 기존 공개 Reality View는 그대로 유지합니다.

## 첨부 도해에서 구현해야 하는 부분

```text
실제 RGB 17프레임
  → 학습된 WorldVAE의 RGB 조건 인코딩
  → 추가 학습된 WorldLatent 14B: perception denoising
  → full4D latent: [5,64,64,32] (논문 표의 배치 제외 표기)
  → 학습된 RGB / depth / ray-direction / ray-moment decoder
  → 시간별 RGB + 깊이 + 카메라 +3D 점군
  → ego 좌표 정합 → 시간별3D 렌더링
```

일반 Wan2.1의 RGB latent를 복사하거나 RGB·깊이를 이어 붙이는 것만으로 이 모델의 latent가 되지는 않습니다. 학습된 multimodal fusion·decoder와14B 추가 학습 가중치가 모두 필요합니다. 논문은512×512·17프레임, perception8단계 추론을 사용합니다.14B를 한 RTX5090에서 실행할 수 있는지와 실제 메모리·속도는 **가중치 확보 후 별도 측정**해야 합니다. 학습 모델 추론과 브라우저 렌더링 FPS도 별개입니다.

공식 사이트의3D 뷰어는 이미 계산한 점군과 카메라를 읽습니다. 그 공개 시각화 데이터에서 학습된 full4D latent나 모델 가중치를 추출할 수 있다는 근거는 없습니다. 해당 자료를 우리 모델의 새 추론 결과로 사용하지 않습니다.

## 준비한 코드

- `availability.py`: 공식 GitHub·릴리스·Hugging Face 공개 상태를 기록합니다. 모델 준비가 확인되지 않으면 실행 가능 상태로 표시하지 않습니다.
- `prepare.py`: 기존 RGB-only 도로의17개 실제 프레임을512 정사각형으로 준비합니다. 이미지 리사이즈·크롭에 따라 카메라 내부 파라미터도 변환합니다. 기존 실습의 명목상 프레임 시각을 보존하며 생성 영상이나 LiDAR는 사용하지 않습니다.
- `plucker.py`: **이미 decoder를 거친** 광선 방향과 moment에서 카메라를 복원합니다. `m = camera_center × ray_direction`을 사용하며, Z 깊이와 ray distance를 명시적으로 구분합니다.
- `bridge.py`: decoder 출력 배열을 시간별3D 점군·카메라 묶음으로 변환합니다. 첫 카메라를 기준으로 X 전방·Y 좌측·Z 위쪽으로 맞춥니다. 이 과정은 latent 추출이나 모델 추론이 아닙니다.
- `test_plucker.py`: 알려진 카메라의 합성 기하로 수치 연결을 검사합니다. 합성 검사 통과는 WorldLatent 실행이나 실제 도로 복원 성공을 뜻하지 않습니다.

```bash
uv run --no-project --python 3.12 --with numpy==2.4.6 --with scipy==1.17.1 --with pillow==13.0.0 python -m unittest discover -s labs/nurec-rgb-reality/worldlatent -p 'test_*.py'
python3 labs/nurec-rgb-reality/worldlatent/availability.py --out runs/worldlatent-check/availability.json
python3 labs/nurec-rgb-reality/worldlatent/prepare.py --scene site/public/showcase/nurec-rgb-reality --out runs/worldlatent-check/input
```

아래 입력 준비는 NumPy·Pillow와 FFmpeg가 있는 Python에서 실행합니다. 공개 카메라 이미지는 축소본이므로, 실제 GPU 비교에는 `--images`로 보존한 원본 RGB 폴더를 지정합니다. `reference-cameras.npz`는 RGB/SfM에서 추정한 비교용 카메라로, WorldLatent 예측이나 실측 정답이 아닙니다. 정사각형 크롭은 공식 전처리 코드 공개 전의 임시 규칙입니다.

## 이후 실제 모델이 공개되면

1. 공식 추론 코드·WorldVAE·14B 학습 가중치의 출처, 해시, 라이선스를 확인합니다.
2. 공식 정규화와 decoder 규칙에 맞춰 같은17프레임의 배열을 얻습니다. 기본 Wan이나 DA3 결과를 WorldLatent 출력으로 대체하지 않습니다.
3. `bridge.py`에 RGB·깊이·Plücker 방향·moment를 전달하고 카메라·시간 정합을 확인합니다.
4. 같은 촬영 입력과 시점에서 기존 NuRec + DA3 + Harmonizer와 비교합니다. 기하, 동적 객체의 잔상, 가려짐, 처리 시간, 최종 화면 지연을 각각 측정합니다.

코드·가중치를 확보하기 전에는 새 WorldLatent 데모로 Pages에 게시하지 않습니다. 카메라·깊이·광선 출력은 각기 같은 좌표계와 스케일이어야 하며, decoder의 정규화를 이 기하 도구가 임의로 추측하지 않습니다.
