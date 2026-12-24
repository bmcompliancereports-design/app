"""Four 512 px grain tiles: black/white noise, alpha sigma 4.5 % once drawn at 50 % opacity."""
import numpy as np
from PIL import Image
r = np.random.default_rng(28)
for i in range(4):
    n = r.normal(0, .045, (512, 512)); a = np.zeros((512, 512, 4), np.uint8)
    a[..., :3] = np.where(n > 0, 255, 0)[..., None]; a[..., 3] = np.clip(np.abs(n) * 2 * 255, 0, 255)
    Image.fromarray(a).save(f'public/grain{i}.png')
