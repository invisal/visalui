/*
 * The timeline of the flush banner. The worker brings a box every trip, and the
 * truck leaves when the 3 by 3 stash is full. Each box needs its own keyframes,
 * so they are worked out here rather than written by hand.
 */
export type Point = [x: number, y: number, z: number];

export const project = ([x, y, z]: Point) => [x - y, (x + y) / 2 - z] as const;

/** Both in paint order, back to front. Box n of the stash becomes box n of the cargo. */
export const stash: Point[] = [-15, 0, 15]
  .flatMap((x) => [-15, 0, 15].map((y): Point => [x, y, 4]))
  .sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
export const cargo: Point[] = [
  ...[-5.5, 9.5, 24.5].flatMap((y): Point[] => [[-7.5, y, 12], [7.5, y, 12]]),
  ...[-5.5, 9.5, 24.5].map((y): Point => [0, y, 26]),
];

const full = 516;
export const sizes = Array.from(
  { length: stash.length + 1 },
  (_, count) => `${Math.round((full * count) / stash.length)} KB`,
);

// In seconds.
const trip = 3;
const loop = trip * stash.length;
const putDown = (nth: number) => nth * trip + 1.2;
const hop = loop - 1.4;
const loaded = loop - 0.2;
const arrive = 3.2;
const unload = 3.5;
const leaveBucket = 15;
const back = 19.5;

const parked = [62, -31] as const;
const atBucket = [180, -90] as const;
const bucket = [276, -132] as const;
const hands = [-25, -31] as const;

type Frame = [seconds: number, css: string];
const keyframes = (name: string, frames: Frame[]) =>
  `@keyframes ${name}{${frames
    .map(([time, css]) => `${+((time / loop) * 100).toFixed(3)}%{${css}}`)
    .join("")}}`;
const move = (x: number, y: number) => `transform:translate(${x}px,${y}px);`;
const show = "opacity:1;";
const hide = "opacity:0;";

// The far side fills first, so the worker never reaches over a box.
const fillOrder = [...stash].sort((a, b) => b[0] - a[0] || a[1] - b[1]);

const stashFrames = stash.map((slot, i) => {
  const [x, y] = project(slot);
  const [cargoX, cargoY] = project(cargo[i]);
  const from = move(hands[0] - x, hands[1] - y);
  const toX = parked[0] + cargoX - x;
  const toY = parked[1] + cargoY - y;
  const land = putDown(fillOrder.indexOf(slot));
  const start = hop + i * 0.08;
  return keyframes(`flush-stash-${i}`, [
    [0, hide + from],
    [land - 0.01, hide + from],
    [land, show + from],
    [land + 0.2, show + move(0, 0)],
    [start, show + move(0, 0)],
    [start + 0.25, show + move(toX / 2, Math.min(0, toY) - 26)],
    [start + 0.5, show + move(toX, toY)],
    [loaded, show + move(toX, toY)],
    [loaded + 0.01, hide + move(toX, toY)],
    [loop, hide + move(toX, toY)],
  ]);
});

// Top boxes first: up over the rim, then down behind the front of the crate.
const unloadFrames = cargo.map((point, i) => {
  const [x, y] = project(point);
  const toX = bucket[0] - atBucket[0] - x;
  const toY = bucket[1] - atBucket[1] - y;
  const start = unload + (cargo.length - 1 - i) * 0.3;
  return keyframes(`flush-unload-${i}`, [
    [0, move(0, 0)],
    [start, move(0, 0)],
    [start + 0.3, move(toX * 0.6, toY - 62)],
    [start + 0.5, move(toX, toY - 52)],
    [start + 0.75, move(toX, toY)],
    [leaveBucket, move(toX, toY)],
    [leaveBucket + 0.01, move(0, 0)],
    [loop, move(0, 0)],
  ]);
});

// These step from one frame to the next. The last size is only reached once.
const sizeFrames = sizes.map((_, count) => {
  const from = count === 0 ? hop + 0.3 : putDown(count - 1) + 0.2;
  const to = count === stash.length ? hop + 0.3 : putDown(count) + 0.2;
  return keyframes(
    `flush-size-${count}`,
    count === 0
      ? [[0, show], [to, hide], [from, show]]
      : [[0, hide], [from, show], [to, hide]],
  );
});

export const timeline = [
  `.flush{--trip:${trip}s;--loop:${loop}s}`,
  ...stashFrames,
  ...unloadFrames,
  ...sizeFrames,
  keyframes("flush-drive", [
    [0, move(...parked)],
    [arrive, move(...atBucket)],
    [leaveBucket, move(...atBucket)],
    [back, move(...parked)],
    [loop, move(...parked)],
  ]),
  keyframes("flush-truck-out", [[0, show], [leaveBucket, hide], [back + 0.2, show]]),
  keyframes("flush-truck-back", [[0, hide], [leaveBucket, show], [back + 0.2, hide]]),
  keyframes("flush-cargo", [[0, show], [leaveBucket - 0.1, hide], [loaded, show]]),
].join("\n");
