"""Horoma People: cut every person out of a render (and what they carry) as a clean alpha."""
import os
import numpy as np
import torch

from . import matte_people as mp


class HoromaPeopleMatte:
    """Every person in the image as a clean alpha, plus a colour-corrected cutout.

    fast: YOLO11x-seg finds the people, BiRefNet draws the edge. A few seconds.
    fine: per-person SAM 2.1 silhouette + ViTMatte alpha (hair, fingers). Slower,
          for finals.

    Outputs: `foreground` (edge pixels carry the person's colour, not the plate's)
    and `alpha` as a MASK (1 = person). Connect `alpha` to Join Image with Alpha
    (inverted if needed) to get a transparent PNG."""

    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {
            "image": ("IMAGE",),
            "mode": (["fast", "fine"], {"default": "fast"}),
            "conf": ("FLOAT", {"default": 0.2, "min": 0.05, "max": 0.95, "step": 0.05}),
            "unload_after": ("BOOLEAN", {"default": True,
                "tooltip": "Free the matting models afterwards so the card is empty for the next generation."}),
        }}

    RETURN_TYPES = ("IMAGE", "MASK")
    RETURN_NAMES = ("foreground", "alpha")
    FUNCTION = "run"
    CATEGORY = "horoma/people"

    def run(self, image, mode, conf, unload_after=True):
        import comfy.model_management as mm
        # These models live outside ComfyUI's memory manager: ask it to make room first.
        mm.free_memory(6 * 1024 ** 3, mm.get_torch_device())
        mm.soft_empty_cache()
        fgs, alphas = [], []
        try:
            with torch.inference_mode(False), torch.no_grad():
                for i in range(image.shape[0]):
                    rgb = (image[i][..., :3].cpu().numpy() * 255 + 0.5).clip(0, 255).astype(np.uint8)
                    fn = mp.matte_fine if mode == "fine" else mp.matte_fast
                    alpha, _ = fn(rgb, conf)
                    fg = mp.estimate_foreground(rgb, alpha)
                    fgs.append(torch.from_numpy(fg.astype(np.float32) / 255.0))
                    alphas.append(torch.from_numpy(alpha.astype(np.float32)))
        finally:
            if unload_after:
                mp.unload()
        return (torch.stack(fgs), torch.stack(alphas))


NODE_CLASS_MAPPINGS = {"HoromaPeopleMatte": HoromaPeopleMatte}
NODE_DISPLAY_NAME_MAPPINGS = {"HoromaPeopleMatte": "Horoma Matte People"}
