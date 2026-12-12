function selectRegion(pixels, w, h, start, threshold) {
  // Étape 2 : renvoyer un Uint8Array binaire de taille w*h.
  const mask = new Uint8Array(w * h);

  const queue = [start];
  mask[start] = 1;

  const startR = pixels[start * 4];
  const startG = pixels[start * 4 + 1];
  const startB = pixels[start * 4 + 2];

  let head = 0;

  while (head < queue.length) {
    const current = queue[head++];

    const x = current % w;
    const y = Math.floor(current / w);

    const neighbors = [];

    if (x > 0) neighbors.push(current - 1);
    if (x < w - 1) neighbors.push(current + 1);
    if (y > 0) neighbors.push(current - w);
    if (y < h - 1) neighbors.push(current + w);

    for (const neighbor of neighbors) {
      if (mask[neighbor] === 1) continue;

      const r = pixels[neighbor * 4];
      const g = pixels[neighbor * 4 + 1];
      const b = pixels[neighbor * 4 + 2];

      const distance =
        (r - startR) ** 2 +
        (g - startG) ** 2 +
        (b - startB) ** 2;

      if (distance <= threshold ** 2) {
        mask[neighbor] = 1;
        queue.push(neighbor);
      }
    }
  }

  return mask;
}

function composite(source, candidate, mask) {
  // Étape 3 : conserver la source hors du masque.
  const result = new Uint8ClampedArray(source);

  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === 1) {
      result[i * 4] = candidate[i * 4];
      result[i * 4 + 1] = candidate[i * 4 + 1];
      result[i * 4 + 2] = candidate[i * 4 + 2];
    }
  }

  return result;
}

function overlap(predicted, expected) {
  // Étape 4 : calculer intersection / union.
  let intersection = 0;
  let union = 0;

  for (let i = 0; i < predicted.length; i++) {
    if (predicted[i] === 1 && expected[i] === 1) {
      intersection++;
    }

    if (predicted[i] === 1 || expected[i] === 1) {
      union++;
    }
  }

  if (union === 0) {
    return 1;
  }

  return intersection / union;
}
