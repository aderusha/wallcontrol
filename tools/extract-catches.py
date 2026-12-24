"""Recover the two blade outlines and their short terminal variants from SketchUp exports."""
from collections import Counter
import json
from pathlib import Path

import numpy as np
from render import mesh, repo, web


def outline(height):
    path = repo / 'Sidepieces' / 'Flats' / f'{height}x0 Flat Left.stl'
    faces = mesh(path)
    faces -= faces.min((0, 1))
    # The face on the outside of each 2.2 mm catch preserves the actual arcs.
    caps = faces[np.all(abs(faces[:, :, 2] - 2.2) < .0001, axis=1), :, :2]
    edges = Counter()
    for tri in caps.round(4):
        for a, b in zip(tri, np.roll(tri, -1, axis=0)):
            edges[tuple(sorted((tuple(a), tuple(b))))] += 1
    graph = {}
    for (a, b), count in edges.items():
        if count == 1:
            graph.setdefault(a, []).append(b)
            graph.setdefault(b, []).append(a)
    # Take the lowest loop. Heights 1 and 2 have only a top catch.
    first = min(graph, key=lambda p: (p[1], p[0]))
    loop = [first]
    while True:
        nxt = next(p for p in graph[loop[-1]] if len(loop) == 1 or p != loop[-2])
        if nxt == first:
            break
        assert nxt not in loop
        loop.append(nxt)
    assert len(loop) == (109 if height <= 2 else 71)
    xy = np.array(loop)
    # Reference each blade to its two-row station at the top of the upright.
    xy[:, 1] -= (height % 2) * 3.1 + ((height - 1) % 2 + 1) * 25.4 - .2
    if np.linalg.det(np.stack([xy, np.roll(xy, -1, axis=0)], axis=1)).sum() < 0:
        xy = xy[::-1]
    return xy.round(4).tolist()


data = dict(zip(['single', 'top', 'last', 'lower'], map(outline, range(1, 5))))
(web / 'catches.js').write_text(
    '// SketchUp flat sidepieces, extracted by tools/extract-catches.py in mm.\n'
    'const bladeProfiles = ' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='utf-8')
