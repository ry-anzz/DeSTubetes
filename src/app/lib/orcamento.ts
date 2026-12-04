import { KG_POR_SACO } from "@/data/dsTubetes";

export type QuoteUnit = "kg" | "pc";

export interface QuoteItem {
  id: string;
  di: number;
  thickness: number;
  length: number;
  qty: number;
  unit: QuoteUnit;
}

/** 4.5 -> "4,5" */
export const fmt = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

const POLEGADAS: Record<number, string> = { 25.4: "1”", 38.1: "1,5”", 50.8: "2”", 76.2: "3”" };

export const diLabel = (di: number) => POLEGADAS[di] ?? `${fmt(di)}mm`;

export const qtyLabel = (i: Pick<QuoteItem, "qty" | "unit">) =>
  i.unit === "kg" ? `${fmt(i.qty)}kg` : `${fmt(i.qty)} ${i.qty === 1 ? "peça" : "peças"}`;

export const kgPorSaco = (di: number): number | undefined => KG_POR_SACO[di];

interface MsgParams {
  produto: string;
  acabamento: string;
  items: QuoteItem[];
  nome?: string;
  empresa?: string;
  cidade?: string;
  obs?: string;
}

/** Monta a mensagem no padrão pedido pela D&S (1 medida ou várias medidas). */
export function buildMessage({ produto, acabamento, items, nome, empresa, cidade, obs }: MsgParams): string {
  const groups = new Map<string, QuoteItem[]>();
  for (const it of items) {
    const key = `${it.di}|${it.thickness}`;
    groups.set(key, [...(groups.get(key) ?? []), it]);
  }

  const palavra = items.length === 1 ? "Medida" : "Medidas";
  const blocos = [...groups.values()].map((g) => {
    const head = `${palavra} de ${diLabel(g[0].di)} (Espessura: ${fmt(g[0].thickness)}mm)`;
    const linhas = g.map((i) => `• ${fmt(i.length)}mm - ${qtyLabel(i)}`);
    return [head, ...linhas].join("\n");
  });

  const extras: string[] = [];
  if (nome || empresa) extras.push(`Contato: ${nome || "Não informado"}${empresa ? ` - ${empresa}` : ""}`);
  if (cidade) extras.push(`Entrega (FOB): ${cidade}`);
  if (obs) extras.push(`Observações: ${obs}`);

  return [
    "Olá, equipe D&S Tubetes! Tudo bem? Gostaria de solicitar uma cotação:",
    "",
    `Produto: ${produto}`,
    `Acabamento: ${acabamento}`,
    "",
    blocos.join("\n\n"),
    ...(extras.length ? ["", ...extras] : []),
  ].join("\n");
}
