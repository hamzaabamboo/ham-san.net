import json
import os
import shutil
import sys

from PIL import Image

source, done = sys.argv[1:3]
os.makedirs(done, exist_ok=True)
designs = json.load(open(f"{source}/cards.json"))
names = [f"{design['variant']}-{side}" for side in ("front", "back") for design in designs]
wide, small = (2048, 1238), (512, 310)
columns = 4
sheet = Image.new("RGB", (small[0] * columns, small[1] * -(-len(names) // columns)), "white")
for old in os.listdir(done):
    if old.endswith(".avif"):
        os.remove(f"{done}/{old}")
for i, name in enumerate(names):
    face = Image.open(f"{source}/{name}.png").convert("RGB")
    face = face.crop((0, 0, face.width - 1, face.height - 1))
    face.resize(wide, Image.LANCZOS).save(
        f"{done}/{name}.avif", quality=56, speed=5, subsampling="4:4:4"
    )
    at = (i % columns * small[0], i // columns * small[1])
    sheet.paste(face.resize(small, Image.LANCZOS), at)
sheet.save(f"{done}/sheet.avif", quality=58, speed=5, subsampling="4:4:4")
shutil.copy(f"{source}/cards.json", f"{done}/cards.json")
for name in sorted(os.listdir(done)):
    print(f"{os.path.getsize(f'{done}/{name}') / 1000:7.1f} KB  {name}")
