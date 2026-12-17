# AnomalyGen

[← All projects](../../README.md) · [한국어](../ko/anomalygen.md)

AnomalyGen creates images of defects and masks that mark each defect for visual inspection. To simulate surface scratches, for example, train an adapter on photos of scratched and undamaged surfaces.

## How defect placement and rendering connect

![Official AnomalyGen Auto Mask Placement workflow](https://raw.githubusercontent.com/NVIDIA/cdf-anomalygen/main/anomalygen/auto_mask_placement/gui/frontend/public/detail_workflow.png)

The diagram shows how Auto Mask Placement positions existing defect masks according to a set of rules. The default method, Agentic Mask Generation, uses a vision-language model to propose, evaluate and refine candidate regions. Both methods tell the generator where to place the defect. [Official workflow](https://github.com/NVIDIA/cdf-anomalygen#overview) · [Agentic mask generation](https://github.com/NVIDIA/cdf-anomalygen/blob/main/docs/tutorial/texture/3-agentic-mask-generation.md)

```mermaid
flowchart LR
    A["Real anomaly images and masks"] --> B["Train a defect-specific LoRA"]
    C["Clean image and target mask"] --> D["Mask region and encode source latent"]
    E["Defect text prompt"] --> F["Condition diffusion generation"]
    D --> F
    B --> F
    F --> G["Decode generated image"]
    G --> H["Score, refine and export pseudo-labels"]
```

The diagram shows which images train the adapter and which inputs guide generation. Score each batch against real examples, select the best candidates and export the resulting pseudo-labels for instance annotation or classification. [Official evaluation and refinement](https://github.com/NVIDIA/cdf-anomalygen/blob/main/docs/tutorial/texture/6-evaluation-and-refinement.md)

## Worked example — simulate scratches on glass

Set aside photos of scratched glass for evaluation. Apply masks to a few photos of clean glass. Check that the scratches stay inside the masks and resemble real scratches under similar lighting. Train a classifier with and without the synthetic images, then test both versions on the same real photos. [Glass dataset](https://huggingface.co/datasets/nvidia/Cosmos-AnomalyGen-Glass-Masks)

Check code, base weights, adapters and source data separately for applicable terms. [Official repository](https://github.com/NVIDIA/cdf-anomalygen)
