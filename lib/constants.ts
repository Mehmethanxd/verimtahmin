import { HesaplamaGiris } from "./types";

export const VARSAYILAN_DEGERLER: HesaplamaGiris = {
  azot: 27.53,
  ndvi: 0.87,
  katsayi: 29.2,
  bugdayFiyati: 12.5,
  arazi: 10,
};

export const AZOT_ARALIK = { min: 5, max: 50, adim: 0.5 };
export const NDVI_ARALIK = { min: 0.3, max: 1.0, adim: 0.01 };
export const KATSAYI_ARALIK = { min: 15, max: 40, adim: 0.1 };
export const FIYAT_ARALIK = { min: 1, max: 50, adim: 0.5 };
export const ARAZI_ARALIK = { min: 1, max: 5000, adim: 1 };

export const HEDEF_VERIM = 700; // kg/dekar

export const NDVI_RENK_ARALIKLARI = [
  { maks: 0.4, durum: "kritik" as const, renk: "#EF4444", etiket: "Kritik" },
  { maks: 0.55, durum: "dusuk" as const, renk: "#F97316", etiket: "Düşük" },
  { maks: 0.65, durum: "orta" as const, renk: "#EAB308", etiket: "Orta" },
  { maks: 0.75, durum: "iyi" as const, renk: "#84CC16", etiket: "İyi" },
  { maks: 0.9, durum: "mukemmel" as const, renk: "#22C55E", etiket: "Mükemmel" },
  { maks: 1.01, durum: "olagandisi" as const, renk: "#15803D", etiket: "Olağandışı" },
];

export const HASSASIYET_NOKTA_SAYISI = 20;

// Biyolojik model sabitleri
export const IDEAL_NDVI = 0.85;                // FAO/agronomik referans
export const AZOT_VERIMLILIK_VARSAYILAN = 4;   // 4 kg N → 100 kg dane
export const IDEAL_NDVI_ARALIK = { min: 0.75, max: 0.95, adim: 0.01 };
export const AZOT_VERIMLILIK_ARALIK = { min: 3.0, max: 5.0, adim: 0.1 };

export const VARSAYILAN_BIYOLOJIK = {
  azot: 25.49,
  mevcutNdvi: 0.75,
  idealNdvi: IDEAL_NDVI,
  azotVerimlilik: AZOT_VERIMLILIK_VARSAYILAN,
  bugdayFiyati: 12.5,
  arazi: 10,
};

export const STRES_RENK_ARALIKLARI = [
  { maks: 0.10, etiket: "Mükemmel", renk: "#15803D" },
  { maks: 0.20, etiket: "İyi",       renk: "#22C55E" },
  { maks: 0.35, etiket: "Orta Stres", renk: "#EAB308" },
  { maks: 0.50, etiket: "Yüksek Stres", renk: "#F97316" },
  { maks: 1.01, etiket: "Kritik Stres", renk: "#EF4444" },
];
