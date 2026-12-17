# Cosmos Xenna

[← Catalog](../../README.md) · [한국어](../ko/cosmos-xenna.md)

Cosmos Xenna distributes the stages of a data curation pipeline across Ray workers.

> **Limited maintenance**

## Architecture and data flow

Each stage worker runs as a Ray actor. The orchestrator passes data between workers. The streaming autoscaler allocates resources across stages based on throughput. NeMo Curator documents an executor based on Xenna. Cosmos Curator also has Ray Data paths.

```mermaid
flowchart LR
    N0["Ray source tasks"] --> N1["CPU decode workers"] --> N2["GPU tagging workers"] --> N3["Curated clip records"]
```

This illustration summarizes the official sources listed below.

## Physical AI example

For a clip pipeline, measure decode throughput separately from GPU tagging throughput. Size worker pools to reduce the bottleneck and record queue depths and processing failures. Verify output records against a single-worker reference.

## What to verify

The upstream repository announces limited maintenance. Confirm the execution backend and versions for the curation release before adding a Xenna dependency.

## License and availability

The repository uses Apache-2.0 for its code. Model weights, external services and dependencies may have different terms.

## Official sources

- [Repository](https://github.com/nvidia-cosmos/cosmos-xenna)
- [Documented Curator executor integration](https://docs.nvidia.com/nemo/curator/about/concepts/video/architecture)
- [Repository license](https://github.com/nvidia-cosmos/cosmos-xenna/blob/HEAD/LICENSE)

## Related guides

[NeMo Curator](nemo-curator.md) · [Cosmos Curator](cosmos-curator.md)
