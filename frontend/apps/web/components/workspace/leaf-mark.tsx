export function LeafMark({ stroke = "currentColor" }: { stroke?: string }) {
  return (
    <svg className="ws-leaf" viewBox="-3 0 27 36" aria-hidden="true">
      <path
        d="M9 33.5V13"
        stroke={stroke}
        strokeWidth="4.6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M9 14C8.5 6 14.5 1 23 1.2 23.2 9.5 17.5 15 9 14Z"
        fill="#2e7d5b"
      />
      <path
        d="M9.6 13.4L20.5 3.4"
        stroke="#f2f4f0"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M9 21.5C11 17.8 15.5 17.2 19.8 18.2 18.8 22 14 23.6 9 21.5Z"
        fill="#2e7d5b"
      />
      <path
        d="M9 21.5C7 17.8 2.5 17.2-1.8 18.2-.8 22 4 23.6 9 21.5Z"
        fill="#2e7d5b"
      />
    </svg>
  );
}
