import { buildings, places } from "../../data/town";
import { input, useGame } from "../../stores/game";
export function TownMap({ full = false }: { full?: boolean }) {
  const scene = useGame((s) => s.g.scene);
  const p =
    scene === "town"
      ? { x: input.pos[0], z: input.pos[1] }
      : places.find((p) => p.id === scene)!;
  return (
    <svg viewBox="-25 -20 50 40" role="img" aria-label="Map of Cloverfield">
      <rect x="-25" y="-20" width="50" height="40" fill="#b4c891" />
      <path d="M-25 0H25M0 -20V20" stroke="#ede3ce" strokeWidth="6" />
      <path d="M-25 0H25M0 -20V20" stroke="#9fa7a0" strokeWidth="3.7" />
      <ellipse cx="18" cy="7" rx="3.5" ry="2.5" fill="#76b5c1" />
      {buildings.map((b, i) => (
        <g key={b.id}>
          <rect
            x={b.x - 2.9}
            y={b.z - 2}
            width="5.8"
            height="4"
            rx=".6"
            fill={
              [
                "#bd7158",
                "#718a99",
                "#ce8662",
                "#689989",
                "#9b8fa9",
                "#ba967e",
              ][i]
            }
          />
          {full && (
            <text
              x={b.x}
              y={b.z + 3.6}
              textAnchor="middle"
              fontSize="1.32"
              fontWeight="700"
              fill="#253e35"
            >
              {b.name}
            </text>
          )}
        </g>
      ))}
      {[-22, -18, -15, -19, -17].map((x, i) => (
        <circle key={i} cx={x} cy={4 + i * 1.9} r="1.35" fill="#719253" />
      ))}
      {full && (
        <>
          <text x="-22" y="14" fontSize="1.3">
            Grove
          </text>
          <text x="14.5" y="11.5" fontSize="1.3">
            Pond
          </text>
          <text x="-8" y="16.5" fontSize="1.3">
            Park
          </text>
          <text x="2" y="16.5" fontSize="1.3">
            Square
          </text>
        </>
      )}
      <circle
        cx={p.x}
        cy={p.z}
        r={full ? 1 : 1.6}
        fill="#d78a36"
        stroke="#fffdf0"
        strokeWidth=".7"
      />
    </svg>
  );
}
