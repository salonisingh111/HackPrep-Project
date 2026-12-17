"use client";

import * as React from "react";
import type { DatabaseRelationship, DatabaseTable } from "@/lib/blueprint/types";

interface DatabaseErSvgProps {
  tables: DatabaseTable[];
  relationships: DatabaseRelationship[];
}

export function DatabaseErSvg({ tables, relationships }: DatabaseErSvgProps) {
  const [hoverTable, setHoverTable] = React.useState<string | null>(null);

  const colW = 240;
  const boxW = 205;
  const cols = Math.min(3, Math.max(1, tables.length));

  const positioned = React.useMemo(() => {
    const rowY = [20, 20, 20];
    return tables.map((table, idx) => {
      const col = idx % cols;
      const boxH = 34 + Math.min(table.fields.length, 8) * 18 + 10;
      const x = 18 + col * colW;
      const y = rowY[col];
      rowY[col] = y + boxH + 36;
      return { table, x, y, boxH };
    });
  }, [tables, cols]);

  const posMap = new Map(positioned.map((p) => [p.table.name.toLowerCase(), p]));
  const maxY = Math.max(220, ...positioned.map((p) => p.y + p.boxH + 24));
  const svgW = Math.max(680, cols * colW + 24);

  const isRelHighlighted = (r: DatabaseRelationship) =>
    !hoverTable ||
    r.from_table.toLowerCase() === hoverTable.toLowerCase() ||
    r.to_table.toLowerCase() === hoverTable.toLowerCase();

  const isTableConnected = (name: string) => {
    if (!hoverTable) return true;
    if (name.toLowerCase() === hoverTable.toLowerCase()) return true;
    return relationships.some(
      (r) =>
        (r.from_table.toLowerCase() === hoverTable.toLowerCase() && r.to_table.toLowerCase() === name.toLowerCase()) ||
        (r.to_table.toLowerCase() === hoverTable.toLowerCase() && r.from_table.toLowerCase() === name.toLowerCase())
    );
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-border-main bg-bg-secondary/60 p-3">
      <svg viewBox={`0 0 ${svgW} ${maxY}`} className="min-w-[660px] w-full" role="img" aria-label="Database entity relationship diagram">
        {relationships.map((rel, idx) => {
          const from = posMap.get(rel.from_table.toLowerCase());
          const to = posMap.get(rel.to_table.toLowerCase());
          if (!from || !to) return null;
          const x1 = from.x + boxW / 2;
          const y1 = from.y + 18;
          const x2 = to.x + boxW / 2;
          const y2 = to.y + 18;
          const active = isRelHighlighted(rel);
          return (
            <g key={`${rel.from_table}-${rel.to_table}-${idx}`} opacity={active ? 1 : 0.25}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--primary)" strokeWidth={1.6} />
              <rect x={(x1 + x2) / 2 - 16} y={(y1 + y2) / 2 - 10} width={32} height={16} rx={4} fill="var(--surface)" stroke="var(--border)" />
              <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 2} textAnchor="middle" fill="var(--foreground)" fontSize="9" fontWeight="600">
                {rel.type}
              </text>
            </g>
          );
        })}

        {positioned.map(({ table, x, y, boxH }) => {
          const active = isTableConnected(table.name);
          const visibleFields = table.fields.slice(0, 8);
          return (
            <g
              key={table.name}
              tabIndex={0}
              onMouseEnter={() => setHoverTable(table.name)}
              onMouseLeave={() => setHoverTable(null)}
              onFocus={() => setHoverTable(table.name)}
              onBlur={() => setHoverTable(null)}
              opacity={active ? 1 : 0.3}
              className="cursor-pointer outline-none"
            >
              <rect x={x} y={y} width={boxW} height={boxH} rx={9} fill="var(--surface)" stroke={hoverTable === table.name ? "var(--primary)" : "var(--border)"} strokeWidth={hoverTable === table.name ? 2 : 1.2} />
              <rect x={x} y={y} width={boxW} height={26} rx={9} fill="var(--accent-soft)" />
              <text x={x + 10} y={y + 17} fill="var(--primary)" fontSize="11" fontWeight="700">
                {table.name.slice(0, 22)}
              </text>
              {visibleFields.map((fld, fIdx) => (
                <g key={`${fld.name}-${fIdx}`}>
                  <text x={x + 10} y={y + 42 + fIdx * 18} fill="var(--foreground)" fontSize="10">
                    {fld.name.slice(0, 20)}
                  </text>
                  {fld.key && (
                    <text x={x + boxW - 10} y={y + 42 + fIdx * 18} textAnchor="end" fill={fld.key === "PK" ? "var(--primary)" : "var(--secondary-text)"} fontSize="9" fontWeight="700">
                      {fld.key}
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
