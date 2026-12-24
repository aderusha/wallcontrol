"""Check the print kits and assembled meshes locally. No GPU or network required."""
from collections import Counter
from itertools import combinations
from zipfile import ZipFile

import numpy as np

import render
from print_mesh import check_edges, solid


def check_kit(key, files):
    counts = Counter(name for name, _, _ in render.objects)
    with ZipFile(render.web / 'kits' / (key + '.zip')) as archive:
        assert archive.testzip() is None, key
        names = list(counts) + ['PRINT LIST.txt', 'LICENSE.txt']
        assert sorted(archive.namelist()) == sorted(names), key
        notes = archive.read('PRINT LIST.txt').decode('utf8').splitlines()
        for name, quantity in counts.items():
            assert f'{quantity} x {name}' in notes, (key, name)
            data = archive.read(name)
            if name in files:
                assert data == files[name], (key, name)
                continue
            files[name] = data
            triangles = render.mesh(data)
            check_edges(triangles)
            assert np.linalg.det(triangles).sum() > 0, name
            assert solid(triangles).volume() > 0, name

    # The renderer rotates some parts from print to mounted coordinates.
    # Test the full-precision rigid transforms, before display compression.
    bodies = [solid(tri) for _, _, tri in render.objects]
    mates = [set() for _ in bodies]
    worst = 0
    for i, j in combinations(range(len(bodies)), 2):
        a, b = bodies[i], bodies[j]
        assert a.volume() > 0 and b.volume() > 0, (key, i, j)
        # Allow rounding where exported faces meet. Units are cubic mm.
        overlap = abs((a ^ b).volume())
        assert overlap < .05, (key, i, j, overlap)
        worst = max(worst, overlap)
        if a.min_gap(b, .25) < .15:
            mates[i].add(j)
            mates[j].add(i)
    connected = {0}
    for _ in bodies:
        connected.update(set.union(*(mates[i] for i in connected)))
    assert len(connected) == len(bodies), (key, 'detached part', mates)
    for i, (name, _, _) in enumerate(render.objects):
        if name == '4x10x8mm Pin.stl':
            assert len(mates[i]) == 2, (key, 'connector needs two mates', i)
    return worst


def main():
    files = {}
    overlaps = []
    # Check both intro scenes against the steel, excluding the poster backing.
    for horizontal in (False, True):
        render.objects.clear()
        render.mat.clear()
        render.hero(0, horizontal)
        panel = solid(render.objects[0][2])
        for name, _, triangles in render.objects:
            if name:
                part = solid(triangles)
                assert abs((panel ^ part).volume()) < .001, (horizontal, name)
                assert panel.min_gap(part, .2) < .11, (horizontal, name)
    for draw in render.guides():
        for horizontal in ([False, True] if draw.locking else [False]):
            render.objects.clear()
            render.mat.clear()
            draw(0, horizontal)
            key = draw.__name__ + ('-h' if horizontal else '')
            overlaps.append(check_kit(key, files))
    for path in (render.web / 'kits' / 'printable').glob('*.stl'):
        assert path.read_bytes() == files[path.name], path.name
    print(f'{len(overlaps)} connected assemblies, {len(files)} closed STLs, '
          f'largest pairwise overlap {max(overlaps):.5f} mm^3')


if __name__ == '__main__':
    main()
