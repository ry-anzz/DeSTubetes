"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Box, Check, CircleCheck, Eye, Handshake, Headset, Mail, MapPin, Menu, Minimize2, Pause,
  Play, Plus, Recycle, ReceiptText, RefreshCw, Ruler, Send, Target, Trash2, TriangleAlert, Users, X,
} from "lucide-react";
import { LogoDS } from "@/components/LogoDS";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { InstagramIcon, WhatsAppIcon } from "@/components/Icons";
import { Simulador3DViewport } from "@/components/Simulador3DViewport";
import { FotoSlot } from "@/components/FotoSlot";
import { MeasureField, NumberField } from "@/components/NumberField";
import {
  CATALOGO_APLICACOES, CORTE_MINIMO_MM, EMPRESA_DADOS, ESPESSURA_MAX_ARRUELA, FABRICA_TOPICOS,
  FINISH_LABELS, FINISH_SHORT, FinishType, PADROES_RAPIDOS, PieceType, PresetSimulador,
  REAL_AXES_MM, espessuraMaxima,
} from "@/data/dsTubetes";
import { QuoteItem, QuoteUnit, buildMessage, diLabel, fmt, kgPorSaco } from "@/lib/orcamento";

const VALOR_ICONS = [Handshake, Users, Headset, Ruler, Recycle];

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(EMPRESA_DADOS.endereco)}`;

const inputCls =
  "w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#2448C8]";
const labelCls = "block text-xs font-bold text-slate-700 uppercase mb-1.5";

export default function HomePage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Simulador
  const [pieceType, setPieceType] = useState<PieceType>("tubete");
  const [di, setDi] = useState(76.2);
  const [thickness, setThickness] = useState(2);
  const [length, setLength] = useState(105);
  const [finish, setFinish] = useState<FinishType>("kraft");
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  // Quantidade da medida atual + lista da cotação
  const [qty, setQty] = useState(100);
  const [unit, setUnit] = useState<QuoteUnit>("kg");
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Formulário
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [obs, setObs] = useState("");
  const [formError, setFormError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const de = di + thickness * 2;
  const isTubete = pieceType === "tubete";
  const thicknessMax = isTubete ? espessuraMaxima(di) : ESPESSURA_MAX_ARRUELA;
  const shortCut = isTubete && length < 20;
  const typeLabel = isTubete ? "Tubete de Papel" : "Arruela de Papel";
  const produtoMsg = isTubete ? "Tubete" : "Arruela";
  const bag = isTubete ? kgPorSaco(di) : undefined;

  const weightLabel = useMemo(() => {
    const rIn = di / 2 / 10, rOut = de / 2 / 10, l = length / 10;
    const g = Math.PI * (rOut ** 2 - rIn ** 2) * l * 0.78;
    return g >= 1000 ? `${(g / 1000).toFixed(2)} kg` : `${Math.max(1, Math.round(g))} g`;
  }, [di, de, length]);

  const currentItem: QuoteItem = { id: "atual", di, thickness, length, qty, unit };

  const messageFor = (list: QuoteItem[], withContact: boolean) =>
    buildMessage({
      produto: produtoMsg,
      acabamento: FINISH_SHORT[finish],
      items: list,
      nome: withContact ? name.trim() : undefined,
      empresa: withContact ? company.trim() : undefined,
      cidade: city.trim(),
      obs: obs.trim(),
    });

  const preview = items.length ? messageFor(items, true) : "";

  function flash(ok: boolean, text: string) {
    setNotice({ ok, text });
    window.setTimeout(() => setNotice(null), 3500);
  }

  function changeType(next: PieceType) {
    setPieceType(next);
    if (next === "tubete") {
      setThickness((t) => Math.min(t, espessuraMaxima(di)));
      if (length < 15) setLength(105);
    } else {
      if (length > 20) setLength(10);
      if (thickness < 12) setThickness(15);
    }
  }

  function changeDi(v: number) {
    setDi(v);
    if (isTubete) setThickness((t) => Math.min(t, espessuraMaxima(v)));
  }

  function applyPadrao(p: (typeof PADROES_RAPIDOS)[number]) {
    setPieceType("tubete");
    setDi(p.di);
    setThickness(p.espessura);
    setLength(p.comprimento);
  }

  function applyPreset([t, d, th, l, f]: PresetSimulador) {
    setPieceType(t);
    setDi(d);
    setThickness(t === "tubete" ? Math.min(th, espessuraMaxima(d)) : th);
    setLength(Math.max(CORTE_MINIMO_MM, l));
    setFinish(f);
    document.getElementById("simulador")?.scrollIntoView({ behavior: "smooth" });
  }

  function addItem(): boolean {
    if (!(qty > 0)) {
      flash(false, "Informe a quantidade desta medida.");
      return false;
    }
    setItems((prev) => [...prev, { ...currentItem, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }]);
    setSubmitted(false);
    setFormError("");
    flash(true, `Medida adicionada à cotação (${items.length + 1}).`);
    return true;
  }

  function goToForm() {
    document.getElementById("contato")?.scrollIntoView({ behavior: "smooth" });
  }

  function addAndGo() {
    if (items.length === 0) {
      if (!addItem()) return;
    }
    goToForm();
  }

  function updateItem(id: string, patch: Partial<QuoteItem>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  function openWhatsApp(list: QuoteItem[]) {
    window.open(`${EMPRESA_DADOS.waLink}?text=${encodeURIComponent(messageFor(list, true))}`, "_blank", "noopener,noreferrer");
  }

  function whatsappFromSimulator() {
    if (items.length > 0) return openWhatsApp(items);
    if (!(qty > 0)) return flash(false, "Informe a quantidade desta medida.");
    openWhatsApp([currentItem]);
  }

  function whatsappFromForm() {
    if (items.length === 0) return setFormError("Adicione ao menos uma medida pelo simulador antes de enviar.");
    setFormError("");
    openWhatsApp(items);
  }

  function emailSubmit(e: FormEvent) {
    e.preventDefault();
    if (items.length === 0) return setFormError("Adicione ao menos uma medida pelo simulador antes de enviar.");
    setFormError("");
    const subject = encodeURIComponent(`Cotação B2B - ${company || name} | D&S Tubetes`);
    const body = encodeURIComponent(
      `Nome: ${name}\nEmpresa: ${company}\nE-mail: ${email}\nTelefone/WhatsApp: ${phone}\n\n${messageFor(items, false)}`
    );
    setSubmitted(true);
    window.location.href = `mailto:${EMPRESA_DADOS.email}?subject=${subject}&body=${body}`;
  }

  const activeBtn = "border-2 border-[#58AEFA] bg-[#2448C8]/30 text-white";
  const idleBtn = "border border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500";
  const navMobile = "mobile-link block px-3 py-2.5 rounded-lg font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#2448C8]";

  return (
    <>
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <a href="#inicio" className="focus:outline-none hover:scale-[1.02] transition-transform"><LogoDS /></a>

            <nav className="hidden lg:flex items-center space-x-7 font-semibold text-sm text-slate-600">
              <a href="#inicio" className="hover:text-[#2448C8] transition-colors">Início</a>
              <a href="#fabrica" className="hover:text-[#2448C8] transition-colors">Fábrica</a>
              <a href="#simulador" className="text-[#2448C8] font-bold hover:text-[#1A369C] transition-colors flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                <Box className="w-4 h-4 text-[#58AEFA]" /> Simulador 3D
              </a>
              <a href="#produtos" className="hover:text-[#2448C8] transition-colors">Catálogo</a>
              <a href="#sobre" className="hover:text-[#2448C8] transition-colors">Sobre Nós</a>
              <a href="#contato" className="hover:text-[#2448C8] transition-colors">Contato</a>
            </nav>

            <div className="hidden md:flex items-center space-x-3">
              <a
                href={`${EMPRESA_DADOS.waLink}?text=${encodeURIComponent("Olá, gostaria de solicitar um orçamento de tubetes/arruelas.")}`}
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-[#2448C8] hover:bg-[#1A369C] transition-all shadow-md shadow-[#2448C8]/20"
              >
                <WhatsAppIcon className="w-5 h-5 mr-2 text-[#58AEFA]" />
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
            <a href="#fabrica" onClick={() => setMobileOpen(false)} className={navMobile}>Fábrica</a>
            <a href="#simulador" onClick={() => setMobileOpen(false)} className="mobile-link flex items-center px-3 py-2.5 rounded-lg font-bold text-[#2448C8] bg-blue-50">
              <Box className="w-4 h-4 mr-1.5 text-[#58AEFA]" /> Simulador 3D 360°
            </a>
            <a href="#produtos" onClick={() => setMobileOpen(false)} className={navMobile}>Catálogo &amp; Aplicações</a>
            <a href="#sobre" onClick={() => setMobileOpen(false)} className={navMobile}>Sobre Nós</a>
            <a href="#contato" onClick={() => setMobileOpen(false)} className={navMobile}>Contato</a>
            <a href={EMPRESA_DADOS.waLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-full text-center px-4 py-3 rounded-xl font-bold text-white bg-[#2448C8] hover:bg-[#1A369C] mt-3">
              <WhatsAppIcon className="w-5 h-5 mr-1.5" /> WhatsApp {EMPRESA_DADOS.foneWhatsapp}
            </a>
          </div>
        )}
      </header>

      {/* HERO */}
      <section id="inicio" className="relative overflow-hidden bg-white bg-tech-grid pt-14 pb-20 lg:py-24 border-b border-slate-200">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#58AEFA]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#2448C8]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#2448C8] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#58AEFA] animate-ping" />
            <span>Indústria em São Paulo • Despacho FOB para todo o Brasil</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0B132B] leading-[1.12]">
            Tubetes e Arruelas de Papel de{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-[#2448C8] to-[#58AEFA]">Alta Resistência</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Fabricação e venda no atacado com acabamento impecável, corte limpo e encaixe preciso. Desde 2019 no Jardim Brasília (SP), fornecendo soluções sob medida para etiquetas adesivas, rótulos, fitas adesivas, fita crepe e indústrias em todo o país.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="#simulador" className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-4 rounded-xl font-bold text-white bg-[#2448C8] hover:bg-[#1A369C] transition-all shadow-lg shadow-[#2448C8]/25">
              <Box className="w-5 h-5 mr-2.5 text-[#58AEFA]" /> Abrir Simulador 3D 360°
            </a>
            <a href="#contato" className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-4 rounded-xl font-bold text-[#0B132B] bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-all">
              <ReceiptText className="w-5 h-5 mr-2 text-[#2448C8]" /> Solicitar Orçamento
            </a>
          </div>

          <div className="pt-8 grid grid-cols-3 gap-4 border-t border-slate-200 max-w-lg mx-auto">
            {[["93 Eixos", "16mm a 130mm Reais"], ["100%", "Materiais Recicláveis"], ["Brasil", "Envio Ágil Modalidade FOB"]].map(([a, b]) => (
              <div key={a}>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#2448C8] font-mono">{a}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ESPECIFICAÇÕES DE FÁBRICA */}
      <section id="fabrica" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-[#2448C8] uppercase tracking-widest bg-blue-100/70 px-3.5 py-1 rounded-full">Especificações de Fábrica</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B] leading-tight">Linhas de Fornecimento Atacado</h2>
            <p className="text-sm sm:text-base text-slate-600">Fabricando desde 2019 no Jardim Brasília, São Paulo - SP.</p>
          </div>

          {FABRICA_TOPICOS.map((t, idx) => (
            <div key={t.titulo} className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
              <FotoSlot src={t.foto} alt={t.titulo} className={`aspect-4/3 rounded-3xl border border-slate-200 shadow-lg ${idx % 2 === 1 ? "lg:order-2" : ""}`} />
              <div className="space-y-4">
                <span className="font-mono text-sm font-bold text-[#58AEFA]">{String(idx + 1).padStart(2, "0")}</span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B132B] leading-tight">{t.titulo}</h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{t.texto}</p>
                <ul className="space-y-2 pt-1">
                  {t.itens.map((it) => (
                    <li key={it} className="flex items-center gap-3 text-sm font-semibold text-[#0B132B]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2448C8] shrink-0" /> {it}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-slate-200 text-sm text-slate-500">
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="flex items-center hover:text-[#2448C8]"><MapPin className="w-4 h-4 text-[#2448C8] mr-2" />Jardim Brasília, São Paulo - SP</a>
            <a href="#simulador" className="font-bold text-[#2448C8] hover:underline">Simular Medida →</a>
          </div>
        </div>
      </section>

      {/* SIMULADOR */}
      <section id="simulador" className="py-20 bg-[#0B132B] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2448C8]/30 border border-[#58AEFA]/40 text-[#58AEFA] text-xs font-bold uppercase tracking-wider mb-3">
                <Box className="w-3.5 h-3.5" /> Engenharia Interativa 360°
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Simulador 3D de Tubetes e Arruelas</h2>
              <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
                Selecione um dos <strong className="text-[#58AEFA]">93 eixos reais de fabricação</strong>, ajuste ou digite espessura e comprimento, escolha o acabamento e monte sua cotação com várias medidas.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-slate-400 font-semibold self-center mr-1">Padrões Rápidos:</span>
              {PADROES_RAPIDOS.map((p) => {
                const active = isTubete && di === p.di && thickness === p.espessura && length === p.comprimento;
                return (
                  <button key={p.label} type="button" onClick={() => applyPadrao(p)} title={`${fmt(p.di)} x ${fmt(p.espessura)} x ${fmt(p.comprimento)} mm`}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold text-white border transition-colors ${active ? "bg-[#2448C8] border-[#58AEFA]" : "bg-slate-800 hover:bg-[#2448C8] border-slate-700"}`}>
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Viewport */}
            <div className="lg:col-span-7 flex flex-col rounded-3xl overflow-hidden border border-slate-700/80 bg-cad-viewport shadow-2xl relative min-h-[440px] sm:min-h-[540px]">
              <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700 px-3.5 py-2 rounded-xl pointer-events-auto">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#58AEFA] block">Peça Configurada</span>
                  <span className="text-xs sm:text-sm font-bold text-white">{typeLabel} • {FINISH_LABELS[finish]}</span>
                </div>
                <div className="flex items-center gap-2 pointer-events-auto">
                  <button type="button" onClick={() => setAutoRotate((v) => !v)} className="px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-[#2448C8] backdrop-blur-md border border-slate-700 text-xs font-semibold text-[#58AEFA] hover:text-white flex items-center gap-1.5 transition-all">
                    {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{autoRotate ? "Auto-Girar" : "Girar 360°"}</span>
                  </button>
                  <button type="button" onClick={() => setResetSignal((n) => n + 1)} className="px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-[#2448C8] backdrop-blur-md border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-1.5 transition-all">
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Resetar Câmera</span>
                  </button>
                </div>
              </div>

              <Simulador3DViewport pieceType={pieceType} di={di} thickness={thickness} length={length} finish={finish} autoRotate={autoRotate} resetSignal={resetSignal} />

              <div className="absolute bottom-24 left-1/2 -translate-x-1/2 pointer-events-none bg-slate-900/80 backdrop-blur px-3.5 py-1 rounded-full border border-slate-700 text-[11px] text-slate-300 whitespace-nowrap flex items-center">
                <RefreshCw className="w-3 h-3 mr-1.5 text-[#58AEFA]" /> Arraste para girar 360° • Scroll / Pinça para Zoom
              </div>

              <div className="bg-slate-900/95 border-t border-slate-800 px-4 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 z-10 relative">
                {[
                  ["Ø Interno (Eixo)", `${fmt(di)} mm`, "text-white"],
                  ["Ø Externo Calc.", `${de.toFixed(1)} mm`, "text-[#58AEFA]"],
                  ["Comprimento", `${fmt(length)} mm`, "text-white"],
                  ["Peso Est. Unitário", weightLabel, "text-[#58AEFA]"],
                ].map(([l, v, c]) => (
                  <div key={l} className="bg-slate-950/90 px-3 py-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">{l}</span>
                    <span className={`text-sm font-mono font-bold ${c}`}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Painel */}
            <div className="lg:col-span-5 bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-800 flex flex-col space-y-5 shadow-xl">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">1. Tipo de Produto</label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => changeType("tubete")} className={`p-3 rounded-xl font-bold text-xs transition-all ${isTubete ? activeBtn : idleBtn}`}>Tubete de Papel</button>
                  <button type="button" onClick={() => changeType("arruela")} className={`p-3 rounded-xl font-bold text-xs transition-all ${!isTubete ? activeBtn : idleBtn}`}>Arruela de Papel</button>
                </div>
              </div>

              {/* Medidas em destaque */}
              <div className="rounded-2xl border border-[#58AEFA]/30 bg-slate-950/80 p-4 sm:p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">2. Medidas da peça</h3>
                  <span className="text-xs font-mono text-[#58AEFA]">Ø ext. {de.toFixed(1)} mm</span>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label htmlFor="selectAxis" className="text-xs font-bold text-slate-300">Diâmetro interno (eixo real)</label>
                    <span className="text-[11px] font-mono text-[#58AEFA] bg-[#2448C8]/30 px-2 py-0.5 rounded border border-[#58AEFA]/30">~{(di / 25.4).toFixed(2)}&quot;</span>
                  </div>
                  <select id="selectAxis" value={di} onChange={(e) => changeDi(parseFloat(e.target.value))} className="w-full bg-slate-900 border border-slate-700 text-[#58AEFA] font-mono text-2xl font-extrabold rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#58AEFA]">
                    {REAL_AXES_MM.map((v) => {
                      const tag = v === 25.4 ? ' (Padrão 1")' : v === 38.1 ? ' (Padrão 1,5")' : v === 50.8 ? ' (Padrão 2")' : v === 76.2 ? ' (Padrão 3")' : "";
                      return <option key={v} value={v} className="text-base">{`${fmt(v)} mm${tag}`}</option>;
                    })}
                  </select>
                </div>

                <MeasureField id="thickness" label={isTubete ? "Espessura de parede" : "Largura do anel"} value={thickness} min={1} max={thicknessMax} step={0.5} decimals={1} onChange={setThickness}
                  hint={isTubete ? `Limite de espessura para este eixo: até ${fmt(thicknessMax)} mm.` : undefined} />

                <MeasureField id="length" label={isTubete ? "Comprimento / corte" : "Altura da arruela"} value={length} min={CORTE_MINIMO_MM} max={1500} step={1} onChange={setLength}
                  hint={`Cortes a partir de ${CORTE_MINIMO_MM} mm. Você pode digitar o valor exato.`} />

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
                <label htmlFor="selectFinish" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">3. Acabamento / Papel</label>
                <select id="selectFinish" value={finish} onChange={(e) => setFinish(e.target.value as FinishType)} className="w-full bg-slate-950 border border-slate-700 text-white text-xs sm:text-sm font-semibold rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#58AEFA]">
                  {(Object.keys(FINISH_LABELS) as FinishType[]).map((k) => (
                    <option key={k} value={k}>{FINISH_LABELS[k]}</option>
                  ))}
                </select>
              </div>

              {/* Quantidade */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
                <label htmlFor="qty" className="block text-xs font-bold text-slate-300 uppercase tracking-wider">4. Quantidade desta medida</label>
                <div className="flex items-stretch gap-3">
                  <div className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 focus-within:border-[#58AEFA]">
                    <NumberField id="qty" value={qty} min={1} max={10000000} decimals={2} onCommit={setQty}
                      className="w-full bg-transparent font-mono text-2xl font-extrabold text-[#58AEFA] focus:outline-none" />
                  </div>
                  <div className="grid grid-cols-2 rounded-xl overflow-hidden border border-slate-700 text-xs font-bold">
                    {([["kg", "Kg"], ["pc", "Peças"]] as [QuoteUnit, string][]).map(([u, l]) => (
                      <button key={u} type="button" onClick={() => setUnit(u)} className={`px-4 transition-colors ${unit === u ? "bg-[#2448C8] text-white" : "bg-slate-900 text-slate-400 hover:text-white"}`}>{l}</button>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {unit === "kg" && bag
                    ? `Trabalhamos com sacos: ${diLabel(di)} = ${bag} kg por saco (≈ ${fmt(qty / bag)} sacos). Pode variar conforme a espessura.`
                    : unit === "kg"
                      ? "Trabalhamos com sacos. O peso por saco deste eixo é informado na cotação."
                      : "Quantidade em número de peças."}
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button type="button" onClick={addItem} className="w-full py-3.5 px-4 bg-[#2448C8] hover:bg-[#1A369C] text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-[#2448C8]/30 transition-all flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4 text-[#58AEFA]" /> Adicionar esta medida à cotação
                </button>
                <button type="button" onClick={addAndGo} className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold rounded-xl text-xs sm:text-sm transition-all">
                  {items.length > 0 ? `Ir para o orçamento (${items.length} ${items.length === 1 ? "medida" : "medidas"})` : "Enviar esta medida para o orçamento"}
                </button>
                <button type="button" onClick={whatsappFromSimulator} className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center gap-2">
                  <WhatsAppIcon className="w-4 h-4" /> Cotar no WhatsApp {EMPRESA_DADOS.foneWhatsapp}
                </button>
                {notice && (
                  <p className={`text-xs font-semibold text-center ${notice.ok ? "text-emerald-400" : "text-amber-300"}`} role="status">{notice.text}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATÁLOGO E APLICAÇÕES */}
      <section id="produtos" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold text-[#2448C8] uppercase tracking-widest bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">Catálogo</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B]">Aplicações Atendidas pela D&amp;S Tubetes</h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Fornecemos no atacado nos padrões <strong className="text-[#2448C8]">1&quot;, 1,5&quot;, 2&quot; e 3&quot;</strong> e sob medida em 93 eixos para linhas automáticas e manuais.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-14 mt-14">
            {CATALOGO_APLICACOES.map((c) => (
              <div key={c.titulo} className="w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.4rem)] flex flex-col items-center text-center">
                <FotoSlot src={c.foto} alt={c.titulo} className="w-44 h-44 sm:w-52 sm:h-52 rounded-full ring-4 ring-white shadow-xl border border-slate-200" />
                <h3 className="text-lg font-extrabold text-[#2448C8] mt-5">{c.titulo}</h3>
                <span className="mt-2 text-[11px] font-mono font-bold text-[#2448C8] bg-blue-100/80 px-2.5 py-0.5 rounded">{c.badge}</span>
                <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed max-w-xs">{c.texto}</p>
                <button type="button" onClick={() => applyPreset(c.preset)} className="mt-4 py-2 px-5 rounded-xl bg-white hover:bg-[#2448C8] text-[#2448C8] hover:text-white border border-slate-300 text-xs font-bold transition-colors">
                  {c.btn}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-16 bg-[#0B132B] text-white rounded-3xl border border-slate-800 p-7 sm:p-9 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4">
              <span className="text-[11px] font-mono font-bold text-[#58AEFA] bg-[#2448C8]/30 px-2.5 py-0.5 rounded">100% Recicláveis</span>
              <h3 className="text-xl font-extrabold text-white mt-2.5">Composição &amp; Acabamentos</h3>
            </div>
            <ul className="lg:col-span-5 text-sm text-slate-300 space-y-2">
              {["Papel Kraft Natural de alta resistência", "Papel Semi-Kraft e Papel Reciclado", "Interno Branco ou Externo Branco", "93 medidas de eixos (16mm a 130mm)"].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="w-4 h-4 text-[#58AEFA] shrink-0" /> {t}</li>
              ))}
            </ul>
            <a href="#contato" className="lg:col-span-3 block text-center py-3 px-4 rounded-xl bg-[#58AEFA] hover:bg-white text-[#0B132B] text-xs font-extrabold transition-colors">Consultar Especificação →</a>
          </div>
        </div>
      </section>

      {/* SOBRE */}
      <section id="sobre" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs font-bold text-[#2448C8] uppercase tracking-widest bg-blue-100/70 px-3.5 py-1 rounded-full">Sobre a D&amp;S Tubetes</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B] leading-tight">Qualidade, precisão e parceria industrial para impulsionar sua produção</h2>
              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                {EMPRESA_DADOS.sobre.map((p) => <p key={p}>{p}</p>)}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {[
                { i: Target, c: "bg-[#2448C8]", ib: "bg-blue-50", t: "Nossa Missão", d: EMPRESA_DADOS.missao },
                { i: Eye, c: "bg-[#58AEFA]", ib: "bg-sky-50", t: "Nossa Visão", d: EMPRESA_DADOS.visao },
              ].map(({ i: Icon, c, ib, t, d }) => (
                <div key={t} className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${c}`} />
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-xl ${ib} text-[#2448C8] flex items-center justify-center`}><Icon className="w-5 h-5" /></div>
                    <h3 className="text-lg font-extrabold text-[#0B132B]">{t}</h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B132B]">Nossos Valores</h3>
              <p className="text-sm text-slate-500 mt-1">Os pilares que guiam cada pedido produzido na D&amp;S Tubetes</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {EMPRESA_DADOS.valores.map((v, idx) => {
                const Icon = VALOR_ICONS[idx];
                const last = idx === 4;
                const tone = last ? "bg-emerald-100 text-emerald-700" : idx % 2 === 0 ? "bg-[#2448C8]/10 text-[#2448C8]" : "bg-[#58AEFA]/20 text-[#2448C8]";
                return (
                  <div key={v.titulo} className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm transition-colors ${last ? "hover:border-emerald-500 sm:col-span-2 lg:col-span-1" : "hover:border-[#2448C8]"}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3.5 ${tone}`}><Icon className="w-5 h-5" /></div>
                    <h4 className="font-bold text-[#0B132B] text-sm">{v.titulo}</h4>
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
                <span className="text-xs font-bold text-[#2448C8] uppercase tracking-widest bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">Atendimento Comercial</span>
                <h2 className="text-3xl font-extrabold text-[#0B132B] mt-3">Fale com a D&amp;S Tubetes</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">Entre em contato direto com nossa fábrica em São Paulo para cotações no atacado, desenvolvimento de medidas ou envio FOB para sua região.</p>
              </div>

              <div className="space-y-4">
                <a href={EMPRESA_DADOS.waLink} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-[#2448C8] transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0"><WhatsAppIcon className="w-6 h-6" /></div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">Telefone Fixo e WhatsApp</span>
                    <span className="text-base font-extrabold text-[#0B132B] group-hover:text-[#2448C8]">{EMPRESA_DADOS.foneWhatsapp}</span>
                    <span className="block text-xs text-emerald-600 font-semibold mt-0.5">Clique para iniciar conversa</span>
                  </div>
                </a>
                <a href={`mailto:${EMPRESA_DADOS.email}`} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-[#2448C8] transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-blue-100 text-[#2448C8] flex items-center justify-center shrink-0"><Mail className="w-5 h-5" /></div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">E-mail Comercial</span>
                    <span className="text-base font-extrabold text-[#0B132B] group-hover:text-[#2448C8]">{EMPRESA_DADOS.email}</span>
                  </div>
                </a>
                <a href={EMPRESA_DADOS.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-[#2448C8] transition-all group">
                  <div className="w-11 h-11 rounded-xl bg-sky-100 text-[#2448C8] flex items-center justify-center shrink-0"><InstagramIcon className="w-6 h-6" /></div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">Instagram Oficial</span>
                    <span className="text-base font-extrabold text-[#0B132B] group-hover:text-[#2448C8]">{EMPRESA_DADOS.instagram}</span>
                  </div>
                </a>
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="w-11 h-11 rounded-xl bg-[#0B132B] text-[#58AEFA] flex items-center justify-center shrink-0"><MapPin className="w-5 h-5" /></div>
                  <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-[#2448C8] transition-all group">
  <div className="w-11 h-11 rounded-xl bg-[#0B132B] text-[#58AEFA] flex items-center justify-center shrink-0"><MapPin className="w-5 h-5" /></div>
  <div>
    <span className="text-xs font-bold text-slate-400 uppercase block">Localização da Fábrica</span>
    <span className="text-sm font-bold text-[#0B132B] group-hover:text-[#2448C8] leading-snug block mt-0.5">{EMPRESA_DADOS.endereco}</span>
    <span className="block text-xs text-[#2448C8] font-semibold mt-1">Abrir no Google Maps →</span>
  </div>
</a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-9 shadow-xl">
              <h3 className="text-xl font-extrabold text-[#0B132B] mb-1">Solicitar Cotação B2B</h3>
              <p className="text-xs text-slate-500 mb-6">Monte a lista de medidas no Simulador 3D: cada medida com a sua quantidade, em kg ou peças.</p>

              <form onSubmit={emailSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label htmlFor="leadName" className={labelCls}>Seu Nome *</label><input id="leadName" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: João Silva" className={inputCls} /></div>
                  <div><label htmlFor="leadCompany" className={labelCls}>Empresa / Indústria *</label><input id="leadCompany" required value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Nome da sua empresa" className={inputCls} /></div>
                  <div><label htmlFor="leadEmail" className={labelCls}>E-mail Corporativo *</label><input id="leadEmail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="compras@empresa.com.br" className={inputCls} /></div>
                  <div><label htmlFor="leadPhone" className={labelCls}>Telefone / WhatsApp *</label><input id="leadPhone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 99999-9999" className={inputCls} /></div>
                </div>
                <div>
                  <label htmlFor="leadCity" className={labelCls}>Cidade de Entrega (FOB)</label>
                  <input id="leadCity" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ex: Campinas/SP" className={inputCls} />
                </div>

                {/* Lista de medidas */}
                <div className="rounded-2xl border border-slate-300 bg-white p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#0B132B]">Medidas da cotação</h4>
                      <p className="text-xs text-slate-500">{produtoMsg} • {FINISH_SHORT[finish]}</p>
                    </div>
                    <a href="#simulador" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2448C8] bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-2 rounded-lg">
                      <Plus className="w-3.5 h-3.5" /> Adicionar outra medida
                    </a>
                  </div>

                  {items.length === 0 ? (
                    <p className="text-sm text-slate-500 bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 text-center">
                      Nenhuma medida adicionada ainda. Configure a peça no <a href="#simulador" className="font-bold text-[#2448C8] underline">Simulador 3D</a> e clique em “Adicionar esta medida à cotação”.
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {items.map((it) => {
                        const b = isTubete ? kgPorSaco(it.di) : undefined;
                        return (
                          <li key={it.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                            <div className="min-w-0">
                              <p className="font-mono text-lg font-extrabold text-[#2448C8]">{diLabel(it.di)} <span className="text-xs font-semibold text-slate-500">({fmt(it.di)} mm)</span></p>
                              <p className="text-xs text-slate-600 font-semibold">Espessura {fmt(it.thickness)} mm • Comprimento {fmt(it.length)} mm</p>
                              {it.unit === "kg" && b && <p className="text-[11px] text-slate-500">≈ {fmt(it.qty / b)} sacos de {b} kg</p>}
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-[#2448C8]">
                                <NumberField ariaLabel="Quantidade" value={it.qty} min={1} max={10000000} decimals={2} onCommit={(v) => updateItem(it.id, { qty: v })}
                                  className="w-20 text-right font-mono text-base font-bold text-[#0B132B] focus:outline-none" />
                              </div>
                              <select aria-label="Unidade" value={it.unit} onChange={(e) => updateItem(it.id, { unit: e.target.value as QuoteUnit })} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs font-bold text-slate-700">
                                <option value="kg">kg</option>
                                <option value="pc">peças</option>
                              </select>
                              <button type="button" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))} aria-label="Remover medida" className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div>
                  <label htmlFor="leadObs" className={labelCls}>Observações (opcional)</label>
                  <textarea id="leadObs" rows={2} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Ex: prazo desejado, necessidade de rotulado (interno ou externo), etc." className={inputCls} />
                </div>

                {items.length > 0 && (
                  <div>
                    <label htmlFor="msgPreview" className={labelCls}>Mensagem que será enviada</label>
                    <textarea id="msgPreview" readOnly rows={Math.min(16, preview.split("\n").length + 1)} value={preview} className="w-full bg-white border border-slate-300 rounded-xl p-4 text-slate-700 font-mono text-xs leading-relaxed focus:outline-none" />
                  </div>
                )}

                {formError && <p className="text-sm font-semibold text-red-600" role="alert">{formError}</p>}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <button type="submit" className="w-full py-4 px-5 bg-[#2448C8] hover:bg-[#1A369C] text-white font-bold rounded-xl shadow-lg shadow-[#2448C8]/20 transition-all flex items-center justify-center gap-2 text-sm">
                    <Send className="w-4 h-4 text-[#58AEFA]" /> Enviar Cotação por E-mail
                  </button>
                  <button type="button" onClick={whatsappFromForm} className="w-full py-4 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 text-sm">
                    <WhatsAppIcon className="w-5 h-5" /> Enviar via WhatsApp
                  </button>
                </div>
              </form>

              {submitted && (
                <div className="mt-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center space-y-2">
                  <CircleCheck className="w-9 h-9 text-emerald-600 mx-auto" />
                  <h4 className="font-extrabold text-base">Solicitação Preparada com Sucesso!</h4>
                  <p className="text-xs text-emerald-800">Seus dados e medidas foram registrados. Caso deseje atendimento imediato, clique no botão do WhatsApp acima para falar direto com <strong>{EMPRESA_DADOS.foneWhatsapp}</strong>.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0B132B] text-slate-400 pt-16 pb-10 border-t border-slate-800">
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
                {[["#inicio", "Início"], ["#fabrica", "Especificações de Fábrica"], ["#simulador", "Simulador 3D 360°"], ["#produtos", "Catálogo e Aplicações"], ["#sobre", "Sobre Nós, Missão e Valores"], ["#contato", "Solicitar Orçamento"]].map(([h, l]) => (
                  <li key={h}><a href={h} className="hover:text-[#58AEFA] transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Contato &amp; Endereço</h4>
              <ul className="space-y-2.5 text-xs">
                <li className="flex items-start gap-2.5"><MapPin className="w-3.5 h-3.5 text-[#58AEFA] mt-0.5 shrink-0" /><a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white">{EMPRESA_DADOS.endereco}</a></li>
                <li className="flex items-center gap-2.5"><WhatsAppIcon className="w-3.5 h-3.5 text-[#58AEFA]" /><a href={EMPRESA_DADOS.waLink} target="_blank" rel="noopener noreferrer" className="hover:text-white">{EMPRESA_DADOS.foneWhatsapp}</a></li>
                <li className="flex items-center gap-2.5"><Mail className="w-3.5 h-3.5 text-[#58AEFA]" /><a href={`mailto:${EMPRESA_DADOS.email}`} className="hover:text-white">{EMPRESA_DADOS.email}</a></li>
                <li className="flex items-center gap-2.5"><InstagramIcon className="w-3.5 h-3.5 text-[#58AEFA]" /><a href={EMPRESA_DADOS.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">{EMPRESA_DADOS.instagram}</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>&copy; 2026 D&amp;S Tubetes — Todos os direitos reservados.</p>
            <p>Despacho FOB para todo o Brasil</p>
          </div>
        </div>
      </footer>
            <WhatsAppFloat />
    </>
  );
}
