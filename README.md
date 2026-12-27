# 👻 Luci Latent Size

Version 0.1.1. A standalone ComfyUI image-latent size picker in Luci mint green.

## Install

Extract the `ComfyUI-Luci-Latent-Size` folder into `ComfyUI/custom_nodes/`, restart ComfyUI, and refresh the browser. Add **👻 Luci Latent Size** under **👻 Luci / Utility**. Keep this folder name when replacing an older version. Existing workflows retain the same `LuciLatentSize` class ID.

No extra pip packages, downloads, network routes, global monkey patches, or changes to other Luci nodes.

## Connect

- No MODEL input or latent-format selector.
- Connect **latent** to a sampler that accepts **16-channel, 8× downsampled image latents** (the original Ausboss node's default).
- For other architectures, connect **width**, **height** and **batch_size** to the appropriate empty-latent node instead. This node does not claim universal latent compatibility. Check the model's documentation.
- Decode with the matching VAE. A mismatched VAE or downstream resizing can change the final image dimensions.
- There is no maintained model-name list or model detection.

## Controls

- Portrait/landscape ratio chips, custom whole-number ratios, swap and ratio lock.
- Width, height, target MP and a draggable, keyboard-accessible corner handle.
- Equal-area reference curves from 0.5 to 10 MP, with labels spaced to avoid overlap. Curves outside the current view are not labeled.
- Quick sizes for the current ratio. Batch size and 8/16/32/64/128/256 px alignment below them.
- Width and height remain authoritative. The backend never silently floors or enlarges them. Invalid dimensions fail before allocation.
- Locked ratios use a common integer grid, keeping both ratio and alignment exact. Coarse alignment can substantially change a requested MP target; the actual dimensions and MP are always displayed. Some extreme custom ratios cannot fit the grid and give an error.
- Batch 1–64, dimensions 64–8192 px. A 512 MiB empty-latent allocation limit and 256 MP total batch limit avoid accidental huge allocations; these are not guarantees of enough VRAM for sampling.
- All settings serialize into the workflow. Copy/paste, reload and replacement preserve settings. The browser UI does not run generation.


## Validation

Python unit tests cover fixed-format exact shapes, strict settings, size limits and allocation arguments with a simulated torch allocator. Node tests cover exact ratio/alignment calculations and settings round trips. See `VERIFICATION.md` for the validation scope. Actual ComfyUI/GPU generation must be checked in your installation.

MIT license. UI follows the approved Luci HTML design; no Ausboss source code is bundled.
