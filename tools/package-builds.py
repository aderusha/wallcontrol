"""Rebuild Pages assets from the published upstream tree and local printable STLs.

Uses Python, NumPy, Pillow, manifold3d and Node.js. Optional argument is the source
repo directory. Set DDD_REVISION to another public commit to update the index.
The script never changes the source checkout.
"""

from pathlib import Path
from functools import lru_cache
from urllib.parse import quote
from urllib.request import urlopen
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import hashlib
import json
import os
import subprocess
import sys
from print_mesh import printable_copy

web = Path(__file__).resolve().parents[1]
repo = (
    Path(sys.argv[1])
    if len(sys.argv) > 1
    else web.parent / "GitHub" / "DDD-Printable-Wall-Control-System"
)
revision = os.getenv("DDD_REVISION", "351ddd81c775c3c5b52d8f04e9e859d7914daa77")
url = (
    "https://api.github.com/repos/aderusha/DDD-Printable-Wall-Control-System/git/trees/"
)
with urlopen(url + revision + "?recursive=1", timeout=30) as response:
    tree = json.load(response)
assert not tree["truncated"] and tree["sha"] == revision
files = {v["path"]: v for v in tree["tree"] if v["path"].lower().endswith(".stl")}
# Preview packets and thumbnails share their numeric ID with the catalog.
# Keep surviving IDs stable. Fill any vacancies with new paths first, moving
# an entry from the tail only when more files were removed than added.
index_file = web / "catalog.js"
old = json.loads(index_file.read_text(encoding="utf8").split("const catalog = ")[1].strip().rstrip(";"))
assert len(set(old)) == len(old)
ordered = [path if path in files else None for path in old[:len(files)]]
pending = iter(sorted(set(files) - set(ordered)))
ordered = [path or next(pending) for path in ordered] + list(pending)
assert len(ordered) == len(files) and set(ordered) == set(files)
catalog = (
    "const revision = "
    + json.dumps(revision)
    + ";\nconst catalog = "
    + json.dumps(ordered, indent=2)
    + ";\n"
)
guides = subprocess.check_output(
    [
        "node",
        "-e",
        (web / "builds.js").read_text(encoding="utf8")
        + """
console.log(JSON.stringify(builds.flatMap(b => (b.lock ? [false,true] : [false]).map(h => ({
  name:b.id+(h?'-h':''), title:b.title, parts:buildList(b,h), steps:b.steps,
  panel:b.lock ? (h?'horizontal':'vertical') : 'either'
})))));
""",
    ],
    cwd=web,
    encoding="utf8",
)


def entry(archive, name, data):
    archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED, compresslevel=9)


@lru_cache(maxsize=None)
def read_source(file):
    path = repo / file
    data = path.read_bytes() if path.is_file() else b""
    if (
        len(data) != files[file]["size"]
        and data.startswith(b"solid ")
        and b"\0" not in data
    ):
        data = data.replace(b"\r\n", b"\n")  # Windows Git checkout of an ASCII STL
    # Compare Git blob identifiers so the ZIP and the individual links agree.
    def matches(blob):
        header = f"blob {len(blob)}\0".encode("ascii")
        return hashlib.sha1(header + blob).hexdigest() == files[file]["sha"]
    if not matches(data):
        print("Using the published file for", file)
        raw = "https://raw.githubusercontent.com/aderusha/DDD-Printable-Wall-Control-System/"
        with urlopen(raw + revision + "/" + quote(file), timeout=45) as response:
            data = response.read()
        assert matches(data), file
    return data


kits = web / "kits"
kits.mkdir(exist_ok=True)
corrected = kits / "printable"
corrected.mkdir(exist_ok=True)
for guide in json.loads(guides):
    parts = guide["parts"]
    models = []
    notes = []
    for q in parts:
        name = Path(q["file"]).name
        data = read_source(q["file"])
        if q.get("repair"):
            method = q["repair"]
            # The published STLs now contain these fixes. Apply them only
            # when reproducing the earlier snapshot from the archived exports.
            if revision == "f3611c814ffaa56e9f5314e6b2552e7853f8d2ba":
                data = printable_copy(data, method)
            (corrected / name).write_bytes(data)
            note = {"origin": "moved to the origin for slicing",
                    "winding": "corrected face direction"}.get(method, "cleaned mesh seams")
            notes.append(f"{name} - {note}. The parts library retains the original.")
        models.append((name, data))
    lines = [
        guide["title"],
        "DDD Wall Control | Derusha Digital Designs",
        "Panel pattern - " + guide["panel"],
        "",
        "Print at 100% in millimeters, in the supplied orientation.",
        "Each distinct STL appears once. Print the quantities below.",
        "",
    ]
    lines += [f"{p['quantity']} x {Path(p['file']).name}" for p in parts]
    lines += ["", *[f"{i + 1}. {v}" for i, v in enumerate(guide["steps"])]]
    if notes:
        lines += ["", "Print kit corrections", *notes]
    if guide["panel"] != "either":
        lines += [
            "",
            "Use a 1/4-inch square drive. Stop when the tip enters the round hole.",
        ]
    with ZipFile(kits / (guide["name"] + ".zip"), "w") as archive:
        entry(archive, "PRINT LIST.txt", "\r\n".join(lines).encode("utf8"))
        entry(archive, "LICENSE.txt", (web / "LICENSE").read_bytes())
        for filename, data in models:
            entry(archive, filename, data)
    print(
        guide["name"], len(parts), "files,", sum(p["quantity"] for p in parts), "prints"
    )

(kits / "8mm Lock Pin.stl").write_bytes(read_source("Accessories/8mm Lock Pin.stl"))
index_file.write_text(catalog, encoding="utf8", newline="\n")
print(len(files), "published STLs")
