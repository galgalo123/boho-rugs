import { BARE, fromHex, GRID, rugEdge, type Mockup } from "@/lib/rug-making";

// The rug at each stage of being made. Every layer is SIZE across and see-through where there is no rug.
// The yarn, glue and fabric are pictures in /public/about. The flat mockup, the marker lines and the routes the tools
// take are worked out here from mockup.png. The design is the same both ways round, so the back needs no mirroring.

export const SIZE = 720;
export type Layer = HTMLCanvasElement;
export type Picture = "sketch" | "cloth" | "back" | "glue" | "dry" | "backing" | "shaggy" | "carved" | "close-shaggy" | "close-shaved" | "close-carved";
export type Artwork = { mockup: Mockup; pictures: Record<Picture, Layer> };

export const sheet = (size = SIZE): [Layer, CanvasRenderingContext2D] => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return [canvas, canvas.getContext("2d")!];
};

/** Remembers each drawing for as long as its mockup is in use. */
function kept<T>(make: (mockup: Mockup) => T): (mockup: Mockup) => T {
  const done = new WeakMap<Mockup, T>();
  return (mockup) => {
    let made = done.get(mockup);
    if (!made) done.set(mockup, (made = make(mockup)));
    return made;
  };
}

/** The mockup's squares as smooth shapes: which yarn is under each pixel. */
const shapes = kept(({ map, yarns }) => {
  const out = new Uint8Array(SIZE * SIZE);
  const bare = yarns.length;
  const votes = new Float32Array(bare + 1);
  const step = GRID / SIZE;
  const pull = Array.from({ length: SIZE }, (_, i) => {
    const at = (i + 0.5) * step - 0.5;
    const first = Math.floor(at) - 1;
    return { first, weights: [0, 1, 2, 3].map((k) => Math.exp(-((first + k - at) ** 2) / 1.1)) };
  });
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      votes.fill(0);
      for (let j = 0; j < 4; j++) {
        const row = pull[y].first + j;
        for (let i = 0; i < 4; i++) {
          const col = pull[x].first + i;
          const yarn = row < 0 || col < 0 || row >= GRID || col >= GRID ? BARE : map[row * GRID + col];
          votes[yarn === BARE ? bare : yarn] += pull[y].weights[j] * pull[x].weights[i];
        }
      }
      let best = 0;
      for (let v = 1; v <= bare; v++) if (votes[v] > votes[best]) best = v;
      out[y * SIZE + x] = best === bare ? BARE : best;
    }
  }
  return out;
});
export const yarnUnder = (mockup: Mockup, x: number, y: number) => (x < 0 || y < 0 || x >= SIZE || y >= SIZE ? BARE : shapes(mockup)[Math.floor(y) * SIZE + Math.floor(x)]);

/** How far each pixel is from the nearest change of colour. */
const fromEdge = kept((mockup) => {
  const yarn = shapes(mockup);
  const far = new Float32Array(yarn.length).fill(99);
  for (let y = 1; y < SIZE; y++) for (let x = 1; x < SIZE; x++) if (yarn[y * SIZE + x] !== yarn[y * SIZE + x - 1] || yarn[y * SIZE + x] !== yarn[(y - 1) * SIZE + x]) far[y * SIZE + x] = 0;
  const pass = (start: number, end: number, way: number) => {
    for (let i = start; i !== end; i += way) {
      far[i] = Math.min(far[i], (far[i - way] ?? 99) + 1, (far[i - way * SIZE] ?? 99) + 1, (far[i - way * (SIZE + 1)] ?? 99) + 1.4, (far[i - way * (SIZE - 1)] ?? 99) + 1.4);
    }
  };
  pass(0, far.length, 1);
  pass(far.length - 1, -1, -1);
  return far;
});

function pixels(paint: (i: number, x: number, y: number) => number[] | null): Layer {
  const [canvas, pen] = sheet();
  const image = pen.createImageData(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      const c = paint(i, x, y);
      if (!c) continue;
      image.data[i * 4] = c[0];
      image.data[i * 4 + 1] = c[1];
      image.data[i * 4 + 2] = c[2];
      image.data[i * 4 + 3] = 255;
    }
  }
  pen.putImageData(image, 0, 0);
  return canvas;
}

/** The mockup itself: flat colour. */
export const flat = kept((mockup) => {
  const yarn = shapes(mockup);
  const colours = mockup.yarns.map(fromHex);
  return pixels((i) => (yarn[i] === BARE ? null : colours[yarn[i]]));
});

/** The mockup taken apart, one layer for each yarn. */
export const apart = kept((mockup) => {
  const yarn = shapes(mockup);
  const layers = mockup.yarns.map((hex) => {
    const [canvas, pen] = sheet();
    return { canvas, pen, colour: fromHex(hex), image: pen.createImageData(SIZE, SIZE) };
  });
  for (let i = 0; i < yarn.length; i++) {
    if (yarn[i] === BARE) continue;
    const { image, colour } = layers[yarn[i]];
    image.data[i * 4] = colour[0];
    image.data[i * 4 + 1] = colour[1];
    image.data[i * 4 + 2] = colour[2];
    image.data[i * 4 + 3] = 255;
  }
  return layers.map(({ canvas, pen, image }) => {
    pen.putImageData(image, 0, 0);
    return canvas;
  });
});

/** Marker pen along every line between two colours, drawn by a hand that is not quite steady. */
export const marker = kept((mockup) => {
  const far = fromEdge(mockup);
  return pixels((_, x, y) => {
    const wx = Math.round(x + Math.sin(y / 23) * 1.2 + Math.sin(y / 7) * 0.5);
    const wy = Math.round(y + Math.sin(x / 19) * 1.2);
    return (far[wy * SIZE + wx] ?? 99) < 2.6 ? [17, 17, 17] : null;
  });
});

/** One small piece of cloth, repeated over the whole frame. */
export function covering(piece: CanvasImageSource): Layer {
  const [canvas, pen] = sheet();
  pen.fillStyle = pen.createPattern(piece, "repeat")!;
  pen.fillRect(0, 0, SIZE, SIZE);
  return canvas;
}

/** A rug lying on something, with its shadow. */
export function lying(layer: Layer): Layer {
  const [canvas, pen] = sheet();
  pen.shadowColor = "rgb(11 11 11 / 0.35)";
  pen.shadowBlur = 16;
  pen.shadowOffsetY = 7;
  pen.drawImage(layer, 0, 0);
  return canvas;
}

export const edge = kept((mockup) => rugEdge(mockup).map(([x, y]) => [x * SIZE, y * SIZE] as const));

export type Spot = { x: number; y: number; yarn: number };

/** Spots along the marker lines, in an order a hand could follow. */
export const lineSpots = kept((mockup) => {
  const far = fromEdge(mockup);
  const found: Spot[] = [];
  const gap = 12;
  for (let y = 0; y < SIZE; y += gap) {
    for (let x = 0; x < SIZE; x += gap) {
      let spot: Spot | null = null;
      for (let j = 0; j < gap && !spot; j++) for (let i = 0; i < gap && !spot; i++) if (far[(y + j) * SIZE + x + i] === 0) spot = { x: x + i, y: y + j, yarn: 0 };
      if (spot) found.push(spot);
    }
  }
  const route: Spot[] = [];
  let here = found[0];
  while (found.length) {
    let next = 0;
    let best = Infinity;
    found.forEach((s, i) => {
      const d = (s.x - here.x) ** 2 + (s.y - here.y) ** 2;
      if (d < best) [best, next] = [d, i];
    });
    [here] = found.splice(next, 1);
    route.push(here);
  }
  return route;
});

/** Spots all over the back of the rug, one yarn at a time, up and down in rows. */
export const fillSpots = kept((mockup) => {
  const spots: Spot[] = [];
  const gap = 14;
  mockup.yarns.forEach((_, yarn) => {
    for (let col = 0; col * gap < SIZE; col++) {
      const down: Spot[] = [];
      for (let y = gap / 2; y < SIZE; y += gap) {
        const x = col * gap + gap / 2;
        if (yarnUnder(mockup, x, y) === yarn) down.push({ x, y, yarn });
      }
      spots.push(...(col % 2 ? down.reverse() : down));
    }
  });
  return spots;
});

/** Spots all over the back of the rug, side to side from the top. */
export const spreadSpots = kept((mockup) => {
  const spots: Spot[] = [];
  const gap = 24;
  for (let row = 0; row * gap < SIZE; row++) {
    const across: Spot[] = [];
    for (let x = gap / 2; x < SIZE; x += gap) if (yarnUnder(mockup, x, row * gap + gap / 2) !== BARE) across.push({ x, y: row * gap + gap / 2, yarn: 0 });
    spots.push(...(row % 2 ? across.reverse() : across));
  }
  return spots;
});
