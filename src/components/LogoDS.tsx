export function LogoDS({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        className={compact ? "w-11 h-8 shrink-0" : "w-16 h-11 shrink-0"}
        viewBox="0 0 220 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Logo D&S Tubetes"
      >
        <rect x="6" y="14" width="102" height="102" rx="44" fill="#2448C8" />
        <rect x="24" y="30" width="66" height="70" rx="28" fill="#1D3BA8" />
        <rect x="112" y="14" width="102" height="102" rx="44" fill="#58AEFA" />
        <rect x="130" y="30" width="66" height="70" rx="28" fill="#469CEB" />
        <path
          d="M108 32C116 42 120 53 120 65C120 77 116 88 108 98"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <text
          x="56"
          y="81"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="var(--font-jakarta), Arial, sans-serif"
          fontWeight="800"
          fontSize="46"
        >
          D
        </text>
        <text
          x="164"
          y="81"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="var(--font-jakarta), Arial, sans-serif"
          fontWeight="800"
          fontSize="46"
        >
          S
        </text>
        <circle cx="110" cy="68" r="17" fill="#2448C8" />
        <text
          x="110"
          y="77"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="var(--font-jakarta), Arial, sans-serif"
          fontWeight="800"
          fontSize="26"
        >
          &amp;
        </text>
      </svg>

      <div className="leading-tight">
        <span
          className={`font-extrabold tracking-tight block ${
            compact ? "text-xl text-white" : "text-xl sm:text-2xl text-brand-navy"
          }`}
        >
          D&amp;S <span className={compact ? "text-brand-sky" : "text-brand-royal"}>TUBETES</span>
        </span>
        {!compact && (
          <span className="block text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            Tubetes e Arruelas de Papel
          </span>
        )}
      </div>
    </div>
  );
}