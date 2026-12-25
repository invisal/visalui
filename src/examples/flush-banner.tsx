import type { ReactNode } from "react";
import "./flush-banner.css";
import {
  bucketAt,
  cargo,
  databaseAt,
  project,
  sizes,
  stash,
  timeline,
  type Point,
} from "./flush-timeline";

/*
 * Everything is placed in 3D and projected onto the isometric grid:
 * x runs down to the right, y down to the left, z up.
 */
const at = (...point: Point) => `translate(${project(point).join(" ")})`;
const outline = (points: Point[]) =>
  `M${points.map((point) => project(point).join(" ")).join("L")}z`;

function Face({ points, shade }: { points: Point[]; shade: string }) {
  return <path className={shade} d={outline(points)} />;
}

/** A block between two corners, showing its three visible sides. */
function Block({ from, to }: { from: Point; to: Point }) {
  const [x0, y0, z0] = from;
  const [x1, y1, z1] = to;
  return (
    <>
      <Face shade="top" points={[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]} />
      <Face shade="left" points={[[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]} />
      <Face shade="right" points={[[x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [x1, y0, z0]]} />
    </>
  );
}

function Box() {
  return (
    <g className="box">
      <Block from={[-7, -7, 0]} to={[7, 7, 14]} />
      <Face shade="tape" points={[[-7, -2, 14], [7, -2, 14], [7, 2, 14], [-7, 2, 14]]} />
    </g>
  );
}

function Wheel({ y }: { y: number }) {
  const points = Array.from({ length: 20 }, (_, i): Point => {
    const angle = (i / 20) * Math.PI * 2;
    return [15, y + 6 * Math.cos(angle), 6 + 6 * Math.sin(angle)];
  });
  return <Face shade="dark" points={points} />;
}

/** A flatbed. Heading out, the cab is at the far end. Coming back, it is nearest. */
function Truck({ returning = false }: { returning?: boolean }) {
  const cab = returning ? 13 : -32;
  const bed = returning ? -32 : -13;
  const parts: ReactNode[] = [
    <g key="cab">
      <Block from={[-15, cab, 6]} to={[15, cab + 19, 36]} />
      <Face
        shade="glass"
        points={[[15, cab + 4, 31], [15, cab + 15, 31], [15, cab + 15, 21], [15, cab + 4, 21]]}
      />
      {returning && (
        <Face shade="glass" points={[[-12, 32, 32], [12, 32, 32], [12, 32, 21], [-12, 32, 21]]} />
      )}
    </g>,
    <Block key="bed" from={[-15, bed, 6]} to={[15, bed + 45, 12]} />,
  ];
  return (
    <>
      {returning ? parts.reverse() : parts}
      <Wheel y={-20} />
      <Wheel y={21} />
    </>
  );
}

/** A stack of three drives, each with a light. */
function Database() {
  return (
    <>
      <Block from={[-22, -22, 0]} to={[22, 22, 45]} />
      {[15, 30].map((z) => (
        <path
          key={z}
          className="limb"
          d={`M${[[-22, 22, z], [22, 22, z], [22, -22, z]]
            .map((point) => project(point as Point).join(" "))
            .join("L")}`}
        />
      ))}
      {[6, 21, 36].map((z) => (
        <Face
          key={z}
          shade="light"
          points={[[-15, 22, z + 3], [-10, 22, z + 3], [-10, 22, z], [-15, 22, z]]}
        />
      ))}
    </>
  );
}

/** An open crate, in two halves so that boxes can drop in between them. */
function BucketBack() {
  return (
    <>
      <Face shade="top" points={[[-22, -22, 40], [22, -22, 40], [22, 22, 40], [-22, 22, 40]]} />
      <Face shade="inside" points={[[-18, -18, 40], [18, -18, 40], [18, 18, 40], [-18, 18, 40]]} />
      <path className="seam" d={`M${project([-18, -18, 40]).join(" ")}L${project([-18, -18, 16]).join(" ")}`} />
    </>
  );
}

function BucketFront() {
  return (
    <>
      <Face shade="left" points={[[-22, 22, 40], [22, 22, 40], [22, 22, 0], [-22, 22, 0]]} />
      <Face shade="right" points={[[22, -22, 40], [22, 22, 40], [22, 22, 0], [22, -22, 0]]} />
      <Face
        shade="top"
        points={[[-22, 22, 40], [22, 22, 40], [22, -22, 40], [18, -18, 40], [18, 18, 40], [-18, 18, 40]]}
      />
    </>
  );
}

function Worker() {
  return (
    <g className="worker-turn">
      <path className="limb leg leg-back" d="M0-14V0" />
      <path className="limb leg" d="M0-14V0" />
      <rect className="top" x="-5.5" y="-31" width="11" height="18" rx="4.5" />
      <circle className="top" cy="-38" r="6" />
      <path className="dark" d="M-6-39a6 6 0 0 1 12 0h3.5z" />
      <g className="carried" transform="translate(13 -12)">
        <Box />
      </g>
      <path className="limb" d="M0-25l9 6" />
    </g>
  );
}

/** Below the nearest corner of a block that reaches this far from its middle. */
const labelY = (reach: number) => project([reach, reach, 0])[1] + 20;

const left = project(databaseAt)[0] - 60;
const right = project(bucketAt)[0] + 64;
const top = project([-22, bucketAt[1] - 22, 40])[1] - 36;
const bottom =
  Math.max(project(databaseAt)[1] + labelY(22), labelY(25) + 20) + 14;

const gridLines = Array.from({ length: 151 }, (_, i) => (i - 75) * 24)
  .map((n) =>
    [[[n, -1800, 0], [n, 1800, 0]], [[-1800, n, 0], [1800, n, 0]]]
      .map((line) => `M${line.map((point) => project(point as Point).join(" ")).join("L")}`)
      .join(""),
  )
  .join("");

function Scene() {
  return (
    <svg
      viewBox={`${left} ${top} ${right - left} ${bottom - top}`}
      role="img"
      aria-label="A worker carries boxes from the databases to the write log. A truck takes the full log to object storage."
      className="flush mx-auto block h-full max-w-full overflow-visible"
    >
      <path className="grid-line" d={gridLines} />

      <g transform={at(...bucketAt)}>
        <BucketBack />
      </g>

      <g className="truck">
        <g className="truck-out">
          <Truck />
        </g>
        <g className="truck-back">
          <Truck returning />
        </g>
        <g className="cargo">
          {cargo.map((point, i) => (
            <g key={i} transform={at(...point)}>
              <g className="unload" style={{ animationName: `flush-unload-${i}` }}>
                <Box />
              </g>
            </g>
          ))}
        </g>
      </g>

      <g transform={at(...bucketAt)}>
        <BucketFront />
        <text y={labelY(22)}>Storage</text>
      </g>

      <Block from={[-25, -25, 0]} to={[25, 25, 4]} />
      {stash.map((point, i) => (
        <g key={i} transform={at(...point)}>
          <g className="stashed" style={{ animationName: `flush-stash-${i}` }}>
            <Box />
          </g>
        </g>
      ))}
      <text y={labelY(25)}>Write Log</text>
      <g>
        {sizes.map((size, i) => (
          <text key={size} y={labelY(25) + 20} className="size" style={{ animationName: `flush-size-${i}` }}>
            {size}
          </text>
        ))}
      </g>

      <g className="worker">
        <Worker />
      </g>

      <g transform={at(...databaseAt)}>
        <Database />
        <text y={labelY(22)}>Databases</text>
      </g>
    </svg>
  );
}

export function FlushBanner() {
  return (
    <div className="h-80 overflow-hidden border-b border-line">
      <style href="flush-timeline" precedence="default">
        {timeline}
      </style>
      <Scene />
    </div>
  );
}
