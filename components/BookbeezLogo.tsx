export default function BookbeezLogo({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Open book */}
      <path
        d="M8 44V18c0-2 1-3 3-3h14c3 0 6 1.5 7 4 1-2.5 4-4 7-4h14c2 0 3 1 3 3v26c0 2-1 3-3 3H39c-3 0-5.5 1.5-7 4-1.5-2.5-4-4-7-4H11c-2 0-3-1-3-3z"
        fill="#FCD34D"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Book spine */}
      <path d="M32 19v28" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
      {/* Book lines left */}
      <path d="M14 24h12M14 30h10M14 36h12" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" />
      {/* Book lines right */}
      <path d="M38 24h12M38 30h10M38 36h12" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" />
      {/* Bee body */}
      <ellipse cx="46" cy="12" rx="6" ry="5" fill="#FCD34D" stroke="#92400E" strokeWidth="1.5" />
      {/* Bee stripes */}
      <path d="M43 10h6M43 12.5h6M43 15h6" stroke="#92400E" strokeWidth="1.2" strokeLinecap="round" />
      {/* Bee wings */}
      <ellipse cx="42" cy="8" rx="4" ry="3" fill="#DBEAFE" fillOpacity="0.7" stroke="#93C5FD" strokeWidth="1" />
      <ellipse cx="49" cy="8" rx="4" ry="3" fill="#DBEAFE" fillOpacity="0.7" stroke="#93C5FD" strokeWidth="1" />
      {/* Bee face */}
      <circle cx="51" cy="11" r="0.8" fill="#92400E" />
      {/* Bee antennae */}
      <path d="M48 8l-1-3M50 8l1-3" stroke="#92400E" strokeWidth="1" strokeLinecap="round" />
      <circle cx="47" cy="4.5" r="1" fill="#92400E" />
      <circle cx="51" cy="4.5" r="1" fill="#92400E" />
    </svg>
  )
}
