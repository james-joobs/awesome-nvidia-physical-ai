#!/usr/bin/env bash
# Run the weekly editorial model on the Actions worker without an API key.
set -euo pipefail

runtime="$1"
port="$2"
mkdir -p "$runtime"
version=b13023
engine_url="https://github.com/ggml-org/llama.cpp/releases/download/$version/llama-$version-bin-ubuntu-x64.tar.gz"
model_url=https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/a06e946bb6b655725eafa393f4a9745d460374c9/Qwen3-4B-Instruct-2507-Q4_K_M.gguf
engine_sha=f5bdd1bd1d7eec4619564063e03dbfb6ed454bc504bd6f93d1ba49d69504c648
model_sha=3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597

curl --fail --silent --show-error --location --retry 2 --max-time 120 "$engine_url" -o "$runtime/llama.tar.gz"
curl --fail --silent --show-error --location --retry 2 --max-time 300 "$model_url" -o "$runtime/model.gguf"
printf '%s  %s\n' "$engine_sha" "$runtime/llama.tar.gz" "$model_sha" "$runtime/model.gguf" | sha256sum -c -
tar -xzf "$runtime/llama.tar.gz" -C "$runtime"

env -u GH_TOKEN -u GITHUB_TOKEN "$runtime/llama-$version/llama-server" \
  --model "$runtime/model.gguf" --host 127.0.0.1 --port "$port" --ctx-size 4096 \
  --parallel 1 --threads 4 --n-gpu-layers 0 --no-webui \
  > "$runtime/server.log" 2>&1 &
server_pid=$!
printf '%s\n' "$server_pid" > "$runtime/server.pid"
for _ in {1..45}; do
  if curl --fail --silent --max-time 2 "http://127.0.0.1:$port/health" > /dev/null; then
    exit 0
  fi
  kill -0 "$server_pid" 2>/dev/null || exit 1
  sleep 2
done
exit 1
