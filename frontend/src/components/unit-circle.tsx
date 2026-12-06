"use client";

import { useEffect, useRef } from "react";

// The hero instrument: a unit circle whose point drives a sine wave.
// It turns on its own; move the pointer over the circle to set the angle, or along
// the wave to scrub it. Everything is drawn by writing attributes in one
// requestAnimationFrame loop, so React never re-renders while it moves.

const VIEW_W = 1200;
const VIEW_H = 380;
const CX = 190;
const CY = 190;
const R = 128;
const WAVE_X = 400;
const TAU = Math.PI * 2;
const CRUISE = 0.55; // radians per second when left alone

const CHALK = { line: "#edeadb", sin: "#9bdda6", cos: "#8ec5f2", theta: "#f2b544", pink: "#f2a0b6" };

export function UnitCircle() {
  const svg = useRef<SVGSVGElement>(null);
  const out = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = svg.current;
    const readout = out.current;
    if (!root || !readout) return;
    const el = <T extends Element>(name: string) => root.querySelector<T>(`[data-el="${name}"]`)!;
    const point = el<SVGCircleElement>("point");
    const radius = el<SVGLineElement>("radius");
    const cosLeg = el<SVGLineElement>("cos");
    const sinLeg = el<SVGLineElement>("sin");
    const arc = el<SVGPathElement>("arc");
    const link = el<SVGLineElement>("link");
    const marker = el<SVGCircleElement>("marker");
    const wave = el<SVGPathElement>("wave");
    const trace = el<SVGPathElement>("trace");
    const axis = el<SVGLineElement>("axis");
    const cosLabel = el<SVGTextElement>("cos-label");
    const sinLabel = el<SVGTextElement>("sin-label");
    const [thetaOut, sinOut, cosOut] = ["theta", "sin", "cos"].map((k) => readout.querySelector<HTMLElement>(`[data-out="${k}"]`)!);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let theta = Math.PI / 3;
    let velocity = reduce ? 0 : CRUISE;
    let target: number | null = null;
    let wrapTarget = true; // circle targets take the shortest way round; wave targets do not
    let scale = 61; // px per radian on the wave
    let span = TAU * 2; // how many radians of wave are on screen
    let frame = 0;
    let last = performance.now();
    let visible = true;

    // The svg uses "slice", so on narrow screens the right side is cropped. Fit the
    // wave to what is actually visible: two periods when wide, one when narrow.
    const layout = () => {
      const box = root.getBoundingClientRect();
      if (!box.width) return;
      const zoom = Math.max(box.width / VIEW_W, box.height / VIEW_H);
      const shown = box.width / zoom;
      const periods = shown > 900 ? 2 : 1;
      span = TAU * periods;
      scale = Math.max(20, (shown - WAVE_X - 26) / span);
      let d = "";
      for (let i = 0; i <= 120; i++) {
        const t = (span * i) / 120;
        d += `${i ? "L" : "M"}${(WAVE_X + t * scale).toFixed(1)} ${(CY - Math.sin(t) * R).toFixed(1)}`;
      }
      wave.setAttribute("d", d);
      trace.setAttribute("d", d);
      axis.setAttribute("x2", String(WAVE_X + span * scale + 14));
    };

    const draw = () => {
      const x = CX + Math.cos(theta) * R;
      const y = CY - Math.sin(theta) * R;
      const t = ((theta % span) + span) % span;
      const mx = WAVE_X + t * scale;
      point.setAttribute("cx", x.toFixed(1));
      point.setAttribute("cy", y.toFixed(1));
      radius.setAttribute("x2", x.toFixed(1));
      radius.setAttribute("y2", y.toFixed(1));
      cosLeg.setAttribute("x2", x.toFixed(1));
      sinLeg.setAttribute("x1", x.toFixed(1));
      sinLeg.setAttribute("x2", x.toFixed(1));
      sinLeg.setAttribute("y2", y.toFixed(1));
      link.setAttribute("x1", x.toFixed(1));
      link.setAttribute("y1", y.toFixed(1));
      link.setAttribute("x2", mx.toFixed(1));
      link.setAttribute("y2", y.toFixed(1));
      marker.setAttribute("cx", mx.toFixed(1));
      marker.setAttribute("cy", y.toFixed(1));
      trace.style.strokeDashoffset = String(1 - t / span);
      const a = ((theta % TAU) + TAU) % TAU;
      const ax = CX + Math.cos(a) * 34;
      const ay = CY - Math.sin(a) * 34;
      arc.setAttribute("d", `M${CX + 34} ${CY}A34 34 0 ${a > Math.PI ? 1 : 0} 0 ${ax.toFixed(1)} ${ay.toFixed(1)}`);
      cosLabel.setAttribute("x", ((CX + x) / 2).toFixed(1));
      cosLabel.setAttribute("y", String(CY + (Math.sin(theta) >= 0 ? 30 : -14)));
      sinLabel.setAttribute("x", (x + (Math.cos(theta) >= 0 ? 12 : -12)).toFixed(1));
      sinLabel.setAttribute("y", ((CY + y) / 2 + 8).toFixed(1));
      sinLabel.setAttribute("text-anchor", Math.cos(theta) >= 0 ? "start" : "end");
      const sign = (n: number) => (n < 0 ? "−" : "") + Math.abs(n).toFixed(2);
      const next = [`${a.toFixed(2)} rad · ${Math.round((a * 180) / Math.PI)}°`, sign(Math.sin(theta)), sign(Math.cos(theta))];
      if (thetaOut.textContent !== next[0]) thetaOut.textContent = next[0];
      if (sinOut.textContent !== next[1]) sinOut.textContent = next[1];
      if (cosOut.textContent !== next[2]) cosOut.textContent = next[2];
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (target !== null) {
        // Critically damped spring toward the pointer: follows without overshoot and
        // keeps its velocity when the target moves.
        let gap = target - theta;
        if (wrapTarget) gap = Math.atan2(Math.sin(gap), Math.cos(gap));
        const stiffness = 130;
        velocity += (stiffness * gap - 2 * Math.sqrt(stiffness) * velocity) * dt;
      } else {
        // Ease back to cruising speed from whatever speed the pointer left it at.
        velocity += ((reduce ? 0 : CRUISE) - velocity) * Math.min(1, dt * 3);
      }
      theta += velocity * dt;
      draw();
      frame = visible && !document.hidden ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      const zoom = Math.max(box.width / VIEW_W, box.height / VIEW_H);
      const x = (event.clientX - box.left) / zoom;
      const y = (event.clientY - box.top - (box.height - VIEW_H * zoom) / 2) / zoom;
      if (x < WAVE_X - 40) {
        wrapTarget = true;
        target = Math.atan2(CY - y, x - CX);
      } else {
        wrapTarget = false;
        const base = Math.floor(theta / span) * span;
        target = base + Math.min(Math.max((x - WAVE_X) / scale, 0), span - 0.001);
      }
      start();
    };
    const onLeave = () => { target = null; };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    const resized = new ResizeObserver(() => { layout(); draw(); });
    const onVisibility = () => { if (!document.hidden) start(); };

    layout();
    draw();
    start();
    seen.observe(root);
    resized.observe(root);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="ax-scope">
      <svg
        ref={svg}
        className="ax-scope-svg"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMinYMid slice"
        role="img"
        aria-label="A point moving around the unit circle. Its height traces the sine wave; its horizontal position is the cosine."
      >
        <defs>
          <filter id="ax-scope-rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" />
          </filter>
        </defs>
        <g className="ax-scope-static" filter="url(#ax-scope-rough)" fill="none" stroke={CHALK.line} strokeLinecap="round">
          <line x1={CX - R - 26} y1={CY} x2={CX + R + 26} y2={CY} strokeOpacity="0.45" strokeWidth="2" pathLength={1} style={{ "--d": 0 } as React.CSSProperties} />
          <line x1={CX} y1={CY + R + 26} x2={CX} y2={CY - R - 26} strokeOpacity="0.45" strokeWidth="2" pathLength={1} style={{ "--d": 1 } as React.CSSProperties} />
          <circle cx={CX} cy={CY} r={R} strokeWidth="3.5" pathLength={1} style={{ "--d": 2 } as React.CSSProperties} />
          <line data-el="axis" x1={WAVE_X - 14} y1={CY} x2={VIEW_W - 20} y2={CY} strokeOpacity="0.45" strokeWidth="2" pathLength={1} style={{ "--d": 3 } as React.CSSProperties} />
          <path data-el="wave" strokeOpacity="0.3" strokeWidth="3" pathLength={1} style={{ "--d": 4 } as React.CSSProperties} />
        </g>
        <g className="ax-scope-live" fill="none" strokeLinecap="round">
          <path data-el="trace" stroke={CHALK.sin} strokeWidth="4" pathLength={1} strokeDasharray="1" />
          <path data-el="arc" stroke={CHALK.theta} strokeWidth="3" />
          <line data-el="link" stroke={CHALK.line} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="5 9" />
          <line data-el="cos" x1={CX} y1={CY} y2={CY} stroke={CHALK.cos} strokeWidth="4.5" />
          <line data-el="sin" y1={CY} stroke={CHALK.sin} strokeWidth="4.5" />
          <line data-el="radius" x1={CX} y1={CY} stroke={CHALK.line} strokeWidth="3" />
          <circle data-el="marker" r="7" fill={CHALK.sin} />
          <circle data-el="point" r="9" fill={CHALK.theta} />
          <text data-el="cos-label" fill={CHALK.cos} fontSize="27" textAnchor="middle">cos θ</text>
          <text data-el="sin-label" fill={CHALK.sin} fontSize="27">sin θ</text>
          <text x={CX + 44} y={CY - 12} fill={CHALK.theta} fontSize="27">θ</text>
        </g>
      </svg>
      <div className="ax-readout" ref={out}>
        <span className="is-theta">θ = <b data-out="theta">1.05 rad · 60°</b></span>
        <span className="is-sin">sin θ = <b data-out="sin">0.87</b></span>
        <span className="is-cos">cos θ = <b data-out="cos">0.50</b></span>
        <small>Move across the board to turn the angle.</small>
      </div>
    </div>
  );
}
