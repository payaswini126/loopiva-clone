export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="15" cy="17" r="12" fill="#F7A8D8" stroke="#24123A" strokeWidth="2.2" />
      <path d="M6 13c5 2 12 2 18-2M5 19c6 3 14 3 21-2M10 7c-1 6 0 15 5 22M20 6c2 7 2 15-2 22" fill="none" stroke="#24123A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M24 4l5 -2" stroke="#24123A" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M22 9l7-7" stroke="#A99BF0" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
