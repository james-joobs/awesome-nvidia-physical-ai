# NeMo Relay

[← Catalog](../../README.md) · [한국어](../ko/nemo-relay.md)

NeMo Relay traces agent calls and lets middleware enforce policies along the way.

## Architecture and data flow

Relay instruments supported harnesses or SDK calls. Scopes and lifecycle events capture tool and model activity as a run. Plugins can enforce middleware policies and export traces to observability tools. Switchyard documents a Relay plugin for model routing.

```mermaid
flowchart LR
    N0["Agent model and tool calls"] --> N1["Scope and policy middleware"] --> N2["Lifecycle events"] --> N3["Trace exporter"]
```

This illustration summarizes the official sources listed below.

## Physical AI example

Trace a video incident agent from clip search to report generation. Compare tool retries, evidence retrieval and model time against a known fixture. Export a redacted trace for repeatable investigation.

## What to verify

Check the harness integration and event coverage. Use stable run IDs and avoid including sensitive frames or provider secrets in traces. Verify Relay and routing plugin compatibility.

## License and availability

The repository uses Apache-2.0 for its code. Model weights, external services and dependencies may have different terms.

## Official sources

- [Repository](https://github.com/NVIDIA/NeMo-Relay)
- [Relay documentation](https://docs.nvidia.com/nemo/relay/latest/getting-started/about)
- [Agent Toolkit migration map](https://docs.nvidia.com/nemo/agent-toolkit/1.9/resources/migration-guide.html)
- [Repository license](https://github.com/NVIDIA/NeMo-Relay/blob/HEAD/LICENSE)

## Related guides

[NeMo Switchyard](nemo-switchyard.md) · [NeMo Agent Toolkit](nemo-agent-toolkit.md) · [NeMo Fabric](nemo-fabric.md)
