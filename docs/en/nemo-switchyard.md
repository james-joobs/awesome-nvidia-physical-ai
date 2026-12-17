# NeMo Switchyard

[← Catalog](../../README.md) · [한국어](../ko/nemo-switchyard.md)

<p align="center">
  <img src="../../assets/project-marks/switchyard-logo.webp" width="400" alt="Switchyard wordmark above a green model-routing symbol"><br>
  <sub><a href="https://github.com/NVIDIA-NeMo/Switchyard/blob/88fe33e323d48bedc82b4c55920b6764548411fd/assets/logo.png">Official NeMo Switchyard logo banner</a></sub>
</p>

NeMo Switchyard routes requests from agents and applications to the appropriate language model.

![Switchyard components](https://raw.githubusercontent.com/NVIDIA-NeMo/Switchyard/main/docs/assets/switchyard-components.png)

The official diagram separates the host or gateway from model selection and upstream calls. [Official figure source](https://github.com/NVIDIA-NeMo/Switchyard)

## Architecture and data flow

With Switchyard, you can change how you select a model without changing the task logic in your application. A host gives the routing library a request, a pool of available models and a strategy. Task routing can ask a model to classify the request, and stage routing can take recent tool activity into account. The host handles requested upstream calls and consumes the routing outcome. Gateway integrations can translate OpenAI and Anthropic request, response and streaming formats.

### Where does a request go after video analysis?

Suppose a video service detects a maintenance event at 00:12. The app turns that observation into a text summary request. The host uses Switchyard with the request, available models, and routing strategy to choose a model. The app uses the selected endpoint's text to finish the report. Record the clip ID, selected model, response time, and report completion together to see which stage needs attention. [Official Switchyard repository](https://github.com/NVIDIA-NeMo/Switchyard)

## Physical AI example

For an inspection assistant, keep image and video analysis in a vision-capable service such as VSS. Route its downstream text summarization and report drafting across a model pool. Compare a fixed single-model baseline with the routed setup on the same clips and prompts.

## What to verify

Measure cost and latency per successfully completed report. Verify tool calls, streaming, provider error handling and accepted modalities end to end. The standalone server is documented for demos and local evaluation. Check the gateway integration and its version before deployment.

## License and availability

The repository uses Apache-2.0 for its code. Model weights, external services and dependencies may have different terms.

## Official sources

- [Repository](https://github.com/NVIDIA-NeMo/Switchyard)
- [Architecture](https://nvidia-nemo.github.io/Switchyard/architecture/)
- [Relay integration](https://github.com/NVIDIA-NeMo/Switchyard/blob/main/docs/integrations/nemo_relay.md)
- [Repository license](https://github.com/NVIDIA-NeMo/Switchyard/blob/HEAD/LICENSE)

## Related guides

[NeMo Relay](nemo-relay.md) · [Metropolis / VSS](metropolis-vss.md)
