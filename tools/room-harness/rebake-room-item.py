"""Rebuild a dense painted model as a light mesh with a fresh atlas, sampling colour from the original surface."""
import sys
import time
from pathlib import Path

import fast_simplification
import numpy as np
import trimesh
import xatlas
from PIL import Image
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree

SIZE = 768


def load(path):
    scene = trimesh.load(path, process=False)
    return scene.to_geometry() if hasattr(scene, 'to_geometry') else scene.dump(concatenate=True)


def raster(uv, faces, values):
    out = np.zeros((SIZE, SIZE, values.shape[1]), np.float32)
    hit = np.zeros((SIZE, SIZE), bool)
    for face in faces:
        p = uv[face] * SIZE - 0.5
        low, high = np.floor(p.min(0)).astype(int) - 1, np.ceil(p.max(0)).astype(int) + 2
        low, high = np.maximum(low, 0), np.minimum(high, SIZE)
        x, y = np.meshgrid(np.arange(low[0], high[0]), np.arange(low[1], high[1]))
        (ax, ay), (bx, by), (cx, cy) = p
        area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if abs(area) < 1e-9:
            continue
        v = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / area
        w = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area
        inside = (v >= -0.02) & (w >= -0.02) & (v + w <= 1.02)
        a, b, c = values[face]
        out[y[inside], x[inside]] = a + v[inside][:, None] * (b - a) + w[inside][:, None] * (c - a)
        hit[y[inside], x[inside]] = True
    return out, hit


def rebake(source, target, triangles):
    began = time.time()
    dense = load(source)
    texture = np.asarray(dense.visual.material.baseColorTexture.convert('RGB'))
    welded = trimesh.Trimesh(np.asarray(dense.vertices), np.asarray(dense.faces), process=False)
    welded.merge_vertices(merge_tex=True, merge_norm=True, digits_vertex=5)
    pieces = trimesh.graph.connected_components(welded.face_adjacency, nodes=np.arange(len(welded.faces)))
    keep = np.concatenate([piece for piece in pieces if len(piece) > len(welded.faces) * 0.004])
    dropped = len(welded.faces) - len(keep)
    welded.update_faces(np.isin(np.arange(len(welded.faces)), keep))
    welded.remove_unreferenced_vertices()
    points, faces = fast_simplification.simplify(
        np.asarray(welded.vertices, np.float32), np.asarray(welded.faces, np.int32), target_count=triangles, agg=4)
    light = trimesh.Trimesh(points, faces, process=True)
    light.update_faces(light.nondegenerate_faces())
    light.remove_unreferenced_vertices()

    count = 1500000
    dense_faces = np.asarray(dense.faces)
    samples, owner = trimesh.sample.sample_surface(dense, count, seed=1)
    corners = np.asarray(dense.vertices)[dense_faces[owner]]
    weights = trimesh.triangles.points_to_barycentric(corners, samples)
    uv = (np.asarray(dense.visual.uv)[dense_faces[owner]] * weights[..., None]).sum(1)
    h, w = texture.shape[:2]
    column = np.clip(np.floor(uv[:, 0] * w), 0, w - 1).astype(int)
    row = np.clip(np.floor((1 - uv[:, 1]) * h), 0, h - 1).astype(int)
    colours = texture[row, column].astype(np.float32)
    facing = np.asarray(dense.face_normals)[owner]
    tree = cKDTree(samples)

    remap, index, coordinates = xatlas.parametrize(light.vertices, light.faces)
    atlas = xatlas.Atlas()
    atlas.add_mesh(light.vertices, light.faces)
    options = xatlas.PackOptions()
    options.resolution, options.padding, options.bilinear = SIZE, 5, True
    atlas.generate(pack_options=options)
    remap, index, coordinates = atlas[0]
    vertices, normals = light.vertices[remap], np.asarray(light.vertex_normals)[remap]
    baked, hit = raster(coordinates, index, np.concatenate([vertices, normals], 1).astype(np.float32))
    spots = baked[hit]
    _, near = tree.query(spots[:, :3], k=24, workers=2)
    agree = np.einsum('ijk,ik->ij', facing[near], spots[:, 3:]) > 0.25
    agree[~agree.any(1)] = True
    found = np.empty((len(spots), 3), np.float32)
    for start in range(0, len(spots), 60000):
        part = slice(start, start + 60000)
        shades = np.where(agree[part][..., None], colours[near[part]], np.nan)
        middle = np.nanmedian(shades, 1)
        order = np.linalg.norm(shades - middle[:, None], axis=2)
        order = np.where(np.isnan(order), 1e9, order)
        best = np.argsort(order, 1)[:, :5]
        rows = np.arange(len(best))[:, None]
        valid = np.take_along_axis(agree[part], best, 1)[..., None]
        chosen = colours[near[part]][rows, best]
        found[part] = (chosen * valid).sum(1) / np.maximum(valid.sum(1), 1)
    image = np.zeros((SIZE, SIZE, 3), np.float32)
    image[hit] = found
    nearest = distance_transform_edt(~hit, return_distances=False, return_indices=True)
    image = image[tuple(nearest)]
    picture = Image.fromarray(image.clip(0, 255).astype(np.uint8))
    flipped = np.stack([coordinates[:, 0], 1 - coordinates[:, 1]], 1)
    material = trimesh.visual.material.PBRMaterial(baseColorTexture=picture, metallicFactor=0.0, roughnessFactor=0.62, name='srgb')
    trimesh.Trimesh(vertices, index, vertex_normals=normals, process=False,
                    visual=trimesh.visual.TextureVisuals(uv=flipped, material=material)).export(target)
    print('BAKED', Path(source).stem, len(dense.faces), '->', len(index), 'dropped', dropped, f'{time.time() - began:.0f}s', flush=True)


if __name__ == '__main__':
    rebake(sys.argv[1], sys.argv[2], int(sys.argv[3]))
