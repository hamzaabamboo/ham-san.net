# Room Colab Pipeline

Ready-to-upload Colab notebook for room reconstruction and single-prop mesh generation:

- Notebook: [room_reconstruction.ipynb](room_reconstruction.ipynb)
- Reference research & licensing audit: [docs/room-video-research.md](../../docs/room-video-research.md)

## Quick Start

1. Open [Google Colab](https://colab.research.google.com/) and upload `tools/room-colab/room_reconstruction.ipynb`.
2. Choose GPU runtime:
   - **T4 / L4**: Path A (COLMAP strict Level-A holdout + `gsplat` train-only -> `.spz`) and Path C (`model_aligner`).
   - **A100 / L40S / H100 (>=24 GB VRAM)**: Path B (TRELLIS.2 single-object PBR `.glb`; requires `conda`/Miniforge for `setup.sh --new-env`; `nvdiffrast`/`nvdiffrec` carry separate non-MIT licenses).
3. `USE_GOOGLE_DRIVE` defaults to `False` (ephemeral `/content/ham-san-room-colab`). Enable it only if you want persistent storage in `MyDrive/ham-san-room-colab/`.
4. Upload `walk.mp4` (Path A) or `prop.png` (Path B) into `WORK_DIR`.
5. Bring exported artifacts (`room.spz` or `prop.glb`) back locally and inspect/integrate into `.scratch/antigravity-room/room-v2.blend` via official Blender Lab MCP.
