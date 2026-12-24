"""Cut the generated striped dog into its parts, repaint it cleanly and lay out the points its soft body runs on."""
import json
import sys

import fast_simplification
import numpy as np
import trimesh
import xatlas
from PIL import Image
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree

SIZE = 2048
PARTS = ['body', 'head', 'ear-left', 'ear-right', 'arm-left', 'arm-right', 'foot-left', 'foot-right']
tan, light = (241, 208, 169), (247, 219, 185)
brown, dark, ink = (108, 71, 51), (86, 55, 38), (52, 31, 21)
cloth, stripe = (240, 224, 200), (88, 57, 39)


def pieces(source):
    scene = trimesh.load(source, process=False).to_geometry()
    mesh = trimesh.Trimesh(np.asarray(scene.vertices), np.asarray(scene.faces), process=False)
    mesh.merge_vertices(merge_tex=True, merge_norm=True, digits_vertex=5)
    low, high = mesh.bounds
    points = (mesh.vertices - [(low[0] + high[0]) / 2, low[1], (low[2] + high[2]) / 2]) / (high[1] - low[1])
    groups = trimesh.graph.connected_components(mesh.face_adjacency, nodes=np.arange(len(mesh.faces)))
    found = []
    for faces in sorted(groups, key=len, reverse=True)[1:24]:
        part = trimesh.Trimesh(points, mesh.faces[faces], process=True)
        part.update_faces(part.nondegenerate_faces())
        part.remove_unreferenced_vertices()
        trimesh.repair.fix_normals(part)
        if part.volume < 0:
            part.invert()
        found.append(part)
    return found


def largest(found, where):
    return max((part for part in found if where(*part.bounds)), key=lambda part: abs(part.volume))


def rounded(found, where, detail, swell=0.004, soften=6):
    """A closed ball stretched over the part: the generated head and snout have holes where they meet."""
    hull = largest(found, where).convex_hull
    ball = trimesh.creation.icosphere(subdivisions=detail)
    low, high = hull.bounds
    middle, size = (low + high) / 2, (high - low) / 2
    ways = ball.vertices * size
    lengths = np.linalg.norm(ways, axis=1)
    hits, rays, _ = hull.ray.intersects_location(np.tile(middle, (len(ways), 1)), ways / lengths[:, None], multiple_hits=False)
    reach = np.ones(len(ways))
    reach[rays] = np.linalg.norm(hits - middle, axis=1) / lengths[rays]
    mates = ball.vertex_neighbors
    for _ in range(soften):
        reach = np.array([0.5 * reach[i] + 0.5 * reach[mates[i]].mean() for i in range(len(reach))])
    part = trimesh.Trimesh(middle + ways * reach[:, None], ball.faces, process=False)
    part.vertices = part.vertices + part.vertex_normals * swell
    return part


def pick(found, where, target, swell=0.004, smooth=12):
    best = largest(found, where)
    points, faces = np.asarray(best.vertices, np.float32), np.asarray(best.faces, np.int32)
    if len(faces) > target:
        points, faces = fast_simplification.simplify(points, faces, target_count=target, agg=3)
    part = trimesh.Trimesh(points, faces, process=True)
    trimesh.smoothing.filter_taubin(part, lamb=0.5, nu=0.52, iterations=smooth)
    part.vertices = part.vertices + part.vertex_normals * swell
    return part


def torso():
    heights = [0.004, 0.03, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.42, 0.48, 0.52, 0.545]
    half = [0.03, 0.115, 0.151, 0.194, 0.213, 0.21, 0.198, 0.181, 0.159, 0.136, 0.124, 0.1, 0.05]
    back = [-0.07, -0.165, -0.199, -0.24, -0.259, -0.267, -0.267, -0.257, -0.239, -0.208, -0.177, -0.13, -0.08]
    front = [-0.01, 0.085, 0.121, 0.158, 0.176, 0.176, 0.166, 0.152, 0.135, 0.11, 0.09, 0.06, 0.01]
    wide, rear, fore = (PchipInterpolator(heights, line) for line in (half, back, front))
    hem = 0.236
    rows = np.concatenate([np.linspace(0.004, hem - 0.004, 13), [hem - 0.002, hem], np.linspace(hem + 0.004, 0.545, 18)])
    around = np.linspace(0, 2 * np.pi, 49)[:-1]
    rings = []
    for y in rows:
        lip = 0.0085 if y >= hem - 1e-6 else 0.0
        x = (wide(y) + lip) * np.sin(around)
        middle, deep = (fore(y) + rear(y)) / 2, (fore(y) - rear(y)) / 2 + lip
        rings.append(np.stack([x, np.full_like(x, y), middle + deep * np.cos(around)], 1))
    points, count = np.concatenate(rings), len(around)
    faces = []
    for row in range(len(rows) - 1):
        for i in range(count):
            a, b = row * count + i, row * count + (i + 1) % count
            faces += [[a, b, a + count], [b, b + count, a + count]]
    ends = [points[:count].mean(0) - [0, 0.002, 0], points[-count:].mean(0)]
    points = np.vstack([points, ends])
    last = (len(rows) - 1) * count
    for i in range(count):
        faces += [[len(points) - 2, (i + 1) % count, i], [len(points) - 1, last + i, last + (i + 1) % count]]
    body = trimesh.Trimesh(points, faces, process=False)
    if body.volume < 0:
        body.invert()
    return body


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


def banded(at, edges, colours):
    return np.asarray(colours, np.float32)[np.searchsorted(edges, at)]


def near_line(points, line):
    line, best = np.asarray(line, np.float32), np.full(len(points), 9.0, np.float32)
    for a, b in zip(line, line[1:]):
        way = b - a
        t = np.clip(((points - a) @ way) / (way @ way), 0, 1)
        best = np.minimum(best, np.linalg.norm(points - a - t[:, None] * way, axis=1))
    return best


def paint(points, part, extra):
    x, y, z = points.T
    colour = np.tile(np.asarray(tan, np.float32), (len(points), 1))
    body = part == 0
    colour[body] = banded(y[body], [0.236, 0.292, 0.346, 0.4, 0.45], [tan, stripe, cloth, stripe, cloth, stripe])
    head = part == 1
    left = np.interp(y, [0.7, 0.796, 0.845, 0.886, 0.918, 0.94, 0.962], [0.0, 0.0, 0.01, 0.035, 0.074, 0.13, 0.24])
    colour[head & (extra == 0) & (x > left) & (y < 0.962) & (z > -0.03)] = brown
    eye = ((np.abs(x) - 0.113) / 0.0165) ** 2 + ((y - 0.794) / 0.029) ** 2 < 1
    colour[head & (extra == 0) & (z > 0.05) & eye] = ink
    muzzle = head & (extra == 1)
    colour[muzzle] = light
    smile = [(0, 0.7), (0, 0.604), (0.02, 0.591), (0.045, 0.587), (0.07, 0.595), (0.09, 0.611), (0.1, 0.63)]
    drawn = near_line(np.stack([np.abs(x), y], 1), smile) < 0.0058
    colour[muzzle & drawn & (z > 0.12)] = ink
    colour[head & (extra == 2)] = dark
    colour[part == 3] = brown
    for side, index in ((-1, 4), (1, 5)):
        arm = part == index
        start, end = np.array([side * 0.118, 0.475, -0.01]), np.array([side * 0.3, 0.1, 0.05])
        way = (end - start) / np.linalg.norm(end - start)
        along = (points[arm] - start) @ way
        colour[arm] = banded(along, [0.0, 0.034, 0.068, 0.102, 0.162], [stripe, cloth, stripe, cloth, stripe, tan])
    return colour


def scatter(part, gap, deep, seed):
    """Points just under the skin, evenly apart, then the hollow filled the same way."""
    rng = np.random.default_rng(seed)
    skin, owner = trimesh.sample.sample_surface(part, 6000, seed=seed)
    thick = part.ray.intersects_location(skin - part.face_normals[owner] * 1e-4, -part.face_normals[owner], multiple_hits=False)
    reach = np.full(len(skin), 1.0)
    reach[thick[1]] = np.linalg.norm(thick[0] - skin[thick[1]], axis=1)
    radius = np.minimum(deep, reach * 0.46)
    candidates = skin - part.face_normals[owner] * radius[:, None]
    chosen, radii = [], []
    for i in rng.permutation(len(candidates)):
        if radius[i] < deep * 0.45:
            continue
        if not chosen or np.min(np.linalg.norm(np.asarray(chosen) - candidates[i], axis=1)) > gap:
            chosen.append(candidates[i])
            radii.append(radius[i])
    low, high = part.bounds
    grid = np.stack(np.meshgrid(*[np.arange(a + gap / 2, b, gap * 0.95) for a, b in zip(low, high)], indexing='ij'), -1).reshape(-1, 3)
    for spot in grid[part.contains(grid)]:
        if np.min(np.linalg.norm(np.asarray(chosen) - spot, axis=1)) > gap * 0.92:
            chosen.append(spot)
            radii.append(deep)
    return np.asarray(chosen), np.asarray(radii)


def skeleton(solids):
    spots, radii, owner = [], [], []
    for index, solid in enumerate(solids):
        gap = 0.098 if index < 2 else 0.082
        points, sizes = scatter(solid, gap, 0.05 if index < 2 else 0.042, index + 3)
        spots.append(points)
        radii.append(sizes)
        owner += [index] * len(points)
    spots, radii, owner = np.concatenate(spots), np.concatenate(radii), np.asarray(owner)
    joints = [(0, 1, (0, 0.5, -0.03), 0.14)]
    for side, ear, arm, foot in ((-1, 2, 4, 6), (1, 3, 5, 7)):
        joints += [(1, ear, (side * 0.17, 0.91, -0.03), 0.1), (0, arm, (side * 0.13, 0.42, -0.01), 0.11), (0, foot, (side * 0.11, 0.13, 0.09), 0.13)]
    near = []
    for i, spot in enumerate(spots):
        gap = 0.18 if owner[i] < 2 else 0.155
        mates = [int(j) for j in np.flatnonzero((owner == owner[i]) & (np.linalg.norm(spots - spot, axis=1) < gap)) if j != i]
        for a, b, middle, reach in joints:
            if owner[i] not in (a, b) or np.linalg.norm(spot - middle) > reach:
                continue
            other = b if owner[i] == a else a
            mates += [int(j) for j in np.flatnonzero((owner == other) & (np.linalg.norm(spots - middle, axis=1) < reach) & (np.linalg.norm(spots - spot, axis=1) < 0.2))]
        near.append(sorted(set(mates)))
    return spots, radii, owner, near


def main(source, target, body):
    found = pieces(source)
    side = lambda sign, low, high: (low[0] + high[0]) * sign > 0
    head = rounded(found, lambda low, high: high[1] > 0.99, 4)
    muzzle = rounded(found, lambda low, high: low[2] > 0.08 and 0.7 < high[1] < 0.75 and high[0] > 0.15, 4, 0.004, 14)
    nose = rounded(found, lambda low, high: low[2] > 0.2 and high[1] > 0.75 and high[2] > 0.29, 3, 0.005, 3)
    solids = [torso(), trimesh.util.concatenate([head, muzzle, nose])]
    limbs = [(lambda low, high: low[1] > 0.45 and high[1] > 0.95 and abs(low[0] + high[0]) > 0.4, 1500),
             (lambda low, high: low[1] < 0.1 and high[1] > 0.45 and high[2] < 0.2 and abs(low[0] + high[0]) > 0.4, 1600),
             (lambda low, high: high[1] < 0.3 and high[2] > 0.28 and abs(low[0] + high[0]) > 0.2, 1200)]
    for where, target_count in limbs:
        for sign in (-1, 1):
            solids.append(pick(found, lambda low, high: where(low, high) and side(sign, low, high), target_count, smooth=30))
    shell, owner, extra = [], [], []
    for index, group in enumerate([[solids[0]], [head, muzzle, nose], *[[solid] for solid in solids[2:]]]):
        for kind, solid in enumerate(group):
            shell.append(solid)
            owner += [index] * len(solid.vertices)
            extra += [kind] * len(solid.vertices)
            print(PARTS[index], kind, len(solid.faces), solid.bounds.round(3).tolist())
    whole = trimesh.util.concatenate(shell)
    owner, extra = np.asarray(owner), np.asarray(extra)
    normals = np.concatenate([solid.vertex_normals for solid in shell])
    atlas = xatlas.Atlas()
    atlas.add_mesh(whole.vertices, whole.faces)
    options = xatlas.PackOptions()
    options.resolution, options.padding, options.bilinear = SIZE, 8, True
    atlas.generate(pack_options=options)
    remap, index, uv = atlas[0]
    points = whole.vertices[remap]
    texels, hit = raster(uv, index, np.concatenate([points, owner[remap][:, None], extra[remap][:, None]], 1).astype(np.float32))
    spots = texels[hit]
    colour = paint(spots[:, :3], np.rint(spots[:, 3]).astype(int), np.rint(spots[:, 4]).astype(int))
    image = np.zeros((SIZE, SIZE, 3), np.float32)
    image[hit] = colour
    image = image[tuple(distance_transform_edt(~hit, return_distances=False, return_indices=True))]
    picture = Image.fromarray(image.clip(0, 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS)
    material = trimesh.visual.material.PBRMaterial(baseColorTexture=picture, metallicFactor=0.0, roughnessFactor=0.9, name='dog')
    mesh = trimesh.Trimesh(points, index, vertex_normals=normals[remap], process=False,
                           visual=trimesh.visual.TextureVisuals(uv=np.stack([uv[:, 0], 1 - uv[:, 1]], 1), material=material))
    mesh.vertex_attributes['_PART'] = owner[remap].astype(np.float32)
    mesh.export(target)
    spots, radii, part, near = skeleton(solids)
    drop = [i for i, mates in enumerate(near) if len(mates) < 3]
    print('faces', len(index), 'vertices', len(points), 'points', len(spots), 'mates', np.mean([len(m) for m in near]).round(1), 'lonely', drop)
    print('points per part', np.bincount(part).tolist())
    json.dump({'points': spots.round(4).tolist(), 'radii': radii.round(4).tolist(), 'parts': part.tolist(), 'near': near}, open(body, 'w'), separators=(',', ':'))


if __name__ == '__main__':
    main(*sys.argv[1:4])
