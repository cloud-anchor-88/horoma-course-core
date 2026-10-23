# ComfyUI workflows

Everything for ComfyUI in the course is in this folder. ComfyUI **0.37.0 or newer** runs all of it.
The model lists and download links are in lesson D0_02, section 7.

## The workflows from the lessons

| Workflow | Notes |
|---|---|
| FTGU - Character generator | The first time you open it, use Manager > Install Missing Custom Nodes, then restart |
| FTGU - Reference generator | Same: Install Missing Custom Nodes. In **Load CLIP Vision**, pick CLIP-ViT-H-14 |
| FTGU - Upscaler | Same: Install Missing Custom Nodes |
| FTGU - img23D | Legacy. Needs the old Trellis setup from D0_02. Use `12GB\FTGU - Image to 3D - 12GB` instead |

## The newer workflows, sorted by graphics card

The `8GB`, `12GB` and `16GB` folders say the **smallest graphics card** each workflow should run on. A card with more
VRAM can run everything in the smaller folders too, and the 16GB versions simply work at a higher resolution.
They were tested on a 24 GB card held down to 8, 12 and 16 GB, not on real cards of those sizes, and the smallest
size ran right at the limit. 12 and 16 GB should work; 8 GB might.

| Folder | Workflow | What it does | Models you need |
|---|---|---|---|
| `8GB` | FTGU - Seasons Fast - 8GB | Winter, autumn, fog or rain at dusk in about a minute on a fast card (about 1 megapixel). Good for exploring, but it can shift your framing a little | Seasons Fast pack |
| `12GB` | FTGU - Seasons Faithful - 12GB | The same seasons, keeping your camera and building where they are. Slower (about 1 megapixel) | Qwen-Image 2.1 pack |
| `12GB` | FTGU - People - 12GB | Adds a crowd to your render without changing the architecture (about 1 megapixel) | Qwen-Image 2.1 pack |
| `12GB` | FTGU - Image to 3D - 12GB | One image in, a textured 3D model (GLB with PBR maps) out. A switch picks Pixal3D (default) or TRELLIS.2 | Image to 3D pack |
| `16GB` | FTGU - Seasons Faithful - 16GB | The same at about 2.25 megapixels | Qwen-Image 2.1 pack |
| `16GB` | FTGU - People - 16GB | The same at about 2.25 megapixels | Qwen-Image 2.1 pack |
| `16GB` | FTGU - People and cutouts - 16GB | The crowd, a transparent cutout and a mask, all at the size of your own render | Qwen-Image 2.1 pack + the Horoma People node |

## Use them

Drag the `.json` file onto the ComfyUI canvas. Change the image in **Load your render**, edit the text in the box titled
**PROMPT**, press Run. Results land in `ComfyUI\output\FTGU`.

The season prompts (winter, autumn, fog, rain at dusk) are in `Season prompts.md`. Paste the one you want.

## The people cutout node

`People and cutouts` needs one extra node, which is in this folder at `custom_nodes\ComfyUI-Horoma-People`.
Copy that folder into the `custom_nodes` folder of your ComfyUI package, install its requirements from a command prompt
at your ComfyUI package folder, then restart ComfyUI:

```
venv\Scripts\activate
pip install -r custom_nodes\ComfyUI-Horoma-People\requirements.txt
```

## If it runs out of memory

- Lower **Size (megapixels)** first. 1.0 is safe nearly everywhere.
- Close the browser tabs, Photoshop and A1111. Anything else on the GPU counts.
- Not enough system RAM also looks like a crash. The big models stream from RAM, so 32 GB is the practical minimum.

## Credits

`12GB/FTGU - Image to 3D - 12GB.json` is ComfyUI's own "Pixal3D / TRELLIS.2 image to model" template
([Comfy-Org/workflow_templates](https://github.com/Comfy-Org/workflow_templates)) with the input image renamed.
It is used under the MIT licence:

```
MIT License

Copyright (c) 2023-present Comfy Org

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
