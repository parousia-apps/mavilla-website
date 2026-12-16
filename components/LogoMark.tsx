const left = [214, 221, 228, 235, 242, 249, 256, 263, 270];
const leftTop = [150, 128, 104, 86, 76, 72, 80, 96, 116];
const right = [284, 291, 298, 305, 312];
const rightTop = [176, 160, 150, 158, 172];

export const PLANE_ARC = "M178,172 C196,196 252,186 312,124";

export default function LogoMark({ title = "Hôtel Mavilla Tourisme" }: { title?: string }) {
  return (
    <svg viewBox="0 0 512 512" role="img" aria-label={title} data-logo>
      <circle cx="256" cy="256" r="244" fill="none" stroke="currentColor" strokeWidth="9" data-ring />
      <g data-towers>
        {left.map((x, i) => (
          <line key={`l${x}`} x1={x} x2={x} y1={leftTop[i]} y2="278" stroke="currentColor" strokeWidth="2.6" />
        ))}
        {right.map((x, i) => (
          <line key={`r${x}`} x1={x} x2={x} y1={rightTop[i]} y2="278" stroke="currentColor" strokeWidth="2.6" />
        ))}
      </g>
      <path d="M68,278 H206 M322,278 H416" stroke="currentColor" strokeWidth="2.6" fill="none" data-base />
      <path d={PLANE_ARC} stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" data-arc />
      <g data-plane transform="translate(312 124) rotate(-38)">
        <path
          fill="currentColor"
          d="M-22,2.5 L-7,2.5 L-15,17 L-9,17 L5,2.5 L17,2.5 C24,2.5 24,-2.5 17,-2.5 L5,-2.5 L-9,-17 L-15,-17 L-7,-2.5 L-22,-2.5 L-26,-9 L-30,-9 L-27,0 L-30,9 L-26,9 Z"
        />
      </g>
      <text x="256" y="342" textAnchor="middle" fill="currentColor" data-name style={{ fontFamily: "var(--f-body)", fontWeight: 600, fontSize: 56, letterSpacing: "0.01em" }}>
        HÔTEL MAVILLA
      </text>
      <text x="256" y="388" textAnchor="middle" fill="currentColor" data-sub style={{ fontFamily: "var(--f-body)", fontWeight: 500, fontSize: 24, letterSpacing: "0.42em" }}>
        TOURISME
      </text>
    </svg>
  );
}
