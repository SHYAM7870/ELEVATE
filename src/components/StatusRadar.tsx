import React from 'react';
import { StatKey } from '../types';

interface StatusRadarProps {
  stats: Record<StatKey, number>;
}

const AXES: Array<{ key: StatKey; label: string }> = [
  { key: 'STR', label: 'STR' },
  { key: 'INT', label: 'INT' },
  { key: 'SEN', label: 'SEN' },
  { key: 'VIT', label: 'VIT' },
  { key: 'AGI', label: 'AGI' },
];

export const StatusRadar: React.FC<StatusRadarProps> = ({ stats }) => {
  const cx = 130;
  const cy = 126;
  const maxR = 84;
  const cap = 100;

  function pointAt(index: number, ratio: number): [number, number] {
    const angle = (-Math.PI / 2) + (index * 2 * Math.PI) / AXES.length;
    return [
      cx + Math.cos(angle) * maxR * ratio,
      cy + Math.sin(angle) * maxR * ratio,
    ];
  }

  const ringLevels = [0.25, 0.5, 0.75, 1];
  const dataPoints = AXES.map((a, idx) => {
    const val = Math.min(cap, Math.max(8, stats[a.key]));
    return pointAt(idx, val / cap);
  });
  const polygonStr = dataPoints.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  return (
    <div className="radar-wrap">
      <svg viewBox="0 0 260 250" className="radar-svg" aria-label="Player Attribute Radar">
        <defs>
          <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.42" />
            <stop offset="100%" stopColor="var(--violet)" stopOpacity="0.42" />
          </linearGradient>
        </defs>

        {/* Concentric pentagon rings */}
        {ringLevels.map((lvl) => {
          const pts = AXES.map((_, idx) => pointAt(idx, lvl))
            .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
            .join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis spokes */}
        {AXES.map((a, idx) => {
          const [x, y] = pointAt(idx, 1);
          const [lx, ly] = pointAt(idx, 1.2);
          return (
            <g key={a.key}>
              <line
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="var(--cyan)"
                fontSize="11"
                fontWeight="800"
              >
                {a.label} ({stats[a.key]})
              </text>
            </g>
          );
        })}

        {/* Player Stat Area */}
        <polygon
          points={polygonStr}
          fill="url(#radarFill)"
          stroke="var(--cyan)"
          strokeWidth="2.2"
          strokeLinejoin="round"
          className="radar-poly"
        />

        {/* Glow vertices */}
        {dataPoints.map(([x, y], idx) => (
          <circle
            key={idx}
            cx={x}
            cy={y}
            r="4"
            fill="var(--text)"
            stroke="var(--cyan)"
            strokeWidth="2"
          />
        ))}
      </svg>
    </div>
  );
};
