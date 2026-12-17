# NeMo AutoModel

[← Catalog](../../README.md) · [한국어](../ko/nemo-automodel.md)

NeMo AutoModel uses PyTorch to train supported language and multimodal models across multiple GPUs.

![AutoModel architecture overview](https://raw.githubusercontent.com/NVIDIA-NeMo/Automodel/main/docs/automodel_diagram.png)

The official overview places the training and distributed execution layers around supported models. [Official figure source](https://github.com/NVIDIA-NeMo/Automodel)

## Architecture and data flow

Model recipes connect a supported Hugging Face model and processor to datasets, losses and a training loop. PyTorch DeviceMesh and DTensor express how model or optimizer state is distributed. The training configuration selects the available parallelism and checkpoint format.

## Physical AI example

Use a supported VLM and adapt it with verified image-question-answer examples from a robot workcell. First run a small dataset to verify image decoding and target-token masking. Then scale across devices and export the checkpoint for held-out tests.

## What to verify

Check each recipe’s supported modality and processing contract. A VLM recipe and checkpoint format do not establish compatibility with a robot action head.

## License and availability

The repository uses Apache-2.0 for its code. Model weights, external services and dependencies may have different terms.

## Official sources

- [Repository](https://github.com/NVIDIA-NeMo/Automodel)
- [Repository license](https://github.com/NVIDIA-NeMo/Automodel/blob/HEAD/LICENSE)

## Related guides

[NeMo Megatron Bridge](nemo-megatron-bridge.md) · [NeMo RL](nemo-rl.md)
