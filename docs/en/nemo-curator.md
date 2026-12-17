# NeMo Curator

[← Catalog](../../README.md) · [한국어](../ko/nemo-curator.md)

NeMo Curator distributes the work of preparing text, image, video and audio datasets across workers.

![NeMo Curator pipeline](https://raw.githubusercontent.com/NVIDIA-NeMo/Curator/main/fern/assets/images/architecture-diagram.png)

The stages can be composed and assigned resources independently of the pipeline’s data logic. [Official figure source](https://github.com/NVIDIA-NeMo/Curator)

## Architecture and data flow

Curator assembles preprocessing, scoring and filtering as composable stages. A pipeline describes data and resources while an executor schedules the stages. The documented Xenna executor translates stages into work on Ray actors. NeMo Curator and Cosmos Curator have separate repositories. Cosmos Curator focuses on Physical AI data such as video.

## Physical AI example

For sensor recordings with operator narration, prepare transcripts and accompanying clip metadata and filter low-quality samples before writing a training manifest. If you mainly need to segment and score clips, use the video recipes in Cosmos Curator.

## What to verify

Keep source IDs and capture timestamps when joining modalities. Compare sample retention and diversity after filtering. Match the executor and dependencies to the release.

## License and availability

The repository uses Apache-2.0 for its code. Model weights, external services and dependencies may have different terms.

## Official sources

- [Repository](https://github.com/NVIDIA-NeMo/Curator)
- [Video curation architecture](https://docs.nvidia.com/nemo/curator/about/concepts/video/architecture)
- [Repository license](https://github.com/NVIDIA-NeMo/Curator/blob/HEAD/LICENSE)

## Related guides

[Cosmos Curator](cosmos-curator.md) · [Cosmos Xenna](cosmos-xenna.md)
