# 실제 RGB로 검증하는 한 단계 시점 보정

[머스크의 게시물](https://x.com/elonmusk/status/2124458557525397780)과 [인용 기사](https://evxnews.com/tesla-reality-view-world-model-explained/)에서 설명한 조건부 평균 속도 모델과 이전 화면 재사용을 프랑크푸르트 뷰어에서 실험했다. Tesla의 UVE, 차량용 가중치, 8장 동시 생성은 재현 범위 밖이다. 이 구현은 기존 3D 렌더의 색과 디테일을 보정한다. 운전 판단이나 장애물 검출에 사용하지 않는다.

## 한 프레임의 흐름

1. 기존 3D 뷰어에서 시간과 카메라를 지정해 렌더한다. 같은 시각의 실사는 평가용으로 분리한다.
2. 현재와 이전 렌더로 DIS 광류를 계산한다. 이 좌표로 직전 렌더, 직전 실사, 직전 보정 화면을 현재 시점에 맞춘다. 광류는 픽셀 이동을 추정하는 단계다. 아래 생성 모델의 속도장과는 다른 값이다.
3. 현재 렌더를 기준으로 잔차를 계산한다. 직전 렌더에 직전 실사와의 차이 50%, 직전 보정본과의 차이 8%를 더하고 약한 노이즈를 섞는다. 직전 보정본 전체를 반복 입력했을 때는 색이 누적돼 화면이 무너졌다.
4. 5층 CNN에 잔차와 시각, 렌더와 실사를 정렬한 특징을 넣어 한 번에 보정한다. [MeanFlow](https://arxiv.org/abs/2505.13447)는 구간 평균 속도를 학습한다. 시간 구간이 0인 표본에는 순간 속도 목표를 쓰고, 나머지 표본에는 JVP로 구한 방향 미분을 적용한다. [Flow Matching](https://arxiv.org/abs/2210.02747) 비교군은 순간 속도만 학습한다. 두 모델 모두 한 번의 추론으로 목표 영상에 가까워지도록 별도 복원 손실을 더했다.
5. 차량 추적 시점에는 해당 위치의 실사가 없다. 실사 힌트를 끄고, 보정한 저주파 색상과 가로·세로 두 배로 렌더해 축소한 디테일을 합친다. 이전 프레임과 색이 크게 다른 픽셀에서는 이전 결과를 덜 섞는다.

## 실행

저장소 루트에서 사이트를 빌드하고 4321 포트로 미리보기를 실행한다. Chrome과 Playwright가 필요하다. 다른 포트라면 VIEWER_URL에 전체 실습 주소를 넣는다. 캡처는 별도 작업 폴더에서 실행한다.

```bash
npm --prefix site ci
npm --prefix site run build
npm --prefix site run preview -- --port 4321
```

다른 터미널에서 저장소 루트로 이동한다.

```bash
code="$PWD/labs/nurec-rgb-reality/road/highres/meanflow"
mkdir -p runs/meanflow-lab
cd runs/meanflow-lab
npm install --no-save playwright
export NODE_PATH="$PWD/node_modules"
node "$code/capture.cjs"
node "$code/capture.cjs" --novel
node "$code/capture.cjs" --hq
```

CUDA용 PyTorch 2.9, NumPy, OpenCV 4.12가 설치된 환경에서 아래를 실행한다. GPU 머신이 다르면 캡처한 avenue, tram, bridge, novel, hq 폴더와 이 코드 폴더를 복사하고 code 경로를 맞춘다.

```bash
cp "$code"/*.py .
bash "$code/run.sh"
cat eval.log detail.log
```

기존 파일을 덮어쓰므로 새 실험은 별도 작업 폴더에서 실행한다. mf.pt와 fm.pt가 학습 가중치다. results에는 프레임별 수치와 보정 화면이, detail에는 후처리 결과가 저장된다. 실사 비교에는 results, 차량 추적 비교에는 detail/novel을 사용한다.

## 측정 조건과 결과

RTX 5090 1장. 가로수길 91시각 × 6카메라에서 연속 표본 540쌍을 얻고 두 방법을 각각 3,600번 학습했다. 평가 구간의 실사는 기존 3D 장면 복원에도 쓰였으며, 보정 모델 학습에서만 분리했다. 반복 개발 중 결과를 확인한 검증 구간으로, 미지의 환경에서 성능을 보장하지 않는다.

RGB PSNR(dB) / 밝기 SSIM. 모두 카메라별 첫 장과 하단 66행을 제외한 768×432 영역의 프레임별 산술평균이다. 실사와 렌더의 정렬 오차와 동적 물체도 포함한다.

| 방법 | 트램 234장 | 교량 144장 |
|---|---:|---:|
| 기존 렌더 | 21.08 / 0.6810 | 19.08 / 0.6662 |
| 이전 실사 정렬 | 21.39 / 0.6312 | 22.64 / 0.7319 |
| Flow Matching + 복원 손실 | 24.01 / 0.7177 | 22.30 / 0.7177 |
| MeanFlow + 복원 손실 | 24.12 / 0.7196 | 22.43 / 0.7224 |

차량 추적은 960×540, 20fps로 샘플링한 180장이다. 이전 결과를 현재 시점에 맞춘 뒤 계산한 채널당 평균 절대 차이는 기존 2.194, MeanFlow 단독 1.690, 고해상도 축소 단독 2.076, 최종 합성 1.733이었다. 낮을수록 시간에 따른 변화가 작지만 흐린 결과도 유리하다. MeanFlow 단독은 윤곽이 흐려져 최종 합성을 선택했다. 이 수치는 실제 장면 정확도나 실시간 처리량이 아니다. 가려진 영역과 동적 차량의 모양은 여전히 불완전하다.

[데이터·차량 출처 및 이용 조건](../../../../../site/public/showcase/reality-kitscenes/ATTRIBUTION.txt) · KITScenes CC BY-NC 4.0, Volvo S90 CC BY 4.0. 실사와 파생 영상은 비상업적 교육용으로 관리한다.

## 다른 도시에서 검증하기 · DSEC Thun

[DSEC 다운로드](https://dsec.ifi.uzh.ch/dsec-datasets/download/)에서 thun_00_a의 rectified images 좌우 ZIP 두 개를 받는다. 위에서 학습한 mf.pt, fm.pt가 있는 작업 폴더에서 아래 명령을 실행한다. 두 디렉터리 바로 아래에 000000.png부터 000238.png까지 있어야 한다.

```bash
unzip thun_00_a_images_rectified_left.zip -d left
unzip thun_00_a_images_rectified_right.zip -d right
python dsec.py
```

stereo/metrics.json에 프레임별 RGB PSNR, 밝기 SSIM, 채널 평균 절대 오차가 순서대로 저장된다. base는 재투영, hint는 직전 실사 정렬, mf와 fm은 학습한 두 모델의 출력이다. combined와 control은 각각 mf와 base에서 hint와의 차이를 구해 저주파 성분을 빼고 나머지의 30%를 hint에 더한다. 모델의 기여는 combined와 control을 비교하면 된다.

입력과 정답에 같은 밝기 변환(x의 0.68제곱, x는 0~1)을 적용한다. 현재 왼쪽 사진은 예측 후 채점하고 다음 시점에 활용한다. 첫 쌍과 번호가 끊긴 뒤의 첫 쌍은 초기화에만 쓴다. 픽셀 이동량은 DIS로 추정하므로 가려진 부분이나 가까운 물체에서 오차가 난다. 한 구간으로 합성법을 조정하고 평가했으므로 독립 벤치마크가 아니다.

[DSEC 출처와 가공 내역](../../../../../site/public/showcase/meanflow/ATTRIBUTION.txt) · 툰 이미지와 영상은 CC BY-SA 4.0으로 제공한다.

## 360° 카메라 6대 · KITScenes

[데이터 이용 조건과 출처](../../../../../site/public/showcase/ring/ATTRIBUTION.txt)를 먼저 확인한다. 위에서 만든 mf.pt가 있는 작업 폴더에서 실행한다. fetch_kit.py에 필요한 huggingface_hub와 Pillow도 설치한다.

```bash
python "$code/../fetch_kit.py" --out . --preserve-jpeg --revision e6cdac8eb56b2a8ee329cd31b16800cda53ef3e0 \
  --scene 02be7d74-6f74-9167-c8a2-84fc961c0fbd --first 45 --last 85 --stride 1
python "$code/ring.py"
```

원본 JPEG를 다시 저장하면 압축 오차가 생긴다. 위 명령의 --preserve-jpeg 옵션은 원본 JPEG를 재인코딩 없이 sources에 복사한다. 카메라 내부 파라미터와 촬영 순서는 이 구간에 맞췄다. 렌즈 중심이 달라 근거리 물체가 겹칠 수 있다. 이 데모에서는 촬영 위치를 따라가며 시선 방향을 회전한다.

ring/stats.json에서 각 프레임의 base(단순 확대), control(이전 고해상도 무늬와 역투영), final(MeanFlow 잔차 추가)을 비교한다. 점수 순서는 RGB PSNR, 밝기 SSIM, 평균 절대 오차다. 45번은 초기화용이며 이후 40장에 대해 원본 파노라마를 절반으로 줄여 복원한다. 단일 구간에서 방법을 조정했으며 영상이 연속으로 누락될 때의 성능을 뜻하지 않는다.

## 다른 구간의 360° 배경 만들기

[구간별 다운로드 설정](../README.en.md#reproduce)으로 준비한 각 데이터 폴더에서 실행한다. 현재 폴더에 input.json, sources, 앞에서 학습한 mf.pt가 필요하다. 트램 교차로는 5프레임마다, 교량과 가로수길은 3프레임마다 사진을 가져왔으므로 인코딩 속도도 각각 2와 10/3으로 맞춘다.

```bash
python "$code/route_ring.py" panorama
ffmpeg -framerate 10/3 -i panorama/%03d.jpg -an -c:v libx264 -crf 25 -preset slow -g 5 -pix_fmt yuv420p -movflags +faststart bridge.mp4
```

브라우저는 촬영 경로의 시간을 기준으로 배경 영상을 동기화한다. FPS는 최근 1초 동안 3D 장면을 그린 횟수다. 주행을 일시 정지해도 카메라를 돌리면 시점이 계속 바뀐다.
