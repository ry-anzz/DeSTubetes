"use client";

import { FormEvent, useMemo, useState } from "react";
import { LogoDS } from "@/components/LogoDS";
import { Simulador3DViewport } from "@/components/Simulador3DViewport";
import {
  EMPRESA_DADOS,
  FINISH_LABELS,
  FinishType,
  PieceType,
  REAL_AXES_MM,
} from "@/data/dsTubetes";

export default function HomePage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Estado do Simulador 3D
  const [pieceType, setPieceType] = useState<PieceType>("tubete");
  const [di, setDi] = useState<number>(76.3);
  const [thickness, setThickness] = useState<number>(4);
  const [length, setLength] = useState<number>(100);
  const [finish, setFinish] = useState<FinishType>("kraft");
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [resetSignal, setResetSignal] = useState<number>(0);

  // Estado do Formulário de Cotação
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState("");
  const [customSpecs, setCustomSpecs] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const de = di + thickness * 2;
  const shortCutWarning = pieceType === "tubete" && length < 20;

  const weightLabel = useMemo(() => {
    const rInCm = di / 2 / 10;
    const rOutCm = de / 2 / 10;
    const lenCm = length / 10;
    const volCm3 = Math.PI * (Math.pow(rOutCm, 2) - Math.pow(rInCm, 2)) * lenCm;
    const grams = volCm3 * 0.78;
    return grams >= 1000
      ? `${(grams / 1000).toFixed(2)} kg`
      : `${Math.max(1, Math.round(grams))} g`;
  }, [di, de, length]);

  const generatedSpecsText = useMemo(() => {
    const typeLabel = pieceType === "tubete" ? "Tubete de Papelão" : "Arruela de Papel";
    const cutNote = shortCutWarning
      ? "\n• Observação: Corte inferior a 20 mm (sujeito a condição/preço específico sob consulta)."
      : "";
    return (
      [
        "SOLICITAÇÃO DE ORÇAMENTO - D&S TUBETES",
        `- Produto: ${typeLabel}`,
        `- Diâmetro Interno (Eixo): ${di} mm (~${(di / 25.4).toFixed(2)}")`,
        `- Espessura de Parede: ${thickness.toFixed(1)} mm`,
        `- Diâmetro Externo Estimado: ${de.toFixed(1)} mm`,
        `- Comprimento / Corte: ${length} mm`,
        `- Acabamento / Papel: ${FINISH_LABELS[finish]}`,
        `- Peso Unitário Estimado: ${weightLabel}`,
      ].join("\n") + cutNote
    );
  }, [pieceType, di, thickness, de, length, finish, weightLabel, shortCutWarning]);

  const specsFieldValue = customSpecs ?? generatedSpecsText;

  function handleChangePieceType(nextType: PieceType) {
    setPieceType(nextType);
    setCustomSpecs(null);
    if (nextType === "tubete" && length < 15) {
      setLength(100);
    } else if (nextType === "arruela") {
      if (length > 20) setLength(5);
      if (thickness < 12) setThickness(15);
    }
  }

  function applyPreset(
    nextType: PieceType,
    nextDi: number,
    nextThickness: number,
    nextLength: number,
    nextFinish: FinishType
  ) {
    setPieceType(nextType);
    setDi(nextDi);
    setThickness(nextThickness);
    setLength(nextLength);
    setFinish(nextFinish);
    setCustomSpecs(null);
    document.getElementById("simulador")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleSendToQuoteForm() {
    setCustomSpecs(null);
    document.getElementById("contato")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleWhatsAppQuote() {
    const lines = ["Olá, equipe D&S Tubetes! Gostaria de solicitar uma cotação:", ""];
    if (name || company) {
      lines.push(`*Contato:* ${name || "Não informado"}${company ? ` - ${company}` : ""}`);
    }
    if (quantity) {
      lines.push(`*Quantidade / Entrega:* ${quantity}`);
    }
    lines.push("", specsFieldValue);
    window.open(
      `${EMPRESA_DADOS.waLink}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Cotação B2B - ${company || name} | D&S Tubetes`
    );
    const body = encodeURIComponent(
      [
        `Nome: ${name}`,
        `Empresa: ${company}`,
        `E-mail: ${email}`,
        `Telefone/WhatsApp: ${phone}`,
        `Quantidade / Entrega (FOB): ${quantity || "A definir"}`,
        "",
        specsFieldValue,
      ].join("\n")
    );
    setSubmitted(true);
    window.location.href = `mailto:${EMPRESA_DADOS.email}?subject=${subject}&body=${body}`;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Cabeçalho */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <a href="#inicio" className="focus:outline-none">
            <LogoDS />
          </a>

          <nav className="hidden lg:flex items-center space-x-7 font-semibold text-sm text-slate-600">
            <a href="#inicio" className="hover:text-[#2448C8]">Início</a>
            <a
              href="#simulador"
              className="text-[#2448C8] font-bold bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100"
            >
              Simulador 3D
            </a>
            <a href="#produtos" className="hover:text-[#2448C8]">Produtos</a>
            <a href="#sobre" className="hover:text-[#2448C8]">Sobre Nós</a>
            <a href="#contato" className="hover:text-[#2448C8]">Contato</a>
          </nav>

          <a
            href={`${EMPRESA_DADOS.waLink}?text=${encodeURIComponent(
              "Olá, gostaria de solicitar um orçamento de tubetes/arruelas."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-[#2448C8] hover:bg-[#1A369C] transition shadow-md"
          >
            {EMPRESA_DADOS.foneWhatsapp}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 font-bold text-sm"
            aria-label="Menu"
          >
            {mobileOpen ? "Fechar" : "Menu"}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            <a href="#inicio" onClick={() => setMobileOpen(false)} className="block py-2 font-semibold text-slate-700">Início</a>
            <a href="#simulador" onClick={() => setMobileOpen(false)} className="block py-2 font-bold text-[#2448C8]">Simulador 3D 360°</a>
            <a href="#produtos" onClick={() => setMobileOpen(false)} className="block py-2 font-semibold text-slate-700">Produtos</a>
            <a href="#sobre" onClick={() => setMobileOpen(false)} className="block py-2 font-semibold text-slate-700">Sobre Nós</a>
            <a href="#contato" onClick={() => setMobileOpen(false)} className="block py-2 font-semibold text-slate-700">Contato</a>
          </div>
        )}
      </header>

      {/* Hero */}
      <section id="inicio" className="bg-white pt-14 pb-20 lg:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#2448C8] text-xs font-bold uppercase tracking-wider">
              Indústria em São Paulo • Despacho FOB para todo o Brasil
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0B132B] leading-[1.12]">
              Tubetes e Arruelas de Papel de{" "}
              <span className="text-[#2448C8]">Alta Resistência</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Fabricação e venda no atacado com acabamento impecável, corte limpo e encaixe preciso. Desde 2019 no Jardim Brasília (SP), fornecendo soluções sob medida para etiquetas adesivas, rótulos, fitas adesivas, fita crepe e indústrias em todo o país.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <a
                href="#simulador"
                className="w-full sm:w-auto px-7 py-4 rounded-xl font-bold text-white bg-[#2448C8] hover:bg-[#1A369C] transition shadow-lg"
              >
                Abrir Simulador 3D 360°
              </a>
              <a
                href="#contato"
                className="w-full sm:w-auto px-7 py-4 rounded-xl font-bold text-[#0B132B] bg-slate-100 hover:bg-slate-200 border border-slate-300 transition"
              >
                Solicitar Orçamento
              </a>
            </div>

            <div className="pt-8 grid grid-cols-3 gap-4 border-t border-slate-200 max-w-lg mx-auto lg:mx-0">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#2448C8] font-mono">93 Eixos</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">16mm a 130mm Reais</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#2448C8] font-mono">100%</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">Materiais Recicláveis</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#2448C8] font-mono">Brasil</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">Envio Ágil Modalidade FOB</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#0B132B] text-white p-6 sm:p-7 shadow-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#58AEFA] block">
                    Especificações de Fábrica
                  </span>
                  <h2 className="text-base font-bold text-white">Linhas de Fornecimento Atacado</h2>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#2448C8]/30 border border-[#58AEFA]/40 text-[#58AEFA] font-mono text-xs font-bold">
                  Desde 2019
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                <h3 className="text-sm font-bold text-white">Papéis e Acabamentos</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Kraft, Semi-Kraft e Reciclado, com opções de interno ou externo branco.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                <h3 className="text-sm font-bold text-white">Tubetes Rotulados Personalizados</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Impressão com a logomarca da sua empresa nos padrões 1&quot;, 1,5&quot;, 2&quot;, 3&quot; e medidas especiais.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                <h3 className="text-sm font-bold text-white">Logística Nacional FOB</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Despacho ágil via transportadoras para indústrias de todo o Brasil com segurança e pontualidade.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simulador 3D */}
      <section id="simulador" className="py-20 bg-[#0B132B] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-5">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#2448C8]/30 border border-[#58AEFA]/40 text-[#58AEFA] text-xs font-bold uppercase tracking-wider mb-3">
                Engenharia Interativa 360°
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                Simulador 3D de Tubetes e Arruelas
              </h2>
              <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
                Selecione um dos <strong className="text-[#58AEFA]">93 eixos reais de fabricação</strong>, ajuste espessura, comprimento e papel.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: '1" (25.4mm)', val: 25.4 },
                { label: '1,5" (38mm)', val: 38 },
                { label: '2" (50.8mm)', val: 50.8 },
                { label: '3" (76.3mm)', val: 76.3 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => {
                    setDi(preset.val);
                    setCustomSpecs(null);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-[#2448C8] text-xs font-mono font-bold text-white border border-slate-700 transition"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col rounded-3xl overflow-hidden border border-slate-700/80 bg-[#0E1833] shadow-2xl relative">
              <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#58AEFA] block">Peça Configurada</span>
                  <span className="text-xs sm:text-sm font-bold text-white">
                    {pieceType === "tubete" ? "Tubete de Papelão" : "Arruela de Papel"} • {FINISH_LABELS[finish]}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoRotate((prev) => !prev)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-[#2448C8] border border-slate-700 text-xs font-semibold text-[#58AEFA] hover:text-white transition"
                  >
                    {autoRotate ? "Pausar Giro" : "Auto-Girar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetSignal((prev) => prev + 1)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-[#2448C8] border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition"
                  >
                    Resetar Câmera
                  </button>
                </div>
              </div>

              <div className="flex-1">
                <Simulador3DViewport
                  pieceType={pieceType}
                  di={di}
                  thickness={thickness}
                  length={length}
                  finish={finish}
                  autoRotate={autoRotate}
                  resetSignal={resetSignal}
                />
              </div>

              <div className="bg-slate-900/95 border-t border-slate-800 px-4 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Ø Interno (Eixo)</span>
                  <span className="text-sm font-mono font-bold text-white">{di} mm</span>
                </div>
                <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Ø Externo Calc.</span>
                  <span className="text-sm font-mono font-bold text-[#58AEFA]">{de.toFixed(1)} mm</span>
                </div>
                <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Comprimento</span>
                  <span className="text-sm font-mono font-bold text-white">{length} mm</span>
                </div>
                <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Peso Est. Unitário</span>
                  <span className="text-sm font-mono font-bold text-[#58AEFA]">{weightLabel}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-800 flex flex-col justify-between space-y-5 shadow-xl">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    1. Tipo de Produto
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleChangePieceType("tubete")}
                      className={`p-3 rounded-xl font-bold text-xs transition ${
                        pieceType === "tubete"
                          ? "border-2 border-[#58AEFA] bg-[#2448C8]/30 text-white"
                          : "border border-slate-700 bg-slate-950 text-slate-400"
                      }`}
                    >
                      Tubete de Papelão
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChangePieceType("arruela")}
                      className={`p-3 rounded-xl font-bold text-xs transition ${
                        pieceType === "arruela"
                          ? "border-2 border-[#58AEFA] bg-[#2448C8]/30 text-white"
                          : "border border-slate-700 bg-slate-950 text-slate-400"
                      }`}
                    >
                      Arruela de Papel
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="selectAxis" className="text-xs font-bold text-slate-200">
                        2. Diâmetro Interno / Eixo Real (mm)
                      </label>
                      <span className="text-[11px] font-mono text-[#58AEFA] bg-[#2448C8]/30 px-2 py-0.5 rounded">
                        ~{(di / 25.4).toFixed(2)}&quot;
                      </span>
                    </div>
                    <select
                      id="selectAxis"
                      value={di}
                      onChange={(e) => {
                        setDi(Number(e.target.value));
                        setCustomSpecs(null);
                      }}
                      className="w-full bg-slate-900 border border-slate-700 text-white font-mono text-sm font-bold rounded-xl px-3.5 py-2.5"
                    >
                      {REAL_AXES_MM.map((axis) => (
                        <option key={axis} value={axis}>
                          {axis} mm
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label htmlFor="rangeThickness" className="text-xs font-bold text-slate-200">
                        3. Espessura de Parede (mm)
                      </label>
                      <span className="font-mono text-xs font-bold text-[#58AEFA] bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700">
                        {thickness.toFixed(1)} mm
                      </span>
                    </div>
                    <input
                      id="rangeThickness"
                      type="range"
                      min={1}
                      max={15}
                      step={0.5}
                      value={thickness}
                      onChange={(e) => {
                        setThickness(Number(e.target.value));
                        setCustomSpecs(null);
                      }}
                      className="w-full accent-[#58AEFA]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="numLength" className="text-xs font-bold text-slate-200">
                        {pieceType === "tubete"
                          ? "4. Comprimento / Corte (mm)"
                          : "4. Espessura / Altura da Arruela (mm)"}
                      </label>
                      <input
                        id="numLength"
                        type="number"
                        min={5}
                        max={1500}
                        value={length}
                        onChange={(e) => {
                          const val = Math.max(5, Math.min(1500, Number(e.target.value) || 5));
                          setLength(val);
                          setCustomSpecs(null);
                        }}
                        className="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-right font-mono text-xs font-bold text-[#58AEFA]"
                      />
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={1500}
                      step={1}
                      value={length}
                      onChange={(e) => {
                        setLength(Number(e.target.value));
                        setCustomSpecs(null);
                      }}
                      className="w-full accent-[#58AEFA]"
                    />
                  </div>

                  {shortCutWarning && (
                    <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs">
                      <strong className="block text-amber-300">Atenção: Corte Especial (&lt; 20 mm)</strong>
                      Tubetes com cortes menores que 20 mm possuem condições e preços específicos sob consulta comercial.
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="selectFinish" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    5. Acabamento / Papel
                  </label>
                  <select
                    id="selectFinish"
                    value={finish}
                    onChange={(e) => {
                      setFinish(e.target.value as FinishType);
                      setCustomSpecs(null);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 text-white text-xs sm:text-sm font-semibold rounded-xl px-3.5 py-2.5"
                  >
                    {Object.entries(FINISH_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleSendToQuoteForm}
                  className="w-full py-3.5 px-4 bg-[#2448C8] hover:bg-[#1A369C] text-white font-bold rounded-xl text-xs sm:text-sm transition"
                >
                  Enviar Especificação para Orçamento
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppQuote}
                  className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm transition"
                >
                  Cotar no WhatsApp {EMPRESA_DADOS.foneWhatsapp}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Produtos */}
      <section id="produtos" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold text-[#2448C8] uppercase tracking-widest bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
              Linhas Industriais
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B]">
              Catálogo de Soluções e Aplicações
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-12">
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono font-bold text-[#2448C8] bg-blue-100 px-2.5 py-0.5 rounded">
                  Padrões 1&quot; • 1,5&quot; • 3&quot;
                </span>
                <h3 className="text-lg font-extrabold text-[#0B132B] mt-2.5">Tubetes para Etiquetas Adesivas</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2">
                  Corte limpo sem rebarbas e estabilidade dimensional para rebobinadeiras e aplicadores de etiquetas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => applyPreset("tubete", 25.4, 2.5, 100, "branco")}
                className="mt-6 w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#2448C8] text-[#2448C8] hover:text-white border border-slate-300 text-xs font-bold transition"
              >
                Simular Tubete 1&quot; em 3D →
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono font-bold text-[#2448C8] bg-blue-100 px-2.5 py-0.5 rounded">
                  1&quot; • 1,5&quot; • 2&quot; • 3&quot;
                </span>
                <h3 className="text-lg font-extrabold text-[#0B132B] mt-2.5">Tubetes Rotulados com sua Marca</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2">
                  Tubetes rotulados com a marca do cliente, unindo resistência e apresentação comercial.
                </p>
              </div>
              <button
                type="button"
                onClick={() => applyPreset("tubete", 76.3, 4, 120, "rotulado")}
                className="mt-6 w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#2448C8] text-[#2448C8] hover:text-white border border-slate-300 text-xs font-bold transition"
              >
                Ver Rotulado no 3D →
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono font-bold text-[#2448C8] bg-blue-100 px-2.5 py-0.5 rounded">
                  Proteção Lateral
                </span>
                <h3 className="text-lg font-extrabold text-[#0B132B] mt-2.5">Arruelas de Papel</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2">
                  Arruelas de papel de alta resistência para bobinas, fitas adesivas, fita crepe e fitas em geral.
                </p>
              </div>
              <button
                type="button"
                onClick={() => applyPreset("arruela", 50.8, 15, 5, "kraft")}
                className="mt-6 w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#2448C8] text-[#2448C8] hover:text-white border border-slate-300 text-xs font-bold transition"
              >
                Simular Arruela em 3D →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Sobre, Missão, Visão e Valores */}
      <section id="sobre" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold text-[#2448C8] uppercase tracking-widest bg-blue-100/70 px-3.5 py-1 rounded-full">
                Sobre a D&amp;S Tubetes
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B]">
                Qualidade, precisão e sustentabilidade em cada pedido
              </h2>
              {EMPRESA_DADOS.sobre.map((paragraph) => (
                <p key={paragraph} className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-extrabold text-[#0B132B]">Missão</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{EMPRESA_DADOS.missao}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-extrabold text-[#0B132B]">Visão</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{EMPRESA_DADOS.visao}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {EMPRESA_DADOS.valores.map((item) => (
              <div key={item.titulo} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="font-bold text-[#0B132B] text-sm">{item.titulo}</h4>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contato e Formulário */}
      <section id="contato" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-3xl font-extrabold text-[#0B132B]">Fale com a D&amp;S Tubetes</h2>
            <p className="text-sm text-slate-600">{EMPRESA_DADOS.endereco}</p>
            <p className="text-sm font-bold text-[#0B132B]">Telefone / WhatsApp: {EMPRESA_DADOS.foneWhatsapp}</p>
            <p className="text-sm font-bold text-[#0B132B]">E-mail: {EMPRESA_DADOS.email}</p>
            <p className="text-sm font-bold text-[#0B132B]">Instagram: {EMPRESA_DADOS.instagram}</p>
          </div>

          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-lg">
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Seu Nome *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Empresa / Indústria *"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="E-mail Corporativo *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="Telefone / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <input
                type="text"
                placeholder="Quantidade Estimada & Cidade de Entrega (FOB)"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm"
              />

              <textarea
                rows={6}
                value={specsFieldValue}
                onChange={(e) => setCustomSpecs(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-4 font-mono text-xs"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="submit"
                  className="w-full py-3.5 px-5 bg-[#2448C8] hover:bg-[#1A369C] text-white font-bold rounded-xl text-sm transition"
                >
                  Enviar Cotação por E-mail
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppQuote}
                  className="w-full py-3.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition"
                >
                  Enviar via WhatsApp
                </button>
              </div>
            </form>

            {submitted && (
              <p className="mt-4 text-xs font-semibold text-emerald-700">
                Solicitação preparada. Se preferir, envie direto pelo botão do WhatsApp.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Rodapé */}
      <footer className="bg-[#0B132B] text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <LogoDS compact />
          <p>CNPJ: {EMPRESA_DADOS.cnpj} • {EMPRESA_DADOS.endereco}</p>
        </div>
      </footer>
    </div>
  );
}