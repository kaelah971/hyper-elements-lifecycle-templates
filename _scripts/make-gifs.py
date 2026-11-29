"""Joins the frames draw-illustrations.mjs drew into looping GIFs, at email size (520 px shown, drawn at 2x)."""
import glob
import os
from PIL import Image

OUT = "_assets/illustrations"
for name in ["team-board", "dashboard", "welcome", "offline", "card-update", "delivery"]:
    files = sorted(glob.glob(f"{OUT}/frames/{name}-[0-9][0-9].png"))
    frames = [Image.open(f).convert("RGB").resize((1040, 520), Image.LANCZOS) for f in files]
    first = frames[0].quantize(colors=128, method=Image.MEDIANCUT, dither=Image.NONE)
    rest = [f.quantize(palette=first, dither=Image.NONE) for f in frames[1:]]
    first.save(f"{OUT}/{name}.gif", save_all=True, append_images=rest, duration=170, loop=0, optimize=True, disposal=1)
    # The still, for anyone who wants a PNG instead.
    frames[0].save(f"{OUT}/{name}.png")
    print(name, len(frames), "frames", os.path.getsize(f"{OUT}/{name}.gif") // 1024, "KB")
