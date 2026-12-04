export const REAL_AXES_MM: number[] = [
  16, 19, 20, 21, 22, 24, 25, 25.4, 25.6, 25.9, 26, 27, 28, 28.5, 29,
  30, 31, 31.5, 32, 32.4, 32.5, 33, 34, 35, 35.3, 36, 37, 37.5, 38.1,  38.3, 38.5, 39, 39.5, 40, 41, 42, 42.2, 43, 43.3, 45, 46, 48, 49,
  49.5, 50, 50.8, 51, 54, 54.8, 55, 55.5, 56, 56.3, 57, 58, 59, 60,
  60.5, 62, 63.5, 64, 65, 65.5, 68, 70, 71, 72, 73, 73.8, 75, 76.2,
  76.4, 76.5, 76.8, 77, 78, 80, 82, 83, 86, 90, 94, 97, 100, 127, 130,
];

export type PieceType = "tubete" | "arruela";
export type FinishType = "kraft" | "semikraft" | "reciclado" | "internoBranco" | "externoBranco" | "rotulado" | "rotuladoInterno";

export const FINISH_LABELS: Record<FinishType, string> = {
  kraft: "Papel Kraft Natural",
  semikraft: "Papel Semi-Kraft",
  reciclado: "Papel Reciclado",
  internoBranco: "Interno Branco",
  externoBranco: "Externo Branco",
  rotulado: "Rotulado Externo (Logomarca do Cliente)",
  rotuladoInterno: "Rotulado Interno (Logomarca do Cliente)",
};

export const EMPRESA_DADOS = {
  cnpj: "33.461.438/0001-26",
  foneWhatsapp: "(11) 4106-2705",
  waLink: "https://wa.me/551141062705",
  email: "destubetes@gmail.com",
  instagram: "@destubetes",
  instagramUrl: "https://instagram.com/destubetes",
  endereco: "Av. Gameleira Branca, 601 - Jardim Brasilia, São Paulo - SP, 03585-000",
  sobre: [
    "Fundada em 2019 e localizada no bairro Jardim Brasília, em São Paulo (SP), a D&S Tubetes é especialista na fabricação e venda no atacado de tubetes e arruelas de papel de alta resistência e acabamento impecável.",
    "Atendemos fabricantes e indústrias com soluções sob medida para etiquetas adesivas, rótulos, fitas adesivas, fita crepe e fitas em geral. Produzimos em papel Kraft, semi-kraft e reciclado, com opções de interno ou externo branco e tubetes rotulados com a marca do cliente, sempre com corte limpo e encaixe preciso.",
    "Abastecemos empresas em todo o Brasil, com despacho ágil por meio de transportadoras na modalidade FOB para que o pedido chegue com segurança e no prazo.",
  ],
  missao:
    "Fabricar tubetes e arruelas de papel com qualidade, precisão e sustentabilidade para impulsionar a produção de nossos clientes em todo o Brasil.",
  visao:
    "Ser referência nacional no fornecimento de tubetes e arruelas, reconhecida pela excelência dos produtos, agilidade e parcerias duradouras.",
  valores: [
    {
      titulo: "Compromisso e integridade",
      texto: "Honramos nossa palavra e cumprimos rigorosamente nossas obrigações com colaboradores, clientes e fornecedores.",
    },
    {
      titulo: "Pessoas em primeiro lugar",
      texto: "Respeito, valorização e um ambiente acolhedor em que a nossa equipe se sente em casa.",
    },
    {
      titulo: "Excelência no atendimento",
      texto: "Foco total na melhor experiência e assistência ágil ao cliente em qualquer necessidade.",
    },
    {
      titulo: "Qualidade e precisão",
      texto: "Cuidado em cada detalhe para garantir eficiência na sua linha de produção.",
    },
    {
      titulo: "Sustentabilidade",
      texto: "Compromisso real com materiais 100% recicláveis.",
    },
  ],
};

/** Nome curto do acabamento usado na mensagem de orçamento */
export const FINISH_SHORT: Record<FinishType, string> = {
  kraft: "Kraft",
  semikraft: "Semi-Kraft",
  reciclado: "Reciclado",
  internoBranco: "Interno Branco",
  externoBranco: "Externo Branco",
  rotulado: "Rotulado Externo",
  rotuladoInterno: "Rotulado Interno",
};

export interface PadraoRapido {
  label: string;
  di: number;
  espessura: number;
  comprimento: number;
}

/** Medidas padrão: diâmetro x espessura x comprimento (mm) */
export const PADROES_RAPIDOS: PadraoRapido[] = [
  { label: '1" (25,4)', di: 25.4, espessura: 2, comprimento: 105 },
  { label: '1,5" (38,1)', di: 38.1, espessura: 2, comprimento: 60 },
  { label: '3" (76,2)', di: 76.2, espessura: 2, comprimento: 105 },
];

/** Corte mínimo de fábrica (mm) */
export const CORTE_MINIMO_MM = 10;

/**
 * Limite de espessura do tubete.
 * 3" (76,2) até 5,5 mm; 1" (25,4) e 1,5" (38,1) até 4,5 mm.
 * Para os demais eixos assume-se a mesma faixa: até 50,8 mm -> 4,5; acima -> 5,5.
 */
export function espessuraMaxima(di: number): number {
  return di < 60 ? 4.5 : 5.5;
}
export const ESPESSURA_MAX_ARRUELA = 15;

/** Kg por saco (pode variar conforme a espessura do tubete) */
export const KG_POR_SACO: Record<number, number> = {
  25.4: 15,
  38.1: 12,
  76.2: 10,
};

export const FABRICA_TOPICOS = [
  {
    titulo: "Papéis e Acabamentos",
    texto:
      "Trabalhamos com papel Kraft, Semi-Kraft e Reciclado, com opções de interno ou externo branco. Cada tubete sai da fábrica com corte limpo e encaixe preciso para a sua linha.",
    itens: ["Papel Kraft Natural", "Semi-Kraft e Reciclado", "Interno Branco ou Externo Branco"],
    foto: "/fotos/fabrica-papeis.jpg",
  },
  {
    titulo: "Tubetes Rotulados Personalizados",
    texto:
      'Impressão com a logomarca da sua empresa nos padrões 1", 1,5", 2", 3" e medidas especiais, para valorizar o produto final do seu cliente.',
    itens: ['Padrões 1", 1,5", 2" e 3"', "Medidas especiais sob consulta", "Logomarca da sua empresa"],
    foto: "/fotos/fabrica-rotulados.jpg",
  },
  {
    titulo: "Logística Nacional FOB",
    texto:
      "Despacho ágil via transportadoras para indústrias de todo o Brasil, com segurança e pontualidade na entrega do seu pedido.",
    itens: ["Modalidade FOB", "Envio para todo o Brasil", "Via transportadoras"],
    foto: "/fotos/fabrica-logistica.jpg",
  },
];

export type PresetSimulador = [PieceType, number, number, number, FinishType];

export const CATALOGO_APLICACOES: {
  titulo: string;
  badge: string;
  texto: string;
  foto: string;
  btn: string;
  preset: PresetSimulador;
}[] = [
  {
    titulo: "Etiquetas Adesivas",
    badge: 'Padrões 1" • 1,5" • 3"',
    texto: "Corte limpo sem rebarbas e estabilidade dimensional para impressoras térmicas, rebobinadeiras e aplicadores automáticos.",
    foto: "/fotos/aplicacao-etiquetas.jpg",
    btn: 'Simular tubete 1" →',
    preset: ["tubete", 25.4, 2, 105, "externoBranco"],
  },
  {
    titulo: "Rótulos Industriais",
    badge: "Alta precisão • BOPP / Papel",
    texto: "Alta resistência à compressão para bobinas de rótulos autoadesivos e mangas termoencolhíveis.",
    foto: "/fotos/aplicacao-rotulos.jpg",
    btn: 'Simular tubete 3" →',
    preset: ["tubete", 76.2, 4.5, 105, "kraft"],
  },
  {
    titulo: "Fitas Adesivas e Fita Crepe",
    badge: "Cortes estreitos e padrão",
    texto: "Núcleos rígidos com excelente aderência para fitas de empacotamento, fita crepe, dupla-face e fitas técnicas.",
    foto: "/fotos/aplicacao-fitas.jpg",
    btn: "Simular tubete p/ fitas →",
    preset: ["tubete", 76.2, 3.5, 48, "kraft"],
  },
  {
    titulo: "Tubetes Rotulados",
    badge: 'Padrões 1" • 1,5" • 2" • 3"',
    texto: "Tubetes personalizados com a logomarca da sua empresa e acabamento impecável.",
    foto: "/fotos/aplicacao-rotulados.jpg",
    btn: "Ver rotulado no 3D →",
    preset: ["tubete", 76.2, 4, 105, "rotulado"],
  },
  {
    titulo: "Arruelas de Papel",
    badge: "Proteção lateral e flanges",
    texto: "Discos e arruelas sob medida para proteção lateral de bobinas, montagem de carretéis e separação de cargas.",
    foto: "/fotos/aplicacao-arruelas.jpg",
    btn: "Simular arruela em 3D →",
    preset: ["arruela", 50.8, 15, 10, "kraft"],
  },
];
