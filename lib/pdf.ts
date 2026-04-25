import jsPDF from "jspdf";
import { HesaplamaGiris, HesaplaSonuc } from "./types";
import { ndviDurumBul, formatSayi, formatPara, yuzdeHesapla } from "./calculations";
import { HEDEF_VERIM } from "./constants";
import { HavaDurumu, TarimRisk, ruzgarYonuHarfi } from "./weather";

interface PdfSecenekleri {
  giris: HesaplamaGiris;
  sonuc: HesaplaSonuc;
  parselAdi?: string;
  senaryoIsmi?: string;
  hava?: HavaDurumu | null;
  tarimRisk?: TarimRisk | null;
}

// Türkçe karakter dönüşümü (jsPDF standart font latin desteği için)
function tr(metin: string): string {
  return metin
    .replace(/ğ/g, "g").replace(/Ğ/g, "G")
    .replace(/ü/g, "u").replace(/Ü/g, "U")
    .replace(/ş/g, "s").replace(/Ş/g, "S")
    .replace(/ı/g, "i").replace(/İ/g, "I")
    .replace(/ö/g, "o").replace(/Ö/g, "O")
    .replace(/ç/g, "c").replace(/Ç/g, "C");
}

export async function pdfRaporOlustur(secenekler: PdfSecenekleri): Promise<void> {
  const { giris, sonuc, parselAdi, senaryoIsmi, hava, tarimRisk } = secenekler;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const SAYFA_GEN = 210;
  const KENAR_BOY = 18;
  const IC_GEN = SAYFA_GEN - KENAR_BOY * 2;
  const YESIL = [21, 128, 61] as const;
  const SARI = [202, 138, 4] as const;
  const KOYU = [20, 83, 45] as const;
  const ACIK_YESIL = [240, 253, 244] as const;
  let y = 0;

  // --- HEADER ---
  doc.setFillColor(...YESIL);
  doc.rect(0, 0, SAYFA_GEN, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(tr("Bugday Verim Tahmin Raporu"), KENAR_BOY, 16);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const tarihStr = new Date().toLocaleDateString("tr-TR", {
    day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
  });
  doc.text(tr(tarihStr), KENAR_BOY, 24);

  if (parselAdi) {
    doc.text(tr(`Parsel: ${parselAdi}`), KENAR_BOY, 30);
  }
  if (senaryoIsmi) {
    doc.text(tr(`Senaryo: ${senaryoIsmi}`), SAYFA_GEN - KENAR_BOY - 60, 24);
  }

  y = 48;

  // --- FONKSİYON YARDIMCILARI ---
  const bolumBasligi = (baslik: string) => {
    doc.setFillColor(...YESIL);
    doc.rect(KENAR_BOY, y, IC_GEN, 7, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(tr(baslik), KENAR_BOY + 3, y + 5);
    y += 11;
    doc.setTextColor(...KOYU);
  };

  const satirYaz = (etiket: string, deger: string, vurgu = false) => {
    doc.setFontSize(9);
    doc.setFont("helvetica", vurgu ? "bold" : "normal");
    doc.setTextColor(75, 124, 90);
    doc.text(tr(etiket + ":"), KENAR_BOY + 3, y);
    doc.setTextColor(...KOYU);
    doc.text(tr(deger), KENAR_BOY + 55, y);
    y += 6;
  };

  const ikiliSatir = (sol: [string, string], sag: [string, string]) => {
    doc.setFontSize(9);
    doc.setTextColor(75, 124, 90);
    doc.text(tr(sol[0] + ":"), KENAR_BOY + 3, y);
    doc.setTextColor(...KOYU);
    doc.text(tr(sol[1]), KENAR_BOY + 45, y);
    doc.setTextColor(75, 124, 90);
    doc.text(tr(sag[0] + ":"), KENAR_BOY + 93, y);
    doc.setTextColor(...KOYU);
    doc.text(tr(sag[1]), KENAR_BOY + 133, y);
    y += 6;
  };

  const bosluk = (mm = 4) => { y += mm; };

  const sayfaKontrol = (gerekli = 30) => {
    if (y + gerekli > 275) {
      doc.addPage();
      y = 18;
    }
  };

  // --- MODEL BİLGİSİ ---
  doc.setFillColor(...ACIK_YESIL);
  doc.roundedRect(KENAR_BOY, y, IC_GEN, 10, 2, 2, "F");
  doc.setTextColor(...KOYU);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(
    tr(`Model: Verim (kg/dek) = K x NDVI x N  =>  ${giris.katsayi.toFixed(1)} x ${giris.ndvi.toFixed(2)} x ${giris.azot.toFixed(1)} = ${formatSayi(sonuc.verim, 1)} kg/dek`),
    KENAR_BOY + 3, y + 6.5
  );
  y += 15;

  // --- GİRİŞ DEĞİŞKENLERİ ---
  bolumBasligi("Giris Degiskenleri");
  const ndviDurum = ndviDurumBul(giris.ndvi);
  ikiliSatir(
    ["Azot Miktari", `${giris.azot.toFixed(1)} kg/dek`],
    ["NDVI Degeri", `${giris.ndvi.toFixed(2)} (${tr(ndviDurum.etiket)})`]
  );
  ikiliSatir(
    ["Donusum Katsayisi", `${giris.katsayi.toFixed(1)}`],
    ["Arazi Buyuklugu", `${giris.arazi} dekar`]
  );
  ikiliSatir(
    ["Bugday Fiyati", `${giris.bugdayFiyati} TL/kg`],
    ["", ""]
  );
  bosluk();

  // --- SONUÇLAR ---
  sayfaKontrol(40);
  bolumBasligi("Tahmin Sonuclari");

  const yuzde = yuzdeHesapla(sonuc.verim, HEDEF_VERIM);

  // Büyük verim kutusu
  doc.setFillColor(21, 128, 61, 15);
  doc.setDrawColor(...YESIL);
  doc.roundedRect(KENAR_BOY, y, IC_GEN / 2 - 3, 22, 3, 3, "FD");
  doc.setTextColor(...YESIL);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text(tr(`${formatSayi(sonuc.verim, 1)}`), KENAR_BOY + (IC_GEN / 2 - 3) / 2, y + 13, { align: "center" });
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(75, 124, 90);
  doc.text("kg/dekar", KENAR_BOY + (IC_GEN / 2 - 3) / 2, y + 19, { align: "center" });

  // Yüzde kutusu
  const yuzdeRenk: [number, number, number] = yuzde >= 100 ? [21, 128, 61] : yuzde >= 75 ? [202, 138, 4] : [220, 38, 38];
  doc.setFillColor(yuzdeRenk[0], yuzdeRenk[1], yuzdeRenk[2]);
  doc.setDrawColor(...yuzdeRenk);
  doc.roundedRect(KENAR_BOY + IC_GEN / 2 + 3, y, IC_GEN / 2 - 3, 22, 3, 3, "FD");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text(`%${yuzde}`, KENAR_BOY + IC_GEN / 2 + 3 + (IC_GEN / 2 - 3) / 2, y + 13, { align: "center" });
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(tr(`Hedef: ${HEDEF_VERIM} kg/dek`), KENAR_BOY + IC_GEN / 2 + 3 + (IC_GEN / 2 - 3) / 2, y + 19, { align: "center" });
  y += 27;

  doc.setTextColor(...KOYU);
  ikiliSatir(
    ["Toplam Uretim", `${formatPara(sonuc.toplamUretim)} kg (${giris.arazi} dek)`],
    ["Dekar Geliri", `${formatPara(sonuc.dekarGelir)} TL/dek`]
  );
  ikiliSatir(
    ["Toplam Gelir", `${formatPara(sonuc.gelir)} TL`],
    ["Hedef Durumu", yuzde >= 100 ? tr("Hedef asildi!") : tr(`${HEDEF_VERIM - sonuc.verim > 0 ? formatSayi(HEDEF_VERIM - sonuc.verim, 0) : 0} kg/dek eksik`)]
  );
  bosluk();

  // --- HAVA DURUMU ---
  if (hava) {
    sayfaKontrol(45);
    bolumBasligi(`Hava Durumu — ${hava.sehir}, ${hava.ulke}`);
    ikiliSatir(
      ["Sicaklik", `${hava.sicaklik}°C (Hissedilen: ${hava.hissedilen}°C)`],
      ["Nem", `${hava.nem}%`]
    );
    ikiliSatir(
      ["Ruzgar", `${hava.ruzgarHizi} m/s ${ruzgarYonuHarfi(hava.ruzgarYon)}`],
      ["Bulutsuluk", `${hava.bulutsuluk}%`]
    );
    ikiliSatir(
      ["Gunes Dogus/Batis", `${hava.gunes} / ${hava.batis}`],
      ["Gorunum", `${(hava.gorununum / 1000).toFixed(1)} km`]
    );

    if (tarimRisk) {
      bosluk(2);
      const riskEtiket = (s: string) => ({ yok: "Yok", dusuk: "Dusuk", orta: "Orta", yuksek: "Yuksek" }[s] ?? s);
      ikiliSatir(
        ["Don Riski", riskEtiket(tarimRisk.donRiski)],
        ["Kuraklik", riskEtiket(tarimRisk.kuraklık)]
      );
      satirYaz("Tarimsal Tavsiye", tarimRisk.tavsiye);
    }
    bosluk();
  }

  // --- ALT BİLGİ ---
  sayfaKontrol(20);
  doc.setFillColor(...YESIL);
  doc.rect(0, 285, SAYFA_GEN, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.text(
    tr("Bugday Verim Tahmin Araci — Bilimsel model: K x NDVI x N — Hesaplamalar referans amaclidir."),
    SAYFA_GEN / 2, 292, { align: "center" }
  );

  // Sayfa numarası
  const sayfaSayisi = doc.getNumberOfPages();
  for (let i = 1; i <= sayfaSayisi; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(200, 200, 200);
    doc.text(`Sayfa ${i} / ${sayfaSayisi}`, SAYFA_GEN - KENAR_BOY, 291);
  }

  const dosyaAdi = `verim-raporu-${parselAdi ? parselAdi.replace(/\s+/g, "-") : "hesap"}-${Date.now()}.pdf`;
  doc.save(dosyaAdi);
}
