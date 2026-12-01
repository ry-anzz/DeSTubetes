"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Award, Box, Check, CircleCheck, CircleDashed, Disc3, Eye, FileSignature, FileText,
  Handshake, Headset, Layers, Mail, MapPin, Menu, Minimize2, Pause, Play, Recycle,
  RefreshCw, Ruler, Send, Stamp, Tags, Target, Truck, TriangleAlert, Users, Wine, X,
  ReceiptText, ScrollText,
} from "lucide-react";
import { LogoDS } from "@/components/LogoDS";
import { InstagramIcon, WhatsAppIcon } from "@/components/Icons";
import { Simulador3DViewport } from "@/components/Simulador3DViewport";
import { EMPRESA_DADOS, FINISH_LABELS, FinishType, PieceType, REAL_AXES_MM } from "@/data/dsTubetes";

const VALOR_ICONS = [Handshake, Users, Headset, Ruler, Recycle];

type Preset = [PieceType, number, number, number, FinishType];

const CARDS: {
  icon: typeof Tags; sky?: boolean; badge: string; title: string; text: string;
  btn: string; preset: Preset;
}[] = [
  { icon: Tags, badge: 'Padrões 1" • 1,5" • 3"', title: "Tubetes para Etiquetas Adesivas",
    text: "Corte limpo sem rebarbas e estabilidade dimensional para impressoras térmicas, rebobinadeiras e aplicadores automáticos de etiquetas.",
    btn: 'Simular Tubete 1" em 3D →', preset: ["tubete", 25.4, 2.5, 100, "branco"] },
  { icon: Wine, badge: "Alta Precisão • BOPP / Papel", title: "Tubetes para Rótulos Industriais",
    text: "Alta resistência à compressão para bobinas de rótulos autoadesivos e mangas termoencolhíveis das indústrias alimentícia, cosmética e farmacêutica.",
    btn: 'Simular Tubete 3" em 3D →', preset: ["tubete", 76.3, 4.5, 150, "kraft"] },
  { icon: ScrollText, badge: "Cortes Estreitos e Padrão", title: "Fitas Adesivas, Crepe e Fitas em Geral",
    text: "Núcleos rígidos com excelente aderência para fitas de empacotamento, fita crepe, dupla-face e fitas técnicas industriais.",
    btn: "Simular Tubete p/ Fitas →", preset: ["tubete", 76.3, 3.5, 48, "kraft"] },
  { icon: Award, sky: true, badge: 'Padrões 1" • 1,5" • 2" • 3"', title: "Tubetes Rotulados com sua Marca",
    text: "Valorize o produto final do seu cliente com tubetes rotulados personalizados com a logomarca da sua empresa e acabamento impecável.",
    btn: "Ver Rotulado no 3D →", preset: ["tubete", 76.3, 4, 120, "rotulado"] },
  { icon: Disc3, sky: true, badge: "Proteção Lateral & Flanges", title: "Arruelas de Papelão",
    text: "Discos e arruelas fabricados sob medida para proteção lateral de bobinas, montagem de carretéis e separação de cargas.",
    btn: "Simular Arruela em 3D →", preset: ["arruela", 50.8, 15, 5, "kraft"] },
];

const inputCls =
  "w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-royal";
const labelCls = "block text-xs font-bold text-slate-700 uppercase mb-1.5";

export default function HomePage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [pieceType, setPieceType] = useState<PieceType>("tubete");
  const [di, setDi] = useState(76.3);
  const [thickness, setThickness] = useState(4);
  const [length, setLength] = useState(100);
  const [finish, setFinish] = useState<FinishType>("kraft");
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState("");
  const [customSpecs, setCustomSpecs] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const de = di + thickness * 2;
  const shortCut = pieceType === "tubete" && length < 20;
  const typeLabel = pieceType === "tubete" ? "Tubete de Papelão" : "Arruela de Papel";

  const weightLabel = useMemo(() => {
    const rIn = di / 2 / 10, rOut = de / 2 / 10, l = length / 10;
    const g = Math.PI * (rOut ** 2 - rIn ** 2) * l * 0.78;
    return g >= 1000 ? `${(g / 1000).toFixed(2)} kg` : `${Math.max(1, Math.round(g))} g`;
  }, [di, de, length]);

  const generatedSpecs = useMemo(() => {
    const note = shortCut
      ? "\n• Observação: Corte inferior a 20 mm (sujeito a condição/preço específico sob consulta)."
      : "";
    return (
      [
        "SOLICITAÇÃO DE ORÇAMENTO - D&S TUBETES",
        `• Produto: ${typeLabel}`,
        `• Diâmetro Interno (Eixo): ${di} mm (~${(di / 25.4).toFixed(2)}")`,
        `• Espessura de Parede: ${thickness.toFixed(1)} mm`,
        `• Diâmetro Externo Estimado: ${de.toFixed(1)} mm`,
        `• Comprimento / Corte: ${length} mm`,
        `• Acabamento / Papel: ${FINISH_LABELS[finish]}`,
        `• Peso Unitário Estimado: ${weightLabel}/un`,
      ].join("\n") + note
    );
  }, [typeLabel, di, thickness, de, length, finish, weightLabel, shortCut]);

  const specs = customSpecs ?? generatedSpecs;

  function changeType(next: PieceType) {
    setPieceType(next);
    setCustomSpecs(null);
    if (next === "tubete" && length < 15) setLength(100);
    if (next === "arruela") {
      if (length > 20) setLength(5);
      if (thickness < 12) setThickness(15);
    }
  }

  function applyPreset([t, d, th, l, f]: Preset) {
    setPieceType(t); setDi(d); setThickness(th); setLength(l); setFinish(f);
    setCustomSpecs(null);
    if (t === "arruela") { if (l > 20) setLength(5); if (th < 12) setThickness(15); }
    document.getElementById("simulador")?.scrollIntoView({ behavior: "smooth" });
  }

  function goToForm() {
    setCustomSpecs(null);
    document.getElementById("contato")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("leadName")?.focus(), 600);
  }

  function whatsappQuote() {
    let msg = "Olá, equipe D&S Tubetes! Gostaria de solicitar uma cotação:\n\n";
    if (name || company) msg += `*Contato:* ${name || "Não informado"}${company ? ` - ${company}` : ""}\n`;
    if (quantity) msg += `*Quantidade / Entrega:* ${quantity}\n`;
    msg += `\n${specs}`;
    window.open(`${EMPRESA_DADOS.waLink}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  }

  function emailSubmit(e: FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Cotação B2B - ${company || name} | D&S Tubetes`);
    const body = encodeURIComponent(
      `Nome: ${name}\nEmpresa: ${company}\nE-mail: ${email}\nTelefone/WhatsApp: ${phone}\nQuantidade / Entrega (FOB): ${quantity || "A definir"}\n\n${specs}`
    );
    setSubmitted(true);
    window.location.href = `mailto:${EMPRESA_DADOS.email}?subject=${subject}&body=${body}`;
  }

  const activeBtn = "border-2 border-brand-sky bg-brand-royal/30 text-white";
  const idleBtn = "border border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500";
  const navMobile = "mobile-link block px-3 py-2.5 rounded-lg font-semibold text-slate-700 hover:bg-blue-50 hover:text-brand-royal";

  return (
    <>
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <a href="#inicio" className="focus:outline-none hover:scale-[1.02] transition-transform"><LogoDS /></a>

            <nav className="hidden lg:flex items-center space-x-7 font-semibold text-sm text-slate-600">
              <a href="#inicio" className="hover:text-brand-royal transition-colors">Início</a>
              <a href="#simulador" className="text-brand-royal font-bold hover:text-brand-royalDark transition-colors flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                <Box className="w-4 h-4 text-brand-sky" /> Simulador 3D
              </a>
              <a href="#produtos" className="hover:text-brand-royal transition-colors">Produtos</a>
              <a href="#sobre" className="hover:text-brand-royal transition-colors">Sobre Nós</a>
              <a href="#contato" className="hover:text-brand-royal transition-colors">Contato</a>
            </nav>

            <div className="hidden md:flex items-center space-x-3">
              <a
                href={`${EMPRESA_DADOS.waLink}?text=${encodeURIComponent("Olá, gostaria de solicitar um orçamento de tubetes/arruelas.")}`}
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-brand-royal hover:bg-brand-royalDark transition-all shadow-md shadow-brand-royal/20"
              >
                <WhatsAppIcon className="w-5 h-5 mr-2 text-brand-sky" />
                {EMPRESA_DADOS.foneWhatsapp}
              </a>
            </div>

            <div className="lg:hidden">
              <button type="button" onClick={() => setMobileOpen((v) => !v)} className="p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 focus:outline-none" aria-label="Abrir Menu">
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-xl">
            <a href="#inicio" onClick={() => setMobileOpen(false)} className={navMobile}>Início</a>
            <a href="#simulador" onClick={() => setMobileOpen(false)} className="mobile-link flex items-center px-3 py-2.5 rounded-lg font-bold text-brand-royal bg-blue-50">
              <Box className="w-4 h-4 mr-1.5 text-brand-sky" /> Simulador 3D 360°
            </a>
            <a href="#produtos" onClick={() => setMobileOpen(false)} className={navMobile}>Produtos &amp; Aplicações</a>
            <a href="#sobre" onClick={() => setMobileOpen(false)} className={navMobile}>Sobre Nós</a>
            <a href="#contato" onClick={() => setMobileOpen(false)} className={navMobile}>Contato</a>
            <a href={EMPRESA_DADOS.waLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-full text-center px-4 py-3 rounded-xl font-bold text-white bg-brand-royal hover:bg-brand-royalDark mt-3">
              <WhatsAppIcon className="w-5 h-5 mr-1.5" /> WhatsApp {EMPRESA_DADOS.foneWhatsapp}
            </a>
          </div>
        )}
      </header>

      {/* HERO */}
      <section id="inicio" className="relative overflow-hidden bg-white bg-tech-grid pt-14 pb-20 lg:py-24 border-b border-slate-200">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-sky/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-brand-royal/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-brand-royal text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-brand-sky animate-ping" />
                <span>Indústria em São Paulo • Despacho FOB para todo o Brasil</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-brand-navy leading-[1.12]">
                Tubetes e Arruelas de Papel de{" "}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-brand-royal to-brand-sky">Alta Resistência</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Fabricação e venda no atacado com acabamento impecável, corte limpo e encaixe preciso. Desde 2019 no Jardim Brasília (SP), fornecendo soluções sob medida para etiquetas adesivas, rótulos, fitas adesivas, fita crepe e indústrias em todo o país.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <a href="#simulador" className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-4 rounded-xl font-bold text-white bg-brand-royal hover:bg-brand-royalDark transition-all shadow-lg shadow-brand-royal/25">
                  <Box className="w-5 h-5 mr-2.5 text-brand-sky" /> Abrir Simulador 3D 360°
                </a>
                <a href="#contato" className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-4 rounded-xl font-bold text-brand-navy bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-all">
                  <ReceiptText className="w-5 h-5 mr-2 text-brand-royal" /> Solicitar Orçamento
                </a>
              </div>

              <div className="pt-8 grid grid-cols-3 gap-4 border-t border-slate-200 max-w-lg mx-auto lg:mx-0">
                {[["93 Eixos", "16mm a 130mm Reais"], ["100%", "Materiais Recicláveis"], ["Brasil", "Envio Ágil Modalidade FOB"]].map(([a, b]) => (
                  <div key={a}>
                    <p className="text-2xl sm:text-3xl font-extrabold text-brand-royal font-mono">{a}</p>
                    <p className="text-xs text-slate-500 font-semibold mt-1">{b}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="absolute -inset-1.5 rounded-3xl bg-linear-to-tr from-brand-royal to-brand-sky opacity-20 blur-xl" />
                <div className="relative rounded-3xl bg-brand-navy text-white p-6 sm:p-7 shadow-2xl border border-slate-800 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-brand-sky block">Especificações de Fábrica</span>
                      <h2 className="text-base font-bold text-white">Linhas de Fornecimento Atacado</h2>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-brand-royal/30 border border-brand-sky/40 text-brand-sky font-mono text-xs font-bold">Desde 2019</span>
                  </div>

                  <div className="space-y-3">
                    {[
                      { i: CircleDashed, royal: true, t: "Papéis e Acabamentos", d: "Kraft, Semi-Kraft e Reciclado, com opções de interno ou externo branco." },
                      { i: Stamp, royal: false, t: "Tubetes Rotulados Personalizados", d: 'Impressão com a logomarca da sua empresa nos padrões 1", 1,5", 2", 3" e medidas especiais.' },
                      { i: Truck, royal: true, t: "Logística Nacional FOB", d: "Despacho ágil via transportadoras para indústrias de todo o Brasil com segurança e pontualidade." },
                    ].map(({ i: Icon, royal, t, d }) => (
                      <div key={t} className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-brand-sky shrink-0 mt-0.5 border ${royal ? "bg-brand-royal/25 border-brand-royal/50" : "bg-brand-sky/20 border-brand-sky/40"}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white">{t}</h3>
                          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{d}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center"><MapPin className="w-3.5 h-3.5 text-brand-sky mr-1.5" />Jardim Brasília, São Paulo - SP</span>
                    <a href="#simulador" className="text-brand-sky font-bold hover:underline">Simular Medida →</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIMULADOR */}
      <section id="simulador" className="py-20 bg-brand-navy text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-royal/30 border border-brand-sky/40 text-brand-sky text-xs font-bold uppercase tracking-wider mb-3">
                <Box className="w-3.5 h-3.5" /> Engenharia Interativa 360°
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Simulador 3D de Tubetes e Arruelas</h2>
              <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
                Selecione um dos <strong className="text-brand-sky">93 eixos reais de fabricação</strong>, ajuste a espessura, comprimento e acabamento do papel. O modelo 3D regenera a geometria em tempo real.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-slate-400 font-semibold self-center mr-1">Padrões Rápidos:</span>
              {[[25.4, '1" (25.4mm)'], [38, '1,5" (38mm)'], [50.8, '2" (50.8mm)'], [76.3, '3" (76.3mm)']].map(([v, l]) => (
                <button key={v} type="button" onClick={() => setDi(v as number)} className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-brand-royal text-xs font-mono font-bold text-white border border-slate-700 transition-colors">
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Viewport */}
            <div className="lg:col-span-7 flex flex-col rounded-3xl overflow-hidden border border-slate-700/80 bg-cad-viewport shadow-2xl relative min-h-[440px] sm:min-h-[540px]">
              <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700 px-3.5 py-2 rounded-xl pointer-events-auto">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-brand-sky block">Peça Configurada</span>
                  <span className="text-xs sm:text-sm font-bold text-white">
                    {typeLabel} • {finish === "rotulado" ? "Rotulado com Logomarca" : FINISH_LABELS[finish]}
                  </span>
                </div>
                <div className="flex items-center gap-2 pointer-events-auto">
                  <button type="button" onClick={() => setAutoRotate((v) => !v)} className="px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-brand-royal backdrop-blur-md border border-slate-700 text-xs font-semibold text-brand-sky hover:text-white flex items-center gap-1.5 transition-all">
                    {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{autoRotate ? "Auto-Girar" : "Girar 360°"}</span>
                  </button>
                  <button type="button" onClick={() => setResetSignal((n) => n + 1)} className="px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-brand-royal backdrop-blur-md border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-1.5 transition-all">
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Resetar Câmera</span>
                  </button>
                </div>
              </div>

              <Simulador3DViewport pieceType={pieceType} di={di} thickness={thickness} length={length} finish={finish} autoRotate={autoRotate} resetSignal={resetSignal} />

              <div className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none bg-slate-900/80 backdrop-blur px-3.5 py-1 rounded-full border border-slate-700 text-[11px] text-slate-300 whitespace-nowrap flex items-center">
                <RefreshCw className="w-3 h-3 mr-1.5 text-brand-sky" /> Arraste para girar 360° • Scroll / Pinça para Zoom
              </div>

              <div className="bg-slate-900/95 border-t border-slate-800 px-4 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 z-10 relative">
                {[
                  ["Ø Interno (Eixo)", `${di} mm`, "text-white"],
                  ["Ø Externo Calc.", `${de.toFixed(1)} mm`, "text-brand-sky"],
                  ["Comprimento", `${length} mm`, "text-white"],
                  ["Peso Est. Unitário", weightLabel, "text-brand-sky"],
                ].map(([l, v, c]) => (
                  <div key={l} className="bg-slate-950/90 px-3 py-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">{l}</span>
                    <span className={`text-sm font-mono font-bold ${c}`}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Painel */}
            <div className="lg:col-span-5 bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-800 flex flex-col justify-between space-y-5 shadow-xl">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">1. Tipo de Produto</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => changeType("tubete")} className={`p-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${pieceType === "tubete" ? activeBtn : idleBtn}`}>
                      <CircleDashed className="w-4 h-4 text-brand-sky" /> Tubete de Papelão
                    </button>
                    <button type="button" onClick={() => changeType("arruela")} className={`p-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${pieceType === "arruela" ? activeBtn : idleBtn}`}>
                      <Disc3 className="w-4 h-4" /> Arruela de Papel
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="selectAxis" className="text-xs font-bold text-slate-200">2. Diâmetro Interno / Eixo Real (mm)</label>
                      <span className="text-[11px] font-mono text-brand-sky bg-brand-royal/30 px-2 py-0.5 rounded border border-brand-sky/30">~{(di / 25.4).toFixed(2)}&quot;</span>
                    </div>
                    <select id="selectAxis" value={di} onChange={(e) => setDi(parseFloat(e.target.value))} className="w-full bg-slate-900 border border-slate-700 text-white font-mono text-sm font-bold rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-sky">
                      {REAL_AXES_MM.map((v) => {
                        const tag = v === 25.4 ? ' (Padrão 1")' : v === 38 ? ' (Padrão 1,5")' : v === 50.8 ? ' (Padrão 2")' : v === 76.3 ? ' (Padrão 3")' : "";
                        return <option key={v} value={v}>{`${v} mm${tag}`}</option>;
                      })}
                    </select>
                    <p className="text-[11px] text-slate-400 mt-1">Lista oficial de 93 ferramental/eixos disponíveis na fábrica.</p>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label htmlFor="rangeThickness" className="text-xs font-bold text-slate-200">3. Espessura de Parede (mm)</label>
                      <span className="font-mono text-xs font-bold text-brand-sky bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700">{thickness.toFixed(1)} mm</span>
                    </div>
                    <input id="rangeThickness" type="range" min={1} max={15} step={0.5} value={thickness} onChange={(e) => { setThickness(parseFloat(e.target.value)); setCustomSpecs(null); }} className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer" />
                    <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1"><span>1.0 mm</span><span>8.0 mm</span><span>15.0 mm</span></div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="numLength" className="text-xs font-bold text-slate-200">
                        {pieceType === "tubete" ? "4. Comprimento / Corte (mm)" : "4. Espessura / Altura da Arruela (mm)"}
                      </label>
                      <div className="flex items-center gap-1">
                        <input id="numLength" type="number" min={5} max={1500} step={1} value={length}
                          onChange={(e) => { const v = parseFloat(e.target.value); if (isNaN(v)) return; setLength(Math.max(5, Math.min(1500, v))); setCustomSpecs(null); }}
                          className="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-right font-mono text-xs font-bold text-brand-sky focus:outline-none focus:border-brand-sky" />
                        <span className="text-xs font-mono text-slate-400">mm</span>
                      </div>
                    </div>
                    <input type="range" min={5} max={1500} step={1} value={length} onChange={(e) => { setLength(parseFloat(e.target.value)); setCustomSpecs(null); }} className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer" />
                  </div>

                  {shortCut && (
                    <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs flex items-start gap-2.5">
                      <TriangleAlert className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                      <div>
                        <strong className="block text-amber-300">Atenção: Corte Especial (&lt; 20 mm)</strong>
                        Tubetes com cortes menores que 20 mm possuem condições e preços específicos sob consulta comercial.
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="selectFinish" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">5. Acabamento / Papel</label>
                  <select id="selectFinish" value={finish} onChange={(e) => { setFinish(e.target.value as FinishType); setCustomSpecs(null); }} className="w-full bg-slate-950 border border-slate-700 text-white text-xs sm:text-sm font-semibold rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-sky">
                    {(Object.keys(FINISH_LABELS) as FinishType[]).map((k) => (
                      <option key={k} value={k}>{FINISH_LABELS[k]}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button type="button" onClick={goToForm} className="w-full py-3.5 px-4 bg-brand-royal hover:bg-brand-royalDark text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-brand-royal/30 transition-all flex items-center justify-center gap-2">
                  <FileSignature className="w-4 h-4 text-brand-sky" /> Enviar Especificação para Orçamento
                </button>
                <button type="button" onClick={whatsappQuote} className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center gap-2">
                  <WhatsAppIcon className="w-4 h-4" /> Cotar no WhatsApp {EMPRESA_DADOS.foneWhatsapp}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUTOS */}
      <section id="produtos" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold text-brand-royal uppercase tracking-widest bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">Linhas Industriais</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy">Catálogo de Soluções e Aplicações</h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Fornecemos no atacado nos padrões principais <strong className="text-brand-royal">1&quot;, 1,5&quot;, 2&quot;, 3&quot;</strong> e sob medida em 93 eixos para linhas automáticas e manuais.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-12">
            {CARDS.map(({ icon: Icon, sky, badge, title, text, btn, preset }) => (
              <div key={title} className="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-brand-royal hover:shadow-xl transition-all group">
                <div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-colors ${sky ? "bg-brand-sky text-brand-navy group-hover:bg-brand-royal group-hover:text-white" : "bg-brand-royal text-white group-hover:bg-brand-sky group-hover:text-brand-navy"}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-mono font-bold text-brand-royal bg-blue-100/80 px-2.5 py-0.5 rounded">{badge}</span>
                  <h3 className="text-lg font-extrabold text-brand-navy mt-2.5">{title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">{text}</p>
                </div>
                <button type="button" onClick={() => applyPreset(preset)} className="mt-6 w-full py-2.5 px-4 rounded-xl bg-white hover:bg-brand-royal text-brand-royal hover:text-white border border-slate-300 text-xs font-bold transition-colors">
                  {btn}
                </button>
              </div>
            ))}

            <div className="bg-brand-navy text-white rounded-2xl border border-slate-800 p-6 flex flex-col justify-between shadow-lg">
              <div>
                <div className="w-12 h-12 rounded-xl bg-brand-royal text-brand-sky flex items-center justify-center mb-5"><Layers className="w-6 h-6" /></div>
                <span className="text-[11px] font-mono font-bold text-brand-sky bg-brand-royal/30 px-2.5 py-0.5 rounded">100% Recicláveis</span>
                <h3 className="text-lg font-extrabold text-white mt-2.5">Composição &amp; Acabamentos</h3>
                <ul className="text-xs sm:text-sm text-slate-300 mt-3 space-y-2">
                  {["Papel Kraft Natural de alta resistência", "Papel Semi-Kraft e Papel Reciclado", "Interno ou Externo Branco", "93 medidas de eixos (16mm a 130mm)"].map((t) => (
                    <li key={t} className="flex items-center gap-2"><Check className="w-4 h-4 text-brand-sky" /> {t}</li>
                  ))}
                </ul>
              </div>
              <a href="#contato" className="mt-6 block text-center w-full py-2.5 px-4 rounded-xl bg-brand-sky hover:bg-white text-brand-navy text-xs font-extrabold transition-colors">Consultar Especificação →</a>
            </div>
          </div>
        </div>
      </section>

      {/* SOBRE */}
      <section id="sobre" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs font-bold text-brand-royal uppercase tracking-widest bg-blue-100/70 px-3.5 py-1 rounded-full">Sobre a D&amp;S Tubetes</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy leading-tight">Qualidade, precisão e parceria industrial para impulsionar sua produção</h2>
              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                {EMPRESA_DADOS.sobre.map((p) => <p key={p}>{p}</p>)}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {[
                { i: Target, c: "bg-brand-royal", ib: "bg-blue-50", t: "Nossa Missão", d: EMPRESA_DADOS.missao },
                { i: Eye, c: "bg-brand-sky", ib: "bg-sky-50", t: "Nossa Visão", d: EMPRESA_DADOS.visao },
              ].map(({ i: Icon, c, ib, t, d }) => (
                <div key={t} className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${c}`} />
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-xl ${ib} text-brand-royal flex items-center justify-center`}><Icon className="w-5 h-5" /></div>
                    <h3 className="text-lg font-extrabold text-brand-navy">{t}</h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-brand-navy">Nossos Valores</h3>
              <p className="text-sm text-slate-500 mt-1">Os pilares que guiam cada pedido produzido na D&amp;S Tubetes</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {EMPRESA_DADOS.valores.map((v, idx) => {
                const Icon = VALOR_ICONS[idx];
                const last = idx === 4;
                const tone = last ? "bg-emerald-100 text-emerald-700" : idx % 2 === 0 ? "bg-brand-royal/10 text-brand-royal" : "bg-brand-sky/20 text-brand-royal";
                return (
                  <div key={v.titulo} className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm transition-colors ${last ? "hover:border-emerald-500 sm:col-span-2 lg:col-span-1" : "hover:border-brand-royal"}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3.5 ${tone}`}><Icon className="w-5 h-5" /></div>
                    <h4 className="font-bold text-brand-navy text-sm">{v.titulo}</h4>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{v.texto}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CONTATO */}
      <section id="contato" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-xs font-bold text-brand-royal uppercase tracking-widest bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">Atendimento Comercial</span>
                <h2 className="text-3xl font-extrabold text-brand-navy mt-3">Fale com a D&amp;S Tubetes</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">Entre em contato direto com nossa fábrica em São Paulo para cotações no atacado, desenvolvimento de medidas ou envio FOB para sua região.</p>
              </div>

              <div className="space-y-4">
                <a href={EMPRESA_DADOS.waLink} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-brand-royal transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0"><WhatsAppIcon className="w-6 h-6" /></div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">Telefone Fixo e WhatsApp</span>
                    <span className="text-base font-extrabold text-brand-navy group-hover:text-brand-royal">{EMPRESA_DADOS.foneWhatsapp}</span>
                    <span className="block text-xs text-emerald-600 font-semibold mt-0.5">Clique para iniciar conversa</span>
                  </div>
                </a>
                <a href={`mailto:${EMPRESA_DADOS.email}`} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-brand-royal transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-blue-100 text-brand-royal flex items-center justify-center shrink-0"><Mail className="w-5 h-5" /></div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">E-mail Comercial</span>
                    <span className="text-base font-extrabold text-brand-navy group-hover:text-brand-royal">{EMPRESA_DADOS.email}</span>
                  </div>
                </a>
                <a href={EMPRESA_DADOS.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-brand-royal transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-sky-100 text-brand-royal flex items-center justify-center shrink-0"><InstagramIcon className="w-6 h-6" /></div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">Instagram Oficial</span>
                    <span className="text-base font-extrabold text-brand-navy group-hover:text-brand-royal">{EMPRESA_DADOS.instagram}</span>
                  </div>
                </a>
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="w-11 h-11 rounded-xl bg-brand-navy text-brand-sky flex items-center justify-center shrink-0"><MapPin className="w-5 h-5" /></div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">Localização da Fábrica</span>
                    <span className="text-sm font-bold text-brand-navy leading-snug block mt-0.5">{EMPRESA_DADOS.endereco}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-9 shadow-xl">
              <h3 className="text-xl font-extrabold text-brand-navy mb-1">Solicitar Cotação B2B</h3>
              <p className="text-xs text-slate-500 mb-6">As medidas configuradas no Simulador 3D são sincronizadas automaticamente no campo técnico abaixo.</p>

              <form onSubmit={emailSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label htmlFor="leadName" className={labelCls}>Seu Nome *</label><input id="leadName" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: João Silva" className={inputCls} /></div>
                  <div><label htmlFor="leadCompany" className={labelCls}>Empresa / Indústria *</label><input id="leadCompany" required value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Nome da sua empresa" className={inputCls} /></div>
                  <div><label htmlFor="leadEmail" className={labelCls}>E-mail Corporativo *</label><input id="leadEmail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="compras@empresa.com.br" className={inputCls} /></div>
                  <div><label htmlFor="leadPhone" className={labelCls}>Telefone / WhatsApp *</label><input id="leadPhone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 99999-9999" className={inputCls} /></div>
                </div>
                <div>
                  <label htmlFor="leadQuantity" className={labelCls}>Quantidade Estimada &amp; Cidade de Entrega (FOB)</label>
                  <input id="leadQuantity" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Ex: 2.000 unidades - Entrega em Campinas/SP" className={inputCls} />
                </div>
                <div>
                  <label htmlFor="formSpecsText" className={labelCls}>Especificação Técnica (Sincronizada com Simulador 3D)</label>
                  <textarea id="formSpecsText" rows={5} value={specs} onChange={(e) => setCustomSpecs(e.target.value)} className="w-full bg-white border border-slate-300 rounded-xl p-4 text-slate-800 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-royal" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <button type="submit" className="w-full py-4 px-5 bg-brand-royal hover:bg-brand-royalDark text-white font-bold rounded-xl shadow-lg shadow-brand-royal/20 transition-all flex items-center justify-center gap-2 text-sm">
                    <Send className="w-4 h-4 text-brand-sky" /> Enviar Cotação por E-mail
                  </button>
                  <button type="button" onClick={whatsappQuote} className="w-full py-4 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 text-sm">
                    <WhatsAppIcon className="w-5 h-5" /> Enviar via WhatsApp
                  </button>
                </div>
              </form>

              {submitted && (
                <div className="mt-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center space-y-2">
                  <CircleCheck className="w-9 h-9 text-emerald-600 mx-auto" />
                  <h4 className="font-extrabold text-base">Solicitação Preparada com Sucesso!</h4>
                  <p className="text-xs text-emerald-800">Seus dados e medidas técnicas foram registrados. Caso deseje atendimento imediato, clique no botão do WhatsApp acima para falar direto com <strong>{EMPRESA_DADOS.foneWhatsapp}</strong>.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-brand-navy text-slate-400 pt-16 pb-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
            <div className="md:col-span-5 space-y-4">
              <LogoDS compact />
              <p className="text-xs text-slate-400 leading-relaxed max-w-md">D &amp; S Indústria de Tubetes e Arruelas de Papel Ltda. Fabricação e venda no atacado de tubetes e arruelas de papel com qualidade, precisão e sustentabilidade desde 2019.</p>
              <p className="text-xs font-mono text-slate-500">CNPJ: {EMPRESA_DADOS.cnpj}</p>
            </div>
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Navegação</h4>
              <ul className="space-y-2 text-xs">
                {[["#inicio", "Início"], ["#simulador", "Simulador 3D 360°"], ["#produtos", "Catálogo de Produtos"], ["#sobre", "Sobre Nós, Missão e Valores"], ["#contato", "Solicitar Orçamento"]].map(([h, l]) => (
                  <li key={h}><a href={h} className="hover:text-brand-sky transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Contato &amp; Endereço</h4>
              <ul className="space-y-2.5 text-xs">
                <li className="flex items-start gap-2.5"><MapPin className="w-3.5 h-3.5 text-brand-sky mt-0.5 shrink-0" /><span>{EMPRESA_DADOS.endereco}</span></li>
                <li className="flex items-center gap-2.5"><WhatsAppIcon className="w-3.5 h-3.5 text-brand-sky" /><a href={EMPRESA_DADOS.waLink} target="_blank" rel="noopener noreferrer" className="hover:text-white">{EMPRESA_DADOS.foneWhatsapp}</a></li>
                <li className="flex items-center gap-2.5"><Mail className="w-3.5 h-3.5 text-brand-sky" /><a href={`mailto:${EMPRESA_DADOS.email}`} className="hover:text-white">{EMPRESA_DADOS.email}</a></li>
                <li className="flex items-center gap-2.5"><InstagramIcon className="w-3.5 h-3.5 text-brand-sky" /><a href={EMPRESA_DADOS.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">{EMPRESA_DADOS.instagram}</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>&copy; 2026 D&amp;S Tubetes — Todos os direitos reservados.</p>
            <p>Despacho FOB para todo o Brasil</p>
          </div>
        </div>
      </footer>
    </>
  );
}
