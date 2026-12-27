"""Exact-size 16-channel empty image latents. No model dependency."""
import json

ALIGNMENTS = (8, 16, 32, 64, 128, 256)
CHANNELS = 16
DOWNSAMPLE = 8


def integer(value, name, low, high):
    if isinstance(value, bool) or not isinstance(value, int) or not low <= value <= high:
        raise ValueError(f"{name} must be an integer from {low} to {high}.")
    return value


def configuration(raw):
    if not isinstance(raw, str) or len(raw) > 16384:
        raise ValueError("Invalid Latent Size settings.")
    try:
        state = json.loads(raw)
    except (ValueError, TypeError) as exc:
        raise ValueError("Invalid Latent Size settings JSON.") from exc
    if not isinstance(state, dict):
        raise ValueError("Latent Size settings must be an object.")
    w = integer(state.get("width", 960), "Width", 64, 8192)
    h = integer(state.get("height", 1280), "Height", 64, 8192)
    batch = integer(state.get("batch", 1), "Batch size", 1, 64)
    alignment = integer(state.get("alignment", 32), "Alignment", 8, 256)
    if alignment not in ALIGNMENTS:
        raise ValueError("Unsupported dimension alignment.")
    if w % alignment or h % alignment:
        raise ValueError("Dimensions must match the selected alignment. Adjust them in the node first.")
    return w, h, batch


def layout(width, height, batch):
    channels, down = CHANNELS, DOWNSAMPLE
    if width % down or height % down:
        raise ValueError("Dimensions must be divisible by 8; no silent resizing was applied.")
    shape = (batch, channels, height // down, width // down)
    elements = batch * channels * (height // down) * (width // down)
    if elements * 4 > 512 * 1024**2 or batch * width * height > 256_000_000:
        raise ValueError("Requested batch is too large. Reduce the dimensions or batch size (512 MiB latent / 256 MP batch limit).")
    return shape


class LuciLatentSize:
    CATEGORY = "👻 Luci/Utility"
    DESCRIPTION = "Exact-size image latents with ratio presets, MP curves and batch controls. Creates 16-channel / 8x image latents. For other architectures use the integer outputs with the appropriate empty-latent node."
    RETURN_TYPES = ("INT", "INT", "INT", "LATENT")
    RETURN_NAMES = ("width", "height", "batch_size", "latent")
    FUNCTION = "generate"

    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {
            "size_settings": ("STRING", {"multiline": True, "default": '{"version":1,"width":960,"height":1280,"batch":1,"alignment":32,"locked":true,"ratioA":3,"ratioB":4,"portrait":true}'}),
        }}

    def generate(self, size_settings):
        width, height, batch = configuration(size_settings)
        shape = layout(width, height, batch)
        import torch
        import comfy.model_management as mm
        samples = torch.zeros(shape, device=mm.intermediate_device(), dtype=torch.float32)
        return width, height, batch, {"samples": samples}
