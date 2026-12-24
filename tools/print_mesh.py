"""Prepare the printable copies named in builds.js. Never edit source STLs."""
import struct

import manifold3d as mf
import numpy as np
from render import mesh


def solid(triangles):
    """Read a closed solid in its original coordinates, with positive winding."""
    tri = triangles.astype('<f4')
    if np.linalg.det(tri.astype(float)).sum() < 0:
        tri = tri[:, ::-1]
    verts, faces = np.unique(tri.reshape(-1, 3), axis=0, return_inverse=True)
    return mf.Manifold(mf.Mesh(verts, faces.reshape(-1, 3).astype('<u4')))


def check_edges(tri):
    _, indices = np.unique(tri.reshape(-1, 3), axis=0, return_inverse=True)
    faces = indices.reshape(-1, 3)
    edges = np.stack([faces, np.roll(faces, -1, axis=1)], -1).reshape(-1, 2)
    asc = edges[edges[:, 0] < edges[:, 1]]
    desc = edges[edges[:, 0] > edges[:, 1]][:, ::-1]
    assert len(asc) * 2 == len(edges)
    unique = np.unique(asc, axis=0)
    assert len(unique) == len(asc) == len(desc)
    assert np.array_equal(unique, np.unique(desc, axis=0))


def printable_copy(raw, method):
    original = mesh(raw)
    if method == 'origin':
        # A few SketchUp exports are metres away from the drawing origin.
        # The slicer can lose the entire part before it even starts arranging.
        offset = original.min(axis=(0, 1))
        assert offset[0] > 2000
        original = original - offset
        assert np.allclose(original.astype('<f4'), original, atol=.00001, rtol=0)
    if method == 'winding':
        # Two mirrored left brackets have all faces wound inward.
        assert np.linalg.det(original).sum() < 0
        triangles = original[:, ::-1].astype('<f4')
        assert np.array_equal(triangles[:, ::-1], original.astype('<f4'))
    else:
        # Retriangulate collinear faces at the translated coordinates.
        tolerance = {'m12': .002, 'irwin': .001, 'origin': .00001}[method]
        components = sorted(solid(original).decompose(), key=lambda x: -x.volume())
        body = components[0]
        assert all(abs(t.volume()) < 1e-5 for t in components[1:])
        fixed = body.as_original().simplify(tolerance)
        assert abs(body.volume() - fixed.volume()) < .01
        assert np.allclose(body.bounding_box(), fixed.bounding_box(), rtol=0, atol=.0001)
        data = fixed.to_mesh()
        triangles = data.vert_properties[data.tri_verts, :3].astype('<f4')

    check_edges(triangles)
    assert solid(triangles).volume() > 0
    assert np.linalg.det(triangles.astype(float)).sum() > 0
    points = triangles.astype(float)
    n = np.cross(points[:, 1] - points[:, 0], points[:, 2] - points[:, 0])
    lengths = np.linalg.norm(n, axis=1)
    assert np.all(lengths > 0)
    facets = np.zeros(len(triangles), dtype=[('n', '<f4', 3), ('p', '<f4', (3,3)), ('attr', '<u2')])
    facets['n'] = n / lengths[:, None]
    facets['p'] = triangles
    return struct.pack('<80sI', b'DDD Wall Control | print kit mesh | millimeters', len(triangles)) + facets.tobytes()
