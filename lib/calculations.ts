import { HesaplamaGiris, HesaplaSonuc, NdviDurum, BiyolojikGiris, BiyolojikSonuc, ModelKarsilastirma } from "./types";
import { NDVI_RENK_ARALIKLARI, HASSASIYET_NOKTA_SAYISI, AZOT_ARALIK, NDVI_ARALIK, KATSAYI_ARALIK, STRES_RENK_ARALIKLARI } from "./constants";

export function verimHesapla(giris: HesaplamaGiris): HesaplaSonuc {
  const { azot, ndvi, katsayi, bugdayFiyati, arazi } = giris;
  const verim = katsayi * ndvi * azot;
  const toplamUretim = verim * arazi;
  const gelir = toplamUretim * bugdayFiyati;
  const dekarGelir = verim * bugdayFiyati;

  return { verim, toplamUretim, gelir, dekarGelir };
}

export function katsayiHesapla(hedefVerim: number, ndvi: number, azot: number): number {
  if (ndvi <= 0 || azot <= 0) return 0;
  return hedefVerim / (ndvi * azot);
}

// Ters hesaplama: hedef verim için gereken azot
export function gerekliAzotHesapla(hedefVerim: number, ndvi: number, katsayi: number): number {
  if (ndvi <= 0 || katsayi <= 0) return 0;
  return hedefVerim / (katsayi * ndvi);
}

export function ndviDurumBul(ndvi: number): { durum: NdviDurum; renk: string; etiket: string } {
  const aralik = NDVI_RENK_ARALIKLARI.find((r) => ndvi < r.maks);
  return aralik ?? NDVI_RENK_ARALIKLARI[NDVI_RENK_ARALIKLARI.length - 1];
}

export function ndviRenkInterpolasyon(ndvi: number): string {
  if (ndvi < 0.4) return "#EF4444";
  if (ndvi < 0.55) return "#F97316";
  if (ndvi < 0.65) return "#EAB308";
  if (ndvi < 0.75) return "#84CC16";
  if (ndvi < 0.9) return "#22C55E";
  return "#15803D";
}

export interface HassasiyetNokta {
  deger: number;
  azotVerim?: number;
  ndviVerim?: number;
  katsayiVerim?: number;
}

export function hassasiyetVerisiOlustur(giris: HesaplamaGiris): HassasiyetNokta[] {
  const noktalar: HassasiyetNokta[] = [];

  for (let i = 0; i <= HASSASIYET_NOKTA_SAYISI; i++) {
    const t = i / HASSASIYET_NOKTA_SAYISI;

    const azotDeger = AZOT_ARALIK.min + t * (AZOT_ARALIK.max - AZOT_ARALIK.min);
    const ndviDeger = NDVI_ARALIK.min + t * (NDVI_ARALIK.max - NDVI_ARALIK.min);
    const katsayiDeger = KATSAYI_ARALIK.min + t * (KATSAYI_ARALIK.max - KATSAYI_ARALIK.min);

    // Azot ekseninde normalize edilmiş değer (0-50 arası)
    noktalar.push({
      deger: azotDeger,
      azotVerim: katsayiDeger * giris.ndvi * azotDeger,
      ndviVerim: giris.katsayi * ndviDeger * giris.azot,
      katsayiVerim: katsayiDeger * giris.ndvi * giris.azot,
    });
  }

  return noktalar;
}

export function yuzdeHesapla(verim: number, hedef: number): number {
  return Math.min(Math.round((verim / hedef) * 100), 150);
}

export function formatSayi(sayi: number, ondalik = 1): string {
  return sayi.toLocaleString("tr-TR", {
    minimumFractionDigits: ondalik,
    maximumFractionDigits: ondalik,
  });
}

export function formatPara(sayi: number): string {
  return sayi.toLocaleString("tr-TR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

// ─── Biyolojik Tavan Kapasite Modeli ───────────────────────────────────────

export function biyolojikVerimHesapla(giris: BiyolojikGiris): BiyolojikSonuc {
  const { azot, mevcutNdvi, idealNdvi, azotVerimlilik, bugdayFiyati, arazi } = giris;

  // Adım 1: Tavan Kapasite — her azotVerimlilik kg azot → 100 kg dane
  const tavanKapasite = (azot / azotVerimlilik) * 100;

  // Adım 2: Kapasite kullanım oranı (0-1)
  const kapasiteKullanimOrani = Math.min(mevcutNdvi / idealNdvi, 1);

  // Adım 3: Gerçekleşen tahmini verim
  const tahminiVerim = tavanKapasite * kapasiteKullanimOrani;

  // Stres: 0 = stressiz, 1 = tamamen stresli
  const stresOrani = 1 - kapasiteKullanimOrani;

  const toplamUretim = tahminiVerim * arazi;
  const gelir = toplamUretim * bugdayFiyati;
  const dekarGelir = tahminiVerim * bugdayFiyati;

  return { tavanKapasite, kapasiteKullanimOrani, tahminiVerim, stresOrani, toplamUretim, gelir, dekarGelir };
}

export function modelKarsilastir(
  azot: number,
  ndvi: number,
  katsayi: number,
  biyolojikSonuc: BiyolojikSonuc
): ModelKarsilastirma {
  const katsayiBazli = katsayi * ndvi * azot;
  const fark = Math.abs(biyolojikSonuc.tahminiVerim - katsayiBazli);
  const baz = Math.max(biyolojikSonuc.tahminiVerim, katsayiBazli);
  const uyumYuzdesi = baz > 0 ? (1 - fark / baz) * 100 : 100;

  return { biyolojik: biyolojikSonuc, katsayiBazli, fark, uyumYuzdesi };
}

export function stresRenkBul(stresOrani: number): { etiket: string; renk: string } {
  const aralik = STRES_RENK_ARALIKLARI.find((r) => stresOrani < r.maks);
  return aralik ?? STRES_RENK_ARALIKLARI[STRES_RENK_ARALIKLARI.length - 1];
}

export function kapasiteGrafigiBul(sonuc: BiyolojikSonuc) {
  return [
    { isim: "Gerçekleşen Verim", deger: Math.round(sonuc.tahminiVerim), renk: "#15803D" },
    { isim: "Stres Kaybı", deger: Math.round(sonuc.tavanKapasite - sonuc.tahminiVerim), renk: "#FCA5A5" },
  ];
}
