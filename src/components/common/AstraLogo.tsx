export function AstraLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="18" cy="18" r="16" stroke="#42D9FF" strokeOpacity="0.35" strokeWidth="1.25" />
      <ellipse
        cx="18"
        cy="18"
        rx="14"
        ry="5.5"
        transform="rotate(-24 18 18)"
        stroke="#42D9FF"
        strokeWidth="1.5"
      />
      <circle cx="18" cy="18" r="4.5" fill="#42D9FF" />
      <circle cx="29.5" cy="12.5" r="2.2" fill="#9177FF" />
    </svg>
  );
}
