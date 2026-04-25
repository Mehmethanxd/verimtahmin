export interface HesaplamaDegerleri {
  azot: number;
  ndvi: number;
  katsayi: number;
}

export interface HesaplamaGiris extends HesaplamaDegerleri {
  bugdayFiyati: number;
  arazi: number;
}

export interface HesaplaSonuc {
  verim: number;
  toplamUretim: number;
  gelir: number;
  dekarGelir: number;
}

// --- Biyolojik Model ---
export interface BiyolojikGiris {
  azot: number;           // kg/dekar
  mevcutNdvi: number;     // 0-1
  idealNdvi: number;      // varsayılan 0.85
  azotVerimlilik: number; // kg N → kg dane oranı, varsayılan 4
  bugdayFiyati: number;
  arazi: number;
}

export interface BiyolojikSonuc {
  tavanKapasite: number;        // kg/dekar
  kapasiteKullanimOrani: number; // 0-1
  tahminiVerim: number;         // kg/dekar
  stresOrani: number;           // 0-1
  toplamUretim: number;
  gelir: number;
  dekarGelir: number;
}

export interface ModelKarsilastirma {
  biyolojik: BiyolojikSonuc;
  katsayiBazli: number;         // kg/dekar
  fark: number;                 // mutlak fark kg/dekar
  uyumYuzdesi: number;          // % (100'e yakın = iyi uyum)
}

// --- Ortak ---
export type ModelTipi = "katsayi" | "biyolojik" | "karsilastirma";

export interface Senaryo {
  id: string;
  isim: string;
  tarih: string;
  parselAdi?: string;
  model: ModelTipi;
  giris: HesaplamaGiris;
  sonuc: HesaplaSonuc;
  biyolojikGiris?: BiyolojikGiris;
  biyolojikSonuc?: BiyolojikSonuc;
}

export interface GecmisKayit extends Senaryo {
  notlar?: string;
}

export type NdviDurum = "kritik" | "dusuk" | "orta" | "iyi" | "mukemmel" | "olagandisi";
