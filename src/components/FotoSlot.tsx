"use client";

import { useState } from "react";
import { Camera } from "lucide-react";

/** Mostra a foto de /public; se o arquivo ainda não existir, mostra um espaço reservado. */
export function FotoSlot({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-slate-200 ${className}`}>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          ref={(el) => {
            if (el && el.complete && el.naturalWidth === 0) setFailed(true);
          }}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-slate-100 text-slate-400">
          <Camera className="h-7 w-7" />
          <span className="px-3 text-center text-[11px] font-semibold">Foto em breve</span>
          {process.env.NODE_ENV === "development" && (
            <span className="px-3 text-center font-mono text-[9px] text-slate-400">public{src}</span>
          )}
        </div>
      )}
    </div>
  );
}
