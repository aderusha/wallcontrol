"""Render the guide illustrations from the DDD printable parts using Mitsuba.

Developer utility for the live 3D assemblies and fallback WebP files.
Assembly axes in mm: X across the wall, Y up, Z out toward the viewer.
"""

import argparse
from contextlib import contextmanager
import subprocess
import json
from zipfile import ZipFile
from pathlib import Path
import re
import struct

import manifold3d as mf
import numpy as np
from PIL import Image

web = Path(__file__).resolve().parents[1]
repo = web.parent / "GitHub" / "DDD-Printable-Wall-Control-System"
output = web / "assets"
mat = {}
objects = []
source = None
kit = None
tex = {
    "blue": [0.009, 0.15, 0.83],
    "white": [0.625, 0.67, 0.75],
    "panel": [0.044, 0.056, 0.079],
    "black": [0.011, 0.014, 0.021],
}


def mesh(p):
    b = p if isinstance(p, bytes) else Path(p).read_bytes()
    n = struct.unpack_from("<I", b, 80)[0]
    if 84 + n * 50 == len(b):
        return np.frombuffer(b[84:], dtype="(3,)f4,(3,3)f4,u2")["f1"].astype(float)
    return np.array(
        [[float(y) for y in x.split()] for x in re.findall(rb"vertex\s+([^\r\n]+)", b)]
    ).reshape(-1, 3, 3)


def model(pattern):
    matches = list(repo.glob(pattern + "*.stl"))
    if len(matches) != 1:
        raise ValueError(f"Expected one model for {pattern}, got {matches}")
    return matches[0]


@contextmanager
def use_kit(key):
    """Read the exact distributed files, even without the CAD checkout."""
    global kit
    previous = kit
    with ZipFile(web / "kits" / (key + ".zip")) as files:
        kit = files
        try:
            yield
        finally:
            kit = previous


def part(p):
    global source
    if kit:
        prefix = Path(p).name
        names = [name for name in kit.namelist() if name.startswith(prefix) and name.endswith(".stl")]
        exact = prefix + ".stl"
        if exact in names:
            names = [exact]
        if len(names) != 1:
            raise ValueError(f"Expected one kit component for {p}, got {names}")
        source = names[0]
        a = mesh(kit.read(source))
    else:
        path = model(p)
        source = path.name
        a = mesh(path)
    return a - a.min((0, 1))


def arr(s):
    m = s.to_mesh()
    return m.vert_properties[m.tri_verts, :3].astype(float)


def box(d, pos):
    return mf.Manifold.cube(d, center=True).translate(pos)


def board(xslots, yslots, ycenter, offset=0):
    """Illustrative panel crop with a dark backing behind the slots."""
    w = xslots * 25.4 + 1
    h = yslots * 50.8 + (-9 if offset else 12)
    # The hook throat sets the limit for this illustration. The separate
    # reference panel STL uses 1.5875 mm, which intersects the 1.4 mm throat.
    thickness = 1.4
    s = box([w, h, thickness], [0, ycenter, -thickness / 2])
    holes = []
    for c in range(xslots):
        x = (c - (xslots - 1) / 2) * 25.4
        for y in range(yslots):
            holes.append(
                box([2.2, 25.4, 6], [x, ycenter + 50.8 * (y - (yslots - 1) / 2), 0])
            )
        if c < xslots - 1:
            for y in range(-1 if offset else 0, yslots * 2 - 1):
                holes.append(
                    mf.Manifold.cylinder(6, 3.175, 3.175, 64, True).translate(
                        [x + 12.7, ycenter + 25.4 * (y - yslots + 1) + offset, 0]
                    )
                )
    for hole in holes:
        s -= hole
    meshblock = arr(s)
    add("panel", meshblock)
    add("black", arr(box([w - 0.05, h - 0.05, 0.3], [0, ycenter, -7.0])))
    for x in (-w / 2 + 0.55, w / 2 - 0.55):
        add("panel", arr(box([1.1, h, 5.7], [x, ycenter, -4.43])))
    for y in (ycenter - h / 2 + 0.55, ycenter + h / 2 - 0.55):
        add("panel", arr(box([w, 1.1, 5.7], [0, y, -4.43])))


def add(color, tri):
    mat.setdefault(color, []).append(tri)
    objects.append((source if color in ("blue", "white") else None, color, tri))


def sides(w, h, depth=0, gap=0, forward=0, kind="L", hook=False, inverted=False):
    """Turn the flat print into a vertical bracket. The hook extends 10 mm behind Z=0."""
    for k in (-1, 1):
        label = "Left" if k < 0 else "Right"
        path = (
            f"Flats/{h}x0 Flat "
            if not depth
            else f"{kind}_brackets/{h}x{depth} {kind} Bracket Flat "
        )
        if inverted:
            path = path.replace("Bracket Flat", "Bracket Inverted Flat")
        a = part(
            "Sidepieces/" + (path.replace("Flat ", "Hook ") if hook else path) + label
        )
        x, y, z = a.transpose(2, 0, 1)
        add(
            "blue",
            np.stack(
                [
                    k * ((w * 25.4 - 2.4) / 2 + gap + z),
                    y - 3.1 * (h % 2),
                    (x if k < 0 else x.max() - x) - 10 + forward,
                ],
                -1,
            ),
        )


def back(w, h, lock=True, forward=0, lift=0, perforated=False, horiz=False, shift=0):
    folder = (
        "Locking_spacer"
        if lock
        else ("Spacer_perforated" if perforated else "Spacer_blank")
    )
    if horiz:
        folder = "Locking_spacer_for_horizontal_Wall_Control"
    label = "Locking Spacer" if lock else ("Spacer perforated" if perforated else "Spacer blank")
    a = part(f"Centerpieces/{folder}/{h}x{w} {label}")
    add(
        "white",
        a * [1, -1, -1]
        + [shift - a[:, :, 0].max() / 2, a[:, :, 1].max() + lift, 6.25 + forward],
    )


def pin(x, y, z, retreat=0):
    # Quarter-turn registration of the male and female helix in print coordinates.
    a = part("Accessories/8mm Lock Pin")
    body = a[:, :, [1, 0, 2]] * [1, 1, -1] - [8, 8, 0]
    if retreat:
        theta = 2 * np.pi * retreat / 2.5
        c, s = np.cos(theta), np.sin(theta)
        body = body @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]])
    add("blue", body + [x, y, 6.25 + z + retreat])


def hero(explode=1, hor=False):
    w = 3
    h = 2
    # Give the default vertical crop one extra slot row, leaving both the
    # slot centers and the intermediate hole row visible around the hanger.
    if hor:
        board(6, 2, 12.6, 12.7)
    else:
        board(6, 3, 38.0)
    # Center each blade in a slot and each thread over the matching round
    # hole. Stop the tapered pin just short of flush with the spacer face.
    with use_kit("double-h" if hor else "double"):
        sides(w, h, 1, 0.1 + 30 * explode, 34 * explode, hook=True)
        back(w, h, True, 34 * explode, horiz=hor, shift=0.1)
        for x in (-25.4, 25.4):
            pin(x, 12.6 + 12.7 * int(hor), 94 * explode, retreat=0.2)


def render(*, width, height, angle, elev, spp, name, margin=1.04):
    import mitsuba as mi

    T = mi.ScalarTransform4f

    def norm(v):
        return v / np.linalg.norm(v)

    rad = np.deg2rad(angle)
    eye = np.deg2rad(elev)
    front = np.array(
        [np.sin(rad) * np.cos(eye), np.sin(eye), np.cos(rad) * np.cos(eye)]
    )
    right = norm(np.cross([0, 1, 0], front))
    up = np.cross(front, right)
    axes = np.column_stack((right, up, front))
    allpts = (
        np.concatenate([np.concatenate(v) for v in mat.values()]).reshape(-1, 3) @ axes
    )
    center = (allpts.max(0) + allpts.min(0)) / 2
    target = axes @ center
    span = max(np.ptp(allpts, axis=0)[:2] * [1, width / height]) * margin
    look = T.look_at(
        origin=(target + front * 680).tolist(), target=target.tolist(), up=[0, 1, 0]
    )
    scene = {
        "type": "scene",
        "integrator": {"type": "path", "max_depth": 5, "hide_emitters": True},
        "sensor": {
            "type": "orthographic",
            "to_world": look @ T.scale([span * 0.5] * 3),
            "film": {
                "type": "hdrfilm",
                "width": width,
                "height": height,
                "pixel_format": "rgba",
                "filter": {"type": "gaussian", "stddev": 0.48},
            },
            "sampler": {"type": "independent", "sample_count": spp},
        },
        "ambient": {
            "type": "constant",
            "radiance": {"type": "rgb", "value": [0.135, 0.153, 0.188]},
        },
    }
    for i, (pos, size, power) in enumerate(
        [
            ([-160, 220, 210], [104, 92], 10.4),
            ([160, 100, -170], [96, 120], 5.5),
            ([150, 80, 180], [90, 70], 2.35),
        ]
    ):
        scene["light" + str(i)] = {
            "type": "rectangle",
            "to_world": T.look_at(origin=pos, target=[0, 15, 10], up=[0, 1, 0])
            @ T.scale([*size, 1]),
            "emitter": {
                "type": "area",
                "radiance": {"type": "rgb", "value": power},
            },
        }
    for color, pieces in mat.items():
        tri = np.concatenate(pieces).astype("f4")
        bsdf = mi.load_dict(
            {
                "type": "roughplastic",
                "alpha": 0.24 if color != "panel" else 0.4,
                "distribution": "ggx",
                "diffuse_reflectance": {"type": "rgb", "value": tex[color]},
                "int_ior": 1.43,
            }
        )
        m = mi.Mesh(color, True)
        m.set_bsdf(bsdf)
        pm = mi.traverse(m)
        pm["positions"] = mi.TensorXf(tri.reshape(-1, 3))
        pm["faces"] = mi.TensorXu(
            np.arange(len(tri) * 3, dtype="uint32").reshape(-1, 3)
        )
        pm.update()
        scene[color] = m
    sc = mi.load_dict(scene)
    img = 0
    n = min(spp, 12)
    for i in range(spp // n):
        img += np.array(mi.render(sc, spp=n, seed=i)) / (spp // n)
    buf = mi.Bitmap(img).convert(mi.Bitmap.PixelFormat.RGBA, mi.Struct.Type.UInt8, True)

    Image.fromarray(np.array(buf)).save(output / (name + ".webp"), quality=95, method=5)


def deck(path, flip=False, e=0):
    a = part(path)
    x, y, z = a.transpose(2, 0, 1)
    if flip:
        x, y = x.max() - x, y.max() - y
    add("white", np.stack([x - x.max() / 2, 48.15 - z + e * 36, 6.45 + y + e * 6], -1))


def driver(e=0, hor=False):
    sides(4, 2, 2, gap=e * 21)
    back(4, 2, False, perforated=True)
    # Roll the rack 180° about its tab centerline (X) relative to a plain
    # deck. Its print-bed face goes underneath and its high row is at the wall.
    rack = part("Centerpieces/Tool_hooks/2x4 10x")
    x, y, z = rack.transpose(2, 0, 1)
    socket_center = 46.25
    tab_center = 1.9
    up = socket_center + (z - tab_center)
    reach = 6.45 + (y.max() - y)
    add("white", np.stack([x - x.max() / 2, up + e * 30, reach + e * 6], -1))


def pegs(w, lift, e, extra=0):
    a = part("Accessories/4x10")
    x, y, z = a.transpose(2, 0, 1)
    for k in (-1, 1):
        for row in range(2):
            add(
                "white",
                np.stack(
                    [
                        y - 3.95 + k * ((w * 25.4 - 2.4) / 2 + extra + e * 10),
                        x - 4.95 + 12.6 + 25.4 * row + lift,
                        4.35 + 1.95 - z,
                    ],
                    -1,
                ),
            )


def clips(e=0, hor=False):
    r = 1 + int(hor)
    sides(3, 2 + r, gap=22 * e)
    back(3, r, True, horiz=hor)
    pin(-0.1, 12.6 + 12.7 * int(hor), 0.01 + 30 * e)
    a = part("Centerpieces/Spacer_clip-on/2x3 Spacer clip-on")
    add(
        "white", a * [1, -1, -1] + [-a[:, :, 0].max() / 2, 50.6 + r * 25.4 + 5 * e, 8.6]
    )
    pegs(3, r * 25.4 + 5 * e, e)


def shelf(e=0, hor=False):
    sides(4, 2, 2, kind="Angle", gap=e * 22)
    back(4, 2, True, horiz=hor)
    pin(-12.8, 12.6 + 12.7 * int(hor), 0.01 + 31 * e)
    deck("Centerpieces/Spacer_blank/2x4 Spacer blank", e=e)


def double(e=0, hor=False):
    sides(3, 2, 1, hook=True, gap=e * 30)
    back(3, 2, True, horiz=hor)
    for x in (-25.4, 25.4):
        pin(x - 0.1, 12.6 + 12.7 * int(hor), 0.01 + e * 47)


def uhook(e=0, hor=False):
    sides(2, 2, 2, gap=21 * e)
    back(2, 2, False)
    deck("Centerpieces/U_hooks/2x2 30mm", True, e)


def battery(e=0, hor=False):
    sides(2, 2, 0, gap=22 * e)
    a = part("Centerpieces/Tool_hooks/2x2_milwaukee_M12_battery")
    x, y, z = a.transpose(2, 0, 1)
    add("white", np.stack([x - x.max() / 2, z, y.max() - y], -1))
    pegs(2, 0, e)


def recipe(build, e, horizontal):
    """Place kit meshes in mm around the hook columns. One row = 25.4 mm."""
    layout = build.get("layout", "deck")
    primary = build["parts"][0][0]
    if layout == "quick":
        x, y, z = part(primary).transpose(2, 0, 1)
        add("blue", np.stack([z + 9 * e, y, 53.8 - x], -1))
        x, y, z = part(build["parts"][1][0]).transpose(2, 0, 1)
        add("white", np.stack([9.1 - x - 14 * e, y, 2.9 - z], -1))
        return

    w = build["width"]
    side = build.get("horizontalSides", build["sides"]) if horizontal else build["sides"]
    h, depth = map(int, side.split("/")[1].split()[0].split("x"))
    kind = side.split("_")[0]
    top = h * 25.4 - 4.55  # top horizontal socket center
    # Several racks have a full nominal span, or a lip 0.1 mm wider at each end.
    extra = 0.1 if layout in ("caliper", "pinned") or build["id"] in ("ratchet", "irwin", "pliers") else 0
    # Give the deep six-cell frame enough separation to expose the lock
    # holes and both drives when seen from above.
    six_cell = build["id"] == "gridfinity-3x2"
    inverted = " Inverted " in side
    sides(w, h, depth, kind=kind, gap=extra + (34 if six_cell else 23) * e, inverted=inverted)
    if build.get("lock"):
        back(w, h, True, horiz=horizontal)
        # Keep the drive accessible from the front, under the cradle.
        for col in ([w - 1] if build["lock"][1] == 1 else [0, w - 1]):
            pin((col - (w - 1) / 2) * 25.4 - .1, 25.3 if horizontal else 12.6, .01 + e * 36)
    elif layout not in ("pinned", "tile"):
        back(w, h, False, perforated="Spacer_perforated" in build["parts"][-1][0])

    a = part(primary)
    x, y, z = a.transpose(2, 0, 1)
    x = x - x.max() / 2
    if layout == "tile":
        # The tab side of this unusually thick tile faces the wall.
        add("white", np.stack([x, y, z + 2.45], -1))
    elif layout == "pinned":
        add("white", np.stack([x, z, y.max() - y], -1))
        pegs(w, 0, e, extra)
    elif layout == "caliper":
        # One socket per end. The long axis of each pin runs out from the wall.
        lift, reach = e * 27, e * 9
        add("white", np.stack([x, y + top - 20.85 + lift, z + 6.45 + reach], -1))
        u, v, q = part("Accessories/4x10").transpose(2, 0, 1)
        for side in (-1, 1):
            add("white", np.stack([v - 3.95 + side * (37 + 11 * e),
                                  q - 1.95 + top + lift, u - 4.95 + 19.05 + reach], -1))
    else:
        # Rotate the print about its tab centerline so the sockets stay engaged.
        if build.get("mount") == "reversed":
            x, y = -x, y.max() - y
        elif build.get("mount") == "underside":
            x, z = -x, 3.8 - z
        base = (4.35 if inverted else top) - 1.9 + (68 if six_cell else 29) * e
        rear = 6.45 + build.get("offset", 0) * 25.4 + 9 * e
        add("white", np.stack([x, base + z, rear + y.max() - y], -1))
        if layout == "tray":
            center = rear + y.max() / 2
            u, v, q = part(build["parts"][1][0]).transpose(2, 0, 1)
            add("white", np.stack([u - u.max() / 2, q + base + 1.5 + 26 * e,
                                   center + v.max() / 2 - v], -1))


def guides():
    """The public print list is also the assembly manifest."""
    source_js = (web / "builds.js").read_text(encoding="utf8")
    manifest = json.loads(subprocess.check_output(
        ["node", "-e", source_js + "\nconsole.log(JSON.stringify(builds));"],
        cwd=web, encoding="utf8"))
    original = {fn.__name__: fn for fn in (driver, clips, uhook, battery, shelf, double)}

    def make_guide(build):
        def draw(e=0, horizontal=False):
            key = build["id"] + ("-h" if horizontal else "")
            with use_kit(key):
                if build["id"] in original:
                    original[build["id"]](e, horizontal)
                else:
                    recipe(build, e, horizontal)
        draw.__name__ = build["id"]
        draw.locking = bool(build.get("lock"))
        draw.elevation = {"quick": 18, "pinned": 27, "tile": 17,
                          "caliper": 24, "tray": 35}.get(build.get("layout"), 33)
        if build["id"] in ("double", "clips", "battery", "shelf", "gridfinity-3x2"):
            draw.elevation = 23
        return draw

    return [make_guide(b) for b in manifest]


def main():
    global repo, output
    import mitsuba as mi

    renderers = guides()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=repo)
    parser.add_argument("--output", type=Path, default=output)
    parser.add_argument(
        "--variant", default="cuda_ad_rgb", choices=["cuda_ad_rgb", "llvm_ad_rgb"]
    )
    parser.add_argument("--only", nargs="+", choices=["hero"] + [g.__name__ for g in renderers])
    args = parser.parse_args()
    repo, output = args.repo, args.output
    mi.set_variant(args.variant)
    if not args.only or "hero" in args.only:
        tex["white"] = [0.8, 0.82, 0.85]
        for hor in [False, True]:
            for exploded, label in [(1, "exploded"), (0, "assembled")]:
                mat.clear()
                objects.clear()
                hero(exploded, hor)
                name = label + ("-h" if hor else "")
                render(width=1920, height=1280, angle=33, elev=21, name=name, spp=240)
        tex["white"] = [0.625, 0.67, 0.75]
    for guide in renderers:
        if args.only and guide.__name__ not in args.only:
            continue
        for horizontal in [False, True] if guide.locking else [False]:
            for exploded in (0, 1):
                mat.clear()
                objects.clear()
                guide(exploded, horizontal)
                name = (
                    guide.__name__
                    + ("-h" if horizontal else "")
                    + ("-parts" if exploded else "")
                )
                elevation = 24 if exploded else guide.elevation
                render(
                    width=1200,
                    height=800,
                    angle=29 if exploded else 34,
                    elev=elevation,
                    name=name,
                    spp=192,
                    margin=1.11,
                )


if __name__ == "__main__":
    main()
