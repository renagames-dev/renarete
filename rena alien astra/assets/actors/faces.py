"""Register illustrated heads to the original poses before the stride atlas is built."""
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


# Measurements refer to a 245-high pose study (298 wide for the prone pose).
# Each neck seam runs from the nape to the underside of the chin.
# Moving a face here also updates the menu portrait and every running frame.
POSES = {
    'front': ('face-source', 0, (28, 0, 64, 52), 0, [(26,40),(36,45),(45,50),(54,47),(65,40)]),
    'idle': ('face-source', 2, (0, 0, 44, 48), 0, [(0,39),(10,40),(14,37),(22,41),(33,48),(46,48)]),
    'run': ('face-source', 2, (92, 0, 137, 49), -3, [(89,40),(99,40),(104,39),(110,41),(124,49),(139,50)]),
    'hammer': ('face-source', 1, (95, 55, 136, 105), -8, [(92,91),(102,92),(106,89),(112,95),(124,103),(139,105)]),
    'jump': ('face-source', 2, (49, 0, 98, 53), -2, [(46,41),(57,43),(62,40),(71,45),(86,53),(100,54)]),
    'trip': ('face-reactions', 1, (44, 0, 92, 52), 0, [(42,42),(53,43),(58,41),(68,47),(82,52),(94,52)]),
    'win': ('face-source', 1, (18, 18, 54, 58), 11, [(15,44),(25,49),(29,48),(36,52),(48,58),(57,57)]),
    'abduct': ('face-reactions', 2, (28, 19, 65, 52), 8, [(26,40),(34,47),(43,51),(47,49),(57,50),(67,48)]),
    'down': ('face-reactions', 0, (1, 17, 67, 68), 66, [(0,64),(35,68),(59,67),(64,62),(65,49),(52,31),(44,22)]),
}


@lru_cache(maxsize=None)
def head(sheet, column):
    with Image.open(Path(__file__).with_name(sheet + '.png')) as atlas:
        width, height = atlas.size
        cell = atlas.crop((column * width // 3, 0, (column + 1) * width // 3, height))
        return cell.crop(cell.getchannel('A').point(lambda a: 255 if a > 18 else 0).getbbox())


def register_face(body, pose):
    sheet, column, bounds, angle, seam = POSES[pose]
    scale = body.width / 298 if pose == 'down' else body.height / 245
    left, top, right, bottom = bounds
    points = [(seam[0][0], top - 3), (seam[-1][0], top - 3), *reversed(seam)]
    if pose == 'down':
        points = [(-2, 13), (35, 13), (45, 19), (51, 28), (59, 34),
                  (66, 51), (65, 61), (57, 68), (-2, 71)]
    mask = Image.new('L', body.size)
    ImageDraw.Draw(mask).polygon([(round(x*scale), round(y*scale)) for x,y in points], fill=255)
    if pose == 'abduct':
        # Restore the ship's translucent light behind the smaller tilted silhouette.
        pixels = np.array(body)
        selection = np.array(mask)
        sample_y = round(15*scale)
        sample = pixels[sample_y]
        center = 49.5*scale
        for row in range(round((top-3)*scale), round((bottom+2)*scale)):
            indices = np.flatnonzero(selection[row])
            # The upper, unobstructed cross-section of the cone widens downwards.
            width_ratio = (10+0.19*15)/(10+0.19*row/scale)
            source_x = np.rint(center+(indices-center)*width_ratio).astype(int)
            pixels[row,indices] = sample[np.clip(source_x,0,body.width-1)]
        body = Image.fromarray(pixels)
    else:
        body.paste((0,0,0,0), (0,0,body.width,body.height), mask)
    face = head(sheet, column).rotate(angle, Image.Resampling.BICUBIC, expand=True)
    face = face.crop(face.getchannel('A').getbbox())
    face = face.resize((round((right-left)*scale),round((bottom-top)*scale)), Image.Resampling.LANCZOS)
    body.alpha_composite(face, (round(left*scale),round(top*scale)))
    return body
