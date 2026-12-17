# NeMo Evaluator

[← Catalog](../../README.md) · [한국어](../ko/nemo-evaluator.md)

NeMo Evaluator runs repeatable benchmarks against the model or agent endpoints you configure.

## Architecture and data flow

The launcher resolves model endpoints, benchmarks, scoring and output settings. Harnesses run requests and store per-run results for comparison and reporting. Built-in text and agent benchmarks provide templates. For physical AI tasks, choose or integrate a harness that can read your data and score the task.

```mermaid
flowchart LR
    N0["Config and fixtures"] --> N1["Benchmark harness"] --> N2["Model endpoint"] --> N3["Scorer and report"]
```

This illustration summarizes the official sources listed below.

## Physical AI example

Evaluate two inspection report models on the same redacted fixtures with expected incident categories and source references. Store endpoint model IDs and the scoring configuration beside the report. Use Cosmos Evaluator separately when checking generated video quality.

## What to verify

Check benchmark coverage and grader reliability. An improvement on a text benchmark does not establish accuracy on sensor footage.

## License and availability

The repository uses Apache-2.0 for its code. Model weights, external services and dependencies may have different terms.

## Official sources

- [Repository](https://github.com/NVIDIA-NeMo/Evaluator)
- [Repository license](https://github.com/NVIDIA-NeMo/Evaluator/blob/HEAD/LICENSE)

## Related guides

[Cosmos Evaluator](cosmos-evaluator.md) · [NeMo Helix](nemo-helix.md)
