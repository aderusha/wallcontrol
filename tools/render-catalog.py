"""Regenerate the small library previews from the pinned public STL list."""

from pathlib import Path
import argparse
import base64
import gzip
import hashlib
import json
import sys
from urllib.parse import quote
from urllib.request import urlopen

import numpy as np
import render

web = render.web
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("repo", type=Path, nargs="?", default=render.repo)
parser.add_argument("--resume", action="store_true")
parser.add_argument("--meshes", action="store_true", help="Only regenerate the interactive geometry")
parser.add_argument("--only", metavar="INDEX", type=int, nargs="+", help="Rebuild specific catalog indices")
parser.add_argument("--variant", default="cuda_ad_rgb")
args = parser.parse_args()
render.repo = args.repo
revision, listing = (
    (web / "catalog.js").read_text(encoding="utf8").split("const catalog = ")
)
revision = json.loads(revision.split(" = ")[1].strip().rstrip(";"))
files = json.loads(listing.strip().rstrip(";"))
project = "aderusha/DDD-Printable-Wall-Control-System"
tree = json.load(
    urlopen(
        f"https://api.github.com/repos/{project}/git/trees/{revision}?recursive=1",
        timeout=30,
    )
)
info = {entry["path"]: entry for entry in tree["tree"]}
if not args.meshes:
    import mitsuba as mi
    mi.set_variant(args.variant)
    mi.set_log_level(mi.LogLevel.Error)
render.output = web / "assets" / "parts"
render.output.mkdir(exist_ok=True)
render.tex["white"] = [0.49, 0.56, 0.68]


def read(path):
    entry = info[path]
    local = render.repo / path
    blob = local.read_bytes() if local.is_file() else b""
    if len(blob) != entry["size"] and blob.startswith(b"solid ") and b"\0" not in blob:
        blob = blob.replace(b"\r\n", b"\n")

    def matches(data):
        return (
            hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
            == entry["sha"]
        )

    if not matches(blob):
        blob = urlopen(
            f"https://raw.githubusercontent.com/{project}/{revision}/{quote(path)}",
            timeout=45,
        ).read()
        assert matches(blob), path
    return render.mesh(blob)


def preview_mesh(m, dimensions, a, e, tone, i):
    # Quantization is for display only. The download still uses the original STL.
    # Keep the original topology, including thread detail and through holes.
    vertices = np.rint(m.reshape((-1, 3)) * 590).astype("<i2")
    xyz, faces = np.unique(vertices, axis=0, return_inverse=True)
    faces = faces.astype("<u2" if len(xyz) < 65536 else "<u4")
    packed = gzip.compress(xyz.tobytes() + faces.tobytes(), compresslevel=4, mtime=0)
    data = [i, dimensions.round(5).tolist(), a, e, tone, len(xyz),
            base64.b64encode(packed).decode("ascii")]
    (render.output / f"{i}.js").write_text("partGeometry(" +
        json.dumps(data, separators=(",",":"))[1:-1] + ");\n", encoding="utf8")


def thumbnail(path, i):
    t = read(path)
    t -= t.min((0, 1))
    dimensions = t.max((0, 1))
    x, y, z = t.transpose(2, 0, 1)
    a, e = 33, 28
    tone = "blue"
    if path.startswith(("Sidepieces/", "Quickhooks/")):
        x, y, z = -x, y, -z
        a, e = 26, 19
        if "/Flats/" in path:
            a = 55
    elif Path(path).name == "4x10x8mm Pin.stl":
        x, y, z = x, z, -y
        tone = "white"
    elif "Lock Pin" in path:
        x, y, z = x, -y, -z
    elif path.startswith(("Centerpieces/Spacer", "Centerpieces/Locking", "Centerpieces/Honeycomb")):
        if not path.startswith("Centerpieces/Honeycomb"):
            x, y, z = x, -y, -z
        a, e = 28, 20
        tone = "white"
    elif "Wall Control Panel" in path:
        x, y, z = x, z, -y
        tone = "panel"
    else:
        e = 32
        name = Path(path).name
        if name in {
            "1x3 Clockwork 300mm Calipers.stl",
            "1x3 Mitutoyo 500-196-30 Calipers.stl",
            "1x4 Mitutoyo 500-785 Super Calipers.stl",
            "3x2 Craftsman V20 Charger CMCB204-CK.stl",
            "2x5 DeWalt DCB112 12-20V Charger.stl",
        }:
            # Back against the bed. On the calipers the long socket axis is Z.
            a, e = 28, 20
        elif name in {
            "1x2 Wera Zyklop 8000 C 1-2in Comfort Ratchet.stl",
            "2x3 DeWalt DCF850 1-4in Impact Driver.stl",
            "2x3 FOTRIC TK5 Thermal Imager.stl",
        }:
            # Tabs along Y, tool opening toward negative X.
            x, y, z = -y, z, -x
        elif name in {
            "4x4 Large Pliers Rack.stl",
            "1x2 Klein Tools 32313HD Ratcheting Screwdriver.stl",
            "1x2 Titan 11332 Swivel Head Nano Ratchets.stl",
            "4x3 DeWalt DCE592B GRABO Lifter.stl",
        }:
            # The slot opens toward the far edge of the bed.
            x, y, z = -x, z, y
        else:
            x, y, z = x, z, -y
        if name in {"1x2 Wera 3-8 Zyklop Ratchet.stl", "2x2 Milwaukee 3-8 Cordless Ratchet.stl"}:
            # Printed upside down. Roll around the viewing axis, keeping the slot forward.
            x, y = -x, -y
        tone = "white" if "Centerpieces/" in path else "blue"
    m = np.stack([x, y, z], axis=-1)
    m -= (m.min((0, 1)) + m.max((0, 1))) * 0.5
    m *= 110 / np.max(m.max((0, 1)) - m.min((0, 1)))
    preview_mesh(m, dimensions, a, e, tone, i)
    if args.meshes:
        return
    render.mat.clear()
    render.objects.clear()
    render.add(tone, m)
    render.render(
        width=420, height=280, spp=36, name=str(i), angle=a, elev=e, margin=1.12
    )


failed = []
if args.only and any(not 0 <= i < len(files) for i in args.only):
    parser.error("Choose an index in catalog.js")
for i, path in enumerate(files):
    if args.only and i not in args.only:
        continue
    if args.resume and (render.output / f"{i}.js").is_file() and (args.meshes or (render.output / f"{i}.webp").is_file()):
        continue
    try:
        thumbnail(path, i)
        if not i % 50:
            print(i, path, flush=True)
    except Exception as err:
        print("Error", i, path, err, flush=True)
        failed.append(i)
print("Finished", (len(set(args.only)) if args.only else len(files)) - len(failed), "previews. Failed indices", failed)
if failed:
    sys.exit(1)
