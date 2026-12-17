"use client";

import * as React from "react";
import type { ArchitectureEdge, ArchitectureNode } from "@/lib/blueprint/types";

interface ArchitectureSvgProps {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}

export function ArchitectureSvg({ nodes, edges }: ArchitectureSvgProps) {
  const [hoverId, setHoverId] = React.useState<string | null>(null);
  const [isPaused, setIsPaused] = React.useState(false);

  React.useEffect(() => {
    const onVis = () => setIsPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const cols = 4;
  const colW = 225;
  const boxW = 175;
  const boxH = 62;
  const positioned = React.useMemo(() => {
    const order = { ui: 0, frontend: 1, backend: 2, external: 2, database: 3 };
    const sorted = [...nodes].sort((a, b) => (order[a.kind] ?? 2) - (order[b.kind] ?? 2));
    const rowsByCol = new Map<number, number>();
    return sorted.map((node) => {
      const col = Math.min(cols - 1, order[node.kind] ?? 1);
      const row = rowsByCol.get(col) ?? 0;
      rowsByCol.set(col, row + 1);
      return {
        node,
        x: 24 + col * colW,
        y: 24 + row * 94,
      };
    });
  }, [nodes]);

  const posMap = new Map(positioned.map((p) => [p.node.id, p]));
  const maxY = Math.max(190, ...positioned.map((p) => p.y + boxH + 28));
  const svgW = Math.max(760, cols * colW + 20);

  const isConnected = (id: string) =>
    !hoverId ||
    id === hoverId ||
    edges.some((e) => (e.from === hoverId && e.to === id) || (e.to === hoverId && e.from === id));

  return (
    <div className="overflow-x-auto rounded-xl border border-border-main bg-bg-secondary/60 p-3">
      <svg viewBox={`0 0 ${svgW} ${maxY}`} className="min-w-[680px] w-full" role="img" aria-label="System architecture diagram">
        <defs>
          <marker id="bp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--primary)" />
          </marker>
        </defs>

        {edges.map((edge, idx) => {
          const from = posMap.get(edge.from);
          const to = posMap.get(edge.to);
          if (!from || !to) return null;
          const x1 = from.x + boxW / 2;
          const y1 = from.y + boxH / 2;
          const x2 = to.x + boxW / 2;
          const y2 = to.y + boxH / 2;
          const active = !hoverId || edge.from === hoverId || edge.to === hoverId;
          return (
            <g key={`${edge.from}-${edge.to}-${idx}`} opacity={active ? 1 : 0.25}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={edge.optional ? "var(--muted)" : "var(--primary)"}
                strokeWidth={edge.optional ? 1.5 : 2}
                strokeDasharray="6 4"
                markerEnd="url(#bp-arrow)"
                style={{
                  animationPlayState: isPaused || edge.optional ? "paused" : "running",
                }}
              />
              <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 6} textAnchor="middle" fill="var(--secondary-text)" fontSize="10">
                {edge.label}
              </text>
            </g>
          );
        })}

        {positioned.map(({ node, x, y }) => {
          const highlighted = isConnected(node.id);
          return (
            <g
              key={node.id}
              tabIndex={0}
              onMouseEnter={() => setHoverId(node.id)}
              onMouseLeave={() => setHoverId(null)}
              onFocus={() => setHoverId(node.id)}
              onBlur={() => setHoverId(null)}
              opacity={highlighted ? 1 : 0.3}
              className="cursor-pointer outline-none"
            >
              <rect
                x={x}
                y={y}
                width={boxW}
                height={boxH}
                rx={10}
                fill="var(--surface)"
                stroke={node.optional ? "var(--border)" : "var(--primary)"}
                strokeWidth={hoverId === node.id ? 2.2 : 1.4}
                strokeDasharray={node.optional ? "5 3" : undefined}
              />
              <text x={x + boxW / 2} y={y + 26} textAnchor="middle" fill="var(--foreground)" fontSize="12" fontWeight="700">
                {node.label}
              </text>
              <text x={x + boxW / 2} y={y + 44} textAnchor="middle" fill="var(--secondary-text)" fontSize="10">
                {node.sublabel.slice(0, 26)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
