"use client";

import { Film, type Script } from "./Film";
import { apart, edge, fillSpots, flat, lineSpots, lying, marker, sheet, SIZE, spreadSpots, type Layer, type Spot } from "./layers";
import { MarkerPen, Scissors, Spreader, TuftingGun } from "./Tools";

// One short film for each step of making a rug.

type Pen = CanvasRenderingContext2D;
/** How far through one part of a film we are, 0 to 1. */
const part = (at: number, from: number, to: number) => Math.max(0, Math.min(1, (at - from) / (to - from)));
const smooth = (t: number) => t * t * (3 - 2 * t);

const lay = (pen: Pen, layer: Layer, strength = 1) => {
  pen.globalAlpha = strength;
  pen.drawImage(layer, 0, 0);
  pen.globalAlpha = 1;
};
const fresh = (pen: Pen, ...layers: Layer[]) => {
  pen.clearRect(0, 0, SIZE, SIZE);
  for (const layer of layers) lay(pen, layer);
};

/** Pulls the red thread across: `left` is behind it and `right` still ahead. */
function wipe(pen: Pen, left: Layer, right: Layer, across: number) {
  const x = Math.round(across * SIZE);
  pen.clearRect(0, 0, SIZE, SIZE);
  if (x > 0) pen.drawImage(left, 0, 0, x, SIZE, 0, 0, x, SIZE);
  if (x < SIZE) pen.drawImage(right, x, 0, SIZE - x, SIZE, x, 0, SIZE - x, SIZE);
  if (x <= 0 || x >= SIZE) return;
  pen.fillStyle = "#f5222d";
  pen.fillRect(x - 4, 0, 8, SIZE);
}

/** Uncovers a layer a dab at a time along a route. */
function dabs(layer: Layer, spots: Spot[], reach: number) {
  const [mask, marks] = sheet();
  const [shown, pen] = sheet();
  let done = 0;
  return (share: number) => {
    const goal = Math.round(share * spots.length);
    if (goal < done) {
      marks.clearRect(0, 0, SIZE, SIZE);
      done = 0;
    }
    for (; done < goal; done++) {
      marks.beginPath();
      marks.arc(spots[done].x, spots[done].y, reach, 0, 7);
      marks.fill();
    }
    // The last of the thin corners.
    if (share >= 1) marks.fillRect(0, 0, SIZE, SIZE);
    pen.globalCompositeOperation = "copy";
    pen.drawImage(mask, 0, 0);
    pen.globalCompositeOperation = "source-in";
    pen.drawImage(layer, 0, 0);
    return { shown, spot: spots[Math.min(goal, spots.length - 1)] };
  };
}

const sketchToRug: Script = ({ pictures: { sketch, carved } }, { say }) => {
  const rug = lying(carved);
  return (at, pen) => {
    // All the way to the rug, then back to the middle to show both.
    wipe(pen, rug, sketch, at < 0.55 ? smooth(part(at, 0.1, 0.55)) : 1 - smooth(part(at, 0.7, 1)) / 2);
    if (at < 0.1) say("The sketch");
    else if (at < 0.75) say("The rug");
    else say("The rug", "The sketch");
  };
};
export const SketchToRug = () => <Film script={sketchToRug} needs={["sketch", "carved"]} lasts={4500} captioned label="A pencil sketch of a patterned butterfly turning into a finished rug of the same butterfly" />;

const idea: Script = ({ pictures: { sketch } }) => (at, pen) => {
  fresh(pen);
  // Dropped onto the page like a sheet of paper.
  const down = 1 - (1 - part(at, 0, 1)) ** 3;
  pen.save();
  pen.globalAlpha = Math.min(1, down * 1.5);
  pen.translate(SIZE / 2, SIZE / 2);
  pen.rotate(-0.035 - (1 - down) * 0.16);
  const scale = 0.86 + (1 - down) * 0.16;
  pen.scale(scale, scale);
  pen.shadowColor = "rgb(11 11 11 / 0.35)";
  pen.shadowBlur = 22;
  pen.shadowOffsetY = 10;
  pen.fillStyle = "#fff";
  pen.fillRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
  pen.shadowColor = "transparent";
  pen.drawImage(sketch, -SIZE / 2, -SIZE / 2);
  pen.restore();
};

const redraw: Script =
  ({ pictures: { sketch }, mockup }) =>
  (at, pen) =>
    wipe(pen, flat(mockup), sketch, smooth(part(at, 0.1, 0.9)));

/** The colours arrive one at a time, each as its ball of yarn is picked. */
const yarn: Script = ({ mockup }) => {
  const colours = apart(mockup);
  const lines = marker(mockup);
  return (at, pen) => {
    fresh(pen);
    colours.forEach((colour, i) => lay(pen, colour, part(at, (i + 0.4) / (colours.length + 1), (i + 1.2) / (colours.length + 1))));
    lay(pen, lines);
  };
};
const BALLS = [["Black", "#17171b"], ["Royal blue", "#1c49c4"], ["Amber", "#f2a128"], ["Sky blue", "#69aeea"], ["Cream", "#f4ecdb"], ["Red", "#c8202f"]];

const outline: Script = ({ mockup, pictures: { cloth } }, { hand }) => {
  const light = flat(mockup);
  const trace = dabs(marker(mockup), lineSpots(mockup), 24);
  return (at, pen) => {
    const drawn = part(at, 0.12, 0.82);
    const { shown, spot } = trace(drawn);
    fresh(pen, cloth);
    pen.globalCompositeOperation = "multiply";
    lay(pen, light, 0.6 * part(at, 0, 0.08) * (1 - part(at, 0.88, 1)));
    pen.globalCompositeOperation = "source-over";
    lay(pen, shown);
    hand(drawn < 1 ? { x: spot.x, y: spot.y } : null);
  };
};

const tuft: Script = ({ mockup, pictures: { cloth, back } }, { hand }) => {
  const [base, on] = sheet();
  fresh(on, cloth, marker(mockup));
  const fill = dabs(back, fillSpots(mockup), 11);
  return (at, pen) => {
    const { shown, spot } = fill(part(at, 0, 0.96));
    fresh(pen, base, shown);
    hand(at < 0.96 ? { ...spot, yarn: mockup.yarns[spot.yarn] } : null);
  };
};

const spreadGlue: Script = ({ mockup, pictures: { cloth, back, glue, dry } }, { hand }) => {
  const [base, on] = sheet();
  fresh(on, cloth, back);
  const spread = dabs(glue, spreadSpots(mockup), 46);
  return (at, pen) => {
    const { shown, spot } = spread(part(at, 0, 0.6));
    fresh(pen, base, shown);
    lay(pen, dry, smooth(part(at, 0.68, 1)));
    hand(at < 0.6 ? { x: spot.x, y: spot.y } : null);
  };
};

const cut: Script = ({ mockup, pictures: { cloth, dry, shaggy } }, { hand }) => {
  const [base, on] = sheet();
  fresh(on, cloth, dry);
  const rug = lying(shaggy);
  const line = edge(mockup);
  return (at, pen) => {
    const end = Math.floor(part(at, 0.03, 0.72) * (line.length - 1));
    const free = smooth(part(at, 0.76, 1));
    fresh(pen, base);
    pen.lineJoin = pen.lineCap = "round";
    pen.lineWidth = 8;
    pen.strokeStyle = pen.fillStyle = "#0b0b0b";
    pen.beginPath();
    line.slice(0, end + 1).forEach(([x, y]) => pen.lineTo(x, y));
    if (free > 0) {
      pen.closePath();
      pen.fill();
    }
    if (end > 0) pen.stroke();
    if (free > 0) {
      // Lifted out and turned over, so its front shows.
      pen.save();
      pen.translate(SIZE / 2, SIZE / 2);
      pen.rotate(-0.08 * free);
      pen.scale(Math.max(0.02, free * 0.95), 0.95 + 0.1 * Math.sin(free * Math.PI));
      pen.drawImage(rug, -SIZE / 2, -SIZE / 2);
      pen.restore();
    }
    const [here, next] = [line[end], line[(end + 6) % line.length]];
    hand(end < line.length - 1 ? { x: here[0], y: here[1], turn: Math.atan2(next[1] - here[1], next[0] - here[0]) + Math.PI / 2 } : null);
  };
};

const cover: Script = ({ pictures: { dry, backing } }) => {
  const [glued, covered] = [lying(dry), lying(backing)];
  return (at, pen) => wipe(pen, covered, glued, smooth(part(at, 0.1, 0.9)));
};

/** Close up, where the difference shows best. */
const trim: Script = ({ pictures: { "close-shaggy": before, "close-shaved": level, "close-carved": finished } }, { say }) => {
  return (at, pen) => {
    if (at < 0.4) wipe(pen, level, before, smooth(part(at, 0.08, 0.38)));
    else if (at < 0.75) wipe(pen, finished, level, smooth(part(at, 0.44, 0.72)));
    // Back to the middle, to end on before and after.
    else wipe(pen, finished, before, 1 - smooth(part(at, 0.8, 1)) / 2);
    if (at < 0.08) say("Before");
    else if (at < 0.44) say("Shaving");
    else if (at < 0.8) say("Carving");
    else say("After", "Before");
  };
};

const roll: Script = ({ pictures: { carved } }) => {
  const rug = lying(carved);
  return (at, pen) => {
    const y = Math.round(smooth(part(at, 0.08, 0.95)) * SIZE);
    fresh(pen);
    if (y > 0) pen.drawImage(rug, 0, 0, SIZE, y, 0, 0, SIZE, y);
    // The roll gets thinner as the rug comes off it.
    const thick = 96 * (1 - y / SIZE);
    if (thick < 6) return;
    const shade = pen.createLinearGradient(0, y - thick / 2, 0, y + thick / 2);
    shade.addColorStop(0, "#6d727d");
    shade.addColorStop(0.5, "#2f3238");
    shade.addColorStop(1, "#17191c");
    pen.fillStyle = shade;
    pen.beginPath();
    pen.roundRect(30, Math.max(0, y - thick / 2), SIZE - 60, thick, thick / 2);
    pen.fill();
  };
};

type Place = { second: boolean };
export const IdeaFilm = ({ second }: Place) => <Film script={idea} needs={["sketch"]} lasts={900} second={second} label="A pencil sketch of a butterfly with patterned wings, coloured in blue, amber and red" />;
export const MockupFilm = ({ second }: Place) => <Film script={redraw} needs={["sketch"]} lasts={3000} second={second} label="The sketch redrawn as a mockup with bold shapes and six solid colours" />;

export const YarnFilm = ({ second }: Place) => (
  <Film script={yarn} needs={[]} lasts={4200} second={second} label={`The mockup filling up one yarn at a time: ${BALLS.map(([name]) => name.toLowerCase()).join(", ")}`}>
    <span className="absolute inset-x-0 top-full flex justify-center gap-[2%] pt-4">
      {BALLS.map(([name, hex], i) => (
        <svg key={name} viewBox="-23 -23 46 46" className="w-[12%] max-w-14" style={{ opacity: `calc(0.18 + clamp(0, (var(--at, 0) - ${(i + 0.2) / (BALLS.length + 1)}) * 20, 1) * 0.82)`, translate: `0 calc((1 - clamp(0, (var(--at, 0) - ${(i + 0.2) / (BALLS.length + 1)}) * 20, 1)) * 14px)` }}>
          <circle r="20" fill={hex} stroke="#0b0b0b" strokeWidth="2" />
          <path d="M-17 -9C-6 -16 8 -14 18 -5M-19 0C-8 -8 8 -6 19 4M-17 9C-8 1 6 3 14 13M-8 -18C-14 -4 -12 10 -3 19M2 -19C-3 -6 -2 8 7 18" fill="none" stroke="#0b0b0b" strokeOpacity=".4" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-15 -11C-5 -17 8 -15 17 -8M-18 3C-8 -5 8 -3 18 7" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      ))}
    </span>
  </Film>
);

export const OutlineFilm = ({ second }: Place) => (
  <Film script={outline} needs={["cloth"]} lasts={4800} second={second} framed tool={<MarkerPen />} label="The mockup projected onto the cloth and outlined with a marker pen." />
);
export const TuftingFilm = ({ second }: Place) => <Film script={tuft} needs={["cloth", "back"]} lasts={4800} second={second} framed tool={<TuftingGun />} label="A tufting gun filling the outline with yarn, one colour at a time" />;
export const GlueFilm = ({ second }: Place) => <Film script={spreadGlue} needs={["cloth", "back", "glue", "dry"]} lasts={4500} second={second} framed tool={<Spreader />} label="White glue spread over the back of the rug, then drying clear" />;
export const CuttingFilm = ({ second }: Place) => (
  <Film
    script={cut}
    needs={["cloth", "dry", "shaggy"]}
    lasts={4500}
    second={second}
    framed
    label="Scissors cutting around the rug, which comes out of the frame and is turned over to show its shaggy front"
    tool={
      <div className="w-12 -translate-x-1/2 -translate-y-[30%]">
        <Scissors />
      </div>
    }
  />
);
export const BackingFilm = ({ second }: Place) => <Film script={cover} needs={["dry", "backing"]} lasts={3000} second={second} label="Dark non-slip fabric covering the dried glue on the back of the rug" />;
export const TrimmingFilm = ({ second }: Place) => <Film script={trim} needs={["close-shaggy", "close-shaved", "close-carved"]} lasts={5000} second={second} captioned label="A close look at one wing: the shaggy pile shaved level, then carved between the colours. It ends with before and after side by side." />;
export const DoneFilm = ({ second }: Place) => <Film script={roll} needs={["carved"]} lasts={1800} second={second} label="The finished rug rolling out" />;
