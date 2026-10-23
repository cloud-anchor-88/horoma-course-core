# ComfyUI-Horoma-People

One node: **Horoma Matte People** (`horoma/people`). Cuts every person in an image out as a clean alpha,
including bags, umbrellas and suitcases they carry.

## Install

This node ships inside the course folder. Copy this whole `ComfyUI-Horoma-People` folder into the `custom_nodes`
folder of your ComfyUI package. Then open a command prompt at your ComfyUI package folder and run:

```
venv\Scripts\activate
pip install -r custom_nodes\ComfyUI-Horoma-People\requirements.txt
```

If a later `git pull` updates this folder, copy it over again.

Restart ComfyUI. The first run downloads the models it needs (about 0.6 GB for `fast`, about 1.4 GB with `fine`).
Needs a ComfyUI recent enough to ship `comfy.bg_removal_model` (the same build the course workflows need).

## Modes

- **fast**: YOLO11x-seg + BiRefNet. Seconds. Use it for every test.
- **fine**: adds a SAM 2.1 silhouette and ViTMatte alpha per person. About a second a person. Use it for finals.

## Licence

AGPL-3.0, because it uses `ultralytics`.
