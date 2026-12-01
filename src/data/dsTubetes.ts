export const REAL_AXES_MM: number[] = [
  16, 19, 20, 21, 22, 24, 25, 25.4, 25.6, 25.9, 26, 27, 28, 28.5, 29,
  30, 31, 31.5, 32, 32.4, 32.5, 33, 34, 35, 35.3, 36, 37, 37.5, 38,
  38.3, 38.5, 39, 39.5, 40, 41, 42, 42.2, 43, 43.3, 45, 46, 48, 49,
  49.5, 50, 50.8, 51, 54, 54.8, 55, 55.5, 56, 56.3, 57, 58, 59, 60,
  60.5, 62, 63.5, 64, 65, 65.5, 68, 70, 71, 72, 73, 73.8, 75, 76.3,
  76.4, 76.5, 76.8, 77, 78, 80, 82, 83, 86, 90, 94, 97, 100, 127, 130,
];

export type PieceType = "tubete" | "arruela";
export type FinishType = "kraft" | "semikraft" | "reciclado" | "branco" | "rotulado";

export const FINISH_LABELS: Record<FinishType, string> = {
  kraft: "Papel Kraft Natural",
  semikraft: "Papel Semi-Kraft",
  reciclado: "Papel Reciclado",
  branco: "Interno / Externo Branco",
  rotulado: "Rotulado com Logomarca do Cliente",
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