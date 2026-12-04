import { WhatsAppIcon } from "@/components/Icons";
import { EMPRESA_DADOS } from "@/data/dsTubetes";

const MSG = "Olá, equipe D&S Tubetes! Gostaria de mais informações.";

/** Botão flutuante de WhatsApp (conversa direta, sem orçamento). */
export function WhatsAppFloat() {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 pb-[env(safe-area-inset-bottom)]">
      {/* Balão que aparece depois de alguns segundos */}
      <span className="wa-bubble hidden sm:block rounded-2xl rounded-br-sm bg-white px-4 py-2.5 text-sm font-bold text-[#0B132B] shadow-xl border border-slate-200 whitespace-nowrap">
        Fale com a gente! 👋
      </span>

      <a
        href={`${EMPRESA_DADOS.waLink}?text=${encodeURIComponent(MSG)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar com a D&S Tubetes no WhatsApp"
        className="wa-pop relative flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl shadow-[#25D366]/40 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/50"
      >
        <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-60 animate-ping" aria-hidden="true" />
        <WhatsAppIcon className="wa-wiggle relative h-8 w-8" />
        <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-extrabold ring-2 ring-white">1</span>
      </a>
    </div>
  );
}