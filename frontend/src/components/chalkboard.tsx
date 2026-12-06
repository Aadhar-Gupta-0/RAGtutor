"use client";

import { memo } from "react";
import type { BoardOp, Color } from "@/lib/athenix";
import { plotPath } from "@/lib/expr";

export const BOARD_W = 1600;
export const BOARD_H = 900;

export const CHALK: Record<Color, string> = {
  chalk: "#F3F0E6",
  amber: "#F2B544",
  blue: "#8EC5F2",
  green: "#9BDDA6",
  pink: "#F2A0B6",
  violet: "#C6A8F5",
};

const SIZE = { s: 30, m: 40, l: 54, xl: 70 } as const;

export type Drawn = BoardOp & { step: number; order: number };

/** Apply ops of steps 0..upTo in order; returns what is on the board, in drawing order. */
export function boardAt(steps: Array<{ ops: BoardOp[] }>, upTo: number): Drawn[] {
  const items = new Map<string, Drawn>();
  steps.slice(0, upTo + 1).forEach((step, stepIndex) => {
    let order = 0;
    for (const op of step.ops) {
      if (op.op === "clear") items.clear();
      else if (op.op === "erase") items.delete(op.target);
      else items.set(op.id, { ...op, step: stepIndex, order: order++ });
    }
  });
  return [...items.values()];
}

/** Approximate box of a text item, matching the backend's text_box (x, top, width, height). */
export function textBox(item: Extract<BoardOp, { op: "write" }>): number[] {
  const size = SIZE[item.size];
  return [item.x, item.y - size * 0.85, item.text.length * size * 0.45, size * 1.05];
}

/** One-line description of an item, sent to the model when the student interrupts. */
export function describe(item: BoardOp): string {
  switch (item.op) {
    case "write": return `text "${item.text}" at (${item.x},${item.y}) size ${item.size}`;
    case "line": return `${item.arrow ? "arrow" : "line"} (${item.x1},${item.y1})→(${item.x2},${item.y2})`;
    case "rect": return `box at (${item.x},${item.y}) ${item.w}×${item.h}`;
    case "ellipse": return `circle/ellipse centre (${item.cx},${item.cy}) r=${item.rx}`;
    case "plot": return `graph of y = ${item.expr} at (${item.x},${item.y})`;
    default: return item.op;
  }
}

function Item({ item, animate, delay }: { item: Drawn; animate: boolean; delay: number }) {
  const color = "color" in item ? CHALK[item.color] : CHALK.chalk;
  const cls = animate ? "ax-draw" : undefined;
  const style = animate ? ({ animationDelay: `${delay}ms` } as React.CSSProperties) : undefined;
  switch (item.op) {
    case "write":
      return (
        <text
          x={item.x}
          y={item.y}
          fill={color}
          fontSize={SIZE[item.size]}
          className={animate ? "ax-write" : undefined}
          style={style}
        >
          {item.text}
        </text>
      );
    case "line":
      return (
        <line
          x1={item.x1} y1={item.y1} x2={item.x2} y2={item.y2}
          stroke={color} strokeWidth={4} strokeLinecap="round"
          strokeDasharray={item.dash ? "14 12" : undefined}
          markerEnd={item.arrow ? `url(#ax-arrow-${item.color})` : undefined}
          pathLength={item.dash ? undefined : 1}
          className={item.dash ? undefined : cls}
          style={style}
        />
      );
    case "rect":
      return <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={6} fill="none" stroke={color} strokeWidth={4} pathLength={1} className={cls} style={style} />;
    case "ellipse":
      return <ellipse cx={item.cx} cy={item.cy} rx={item.rx} ry={item.ry} fill="none" stroke={color} strokeWidth={4} pathLength={1} className={cls} style={style} />;
    case "plot": {
      const d = plotPath(item.expr, item);
      const axisX = item.ymin <= 0 && item.ymax >= 0 ? item.y + item.h - ((0 - item.ymin) / (item.ymax - item.ymin)) * item.h : item.y + item.h;
      const axisY = item.xmin <= 0 && item.xmax >= 0 ? item.x + ((0 - item.xmin) / (item.xmax - item.xmin)) * item.w : item.x;
      return (
        <g>
          <line x1={item.x} y1={axisX} x2={item.x + item.w} y2={axisX} stroke={CHALK.chalk} strokeOpacity={0.55} strokeWidth={2.5} markerEnd="url(#ax-arrow-chalk)" />
          <line x1={axisY} y1={item.y + item.h} x2={axisY} y2={item.y} stroke={CHALK.chalk} strokeOpacity={0.55} strokeWidth={2.5} markerEnd="url(#ax-arrow-chalk)" />
          <text x={item.x + item.w - 10} y={axisX + 34} fill={CHALK.chalk} fillOpacity={0.7} fontSize={26}>x</text>
          <text x={axisY + 10} y={item.y + 22} fill={CHALK.chalk} fillOpacity={0.7} fontSize={26}>y</text>
          {d ? <path d={d} fill="none" stroke={color} strokeWidth={4.5} strokeLinejoin="round" pathLength={1} className={cls} style={style} /> : null}
          <text x={item.x + 8} y={item.y + item.h + 40} fill={color} fontSize={28}>y = {item.expr}</text>
        </g>
      );
    }
    default:
      return null;
  }
}

export const Chalkboard = memo(function Chalkboard({ items, current }: { items: Drawn[]; current: number }) {
  return (
    <svg className="ax-chalkboard" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} role="img" aria-label="Chalkboard">
      <defs>
        {(Object.keys(CHALK) as Color[]).map((c) => (
          <marker key={c} id={`ax-arrow-${c}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={CHALK[c]} />
          </marker>
        ))}
        <filter id="ax-chalk-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" />
        </filter>
      </defs>
      <g filter="url(#ax-chalk-rough)">
        {items.map((item) => (
          <Item key={item.id} item={item} animate={item.step === current} delay={item.order * 650} />
        ))}
      </g>
    </svg>
  );
});
