# Train and replay Microduck in Isaac Lab and Newton

## How it works

### What does the policy observe before it moves a foot?

In Isaac Lab, the task sets a target velocity and measures the robot’s pose and motion. The policy uses these observations to calculate how each joint should move. Newton simulates the contact between feet and ground and the robot’s resulting motion. That new state becomes the next observation. [Isaac Lab Microduck setup](https://isaac-sim.github.io/IsaacLab/main/source/how-to/train_microduck.html)

### How one policy learns across 512 environments

The lab runs one shared policy across 512 environments and collects observations, actions, and rewards. A **reward** scores each movement against the task objectives, such as how closely the robot follows the requested speed. RSL-RL uses the collected experience to update the policy. The task resets an episode when it terminates or reaches its time limit. [NVIDIA’s Microduck training workflow](https://huggingface.co/blog/nvidia/microduck-isaac-lab-sim-to-real)

```json
{ "iteration": 499, "mean_reward": 32.69, "mean_episode_length": 421.18 }
```

These are selected fields from the last iteration in the [training record](../../../labs/microduck/recorded.json). `mean_reward` is the task’s reward score and `mean_episode_length` is a mean in steps. Neither gives a speed or a time in seconds. Replay loads the learned weights from `model_499.pt` to choose new actions, and the ONNX file is an exported policy. The replay evaluates simulated walking.

## Run it

**Before you start** · Train on an RTX machine. Follow the [NVIDIA Microduck setup](https://huggingface.co/blog/nvidia/microduck-isaac-lab-sim-to-real) for the Isaac Lab `d7e49f0` environment and `uv`. The commands below assume your Isaac Lab checkout is in your home folder.

### 1. Train a walking policy

Open a terminal in this repository. Change the first path if you cloned Isaac Lab elsewhere. Watch the terminal for iteration counts and rewards. The example uses 512 simulated environments and runs for 500 iterations.

```sh
ISAAC_LAB_DIR="$HOME/IsaacLab"
bash labs/microduck/train.sh "$ISAAC_LAB_DIR"
```

### 2. Replay the learned policy

When the prompt returns, find the `model_499.pt` path in the training output. Replace the example path with the full path to that file, then run both lines in the same terminal. The viewer will use the learned policy to make the robot walk.

```sh
CHECKPOINT="/actual/training/path/model_499.pt"
bash labs/microduck/play.sh "$ISAAC_LAB_DIR" "$CHECKPOINT"
```

The [ONNX export](../../../labs/microduck/policy.onnx) carries the policy to another runtime. Use the training `.pt` checkpoint for the Isaac Lab replay above. The published model includes its weights in one file; debug metadata has been removed. It maps 61 observations to 14 joint targets. For a CPU interface check in a separate environment with `onnxruntime==1.32.0`, run `python labs/microduck/check_policy.py`. The [publication record](../../../labs/microduck/policy-publication.json) documents the comparison with the original export.

## Check the result

Check whether the reward rises during training and whether the robot follows the requested speed when you replay it. Reward is the score for following the task.

**Check the saved training log on a CPU.** From this repository, run the command below to compute averages for the first and last 50 iterations.

```sh
python3 labs/microduck/read_training.py labs/microduck/training-metrics.txt ./runs/microduck-metrics
```

In the recorded run, the mean reward rose from 0.65 to 23.46. Episodes lasted longer too, averaging 35.50 steps at first and 320.94 by the end. [Recorded training measurements](../../../labs/microduck/recorded.json)
