"use client";

import { useEffect, useRef, useState } from "react";
import { Leaf, Banknote, Layers, Save, FileDown, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BiyolojikGiris, BiyolojikSonuc } from "@/lib/types";
import { formatSayi, stresRenkBul } from "@/lib/calculations";
import { useScenarioStore } from "@/store/useScenarioStore";
import { toast } from "sonner";

interface BiologicalResultPanelProps {
  giris: BiyolojikGiris;
  sonuc: BiyolojikSonuc;
}

function AnimatedSayi({ hedef, ondalik = 0 }: { hedef: number; ondalik?: number }) {
  const [gosterilen, setGosterilen] = useState(0);
  const oncekiRef = useRef(0);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    const baslangic = oncekiRef.current;
    const fark = hedef - baslangic;
    const basZamani = performance.now();
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const adim = (simdi: number) => {
      const gecen = simdi - basZamani;
      const ilerleme = Math.min(gecen / 600, 1);
      const ease = 1 - Math.pow(1 - ilerleme, 3);
      setGosterilen(parseFloat((baslangic + fark * ease).toFixed(ondalik)));
      if (ilerleme < 1) animRef.current = requestAnimationFrame(adim);
      else oncekiRef.current = hedef;
    };
    animRef.current = requestAnimationFrame(adim);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [hedef, ondalik]);

  return (
    <span>
      {gosterilen.toLocaleString("tr-TR", {
        minimumFractionDigits: ondalik,
        maximumFractionDigits: ondalik,
      })}
    </span>
  );
}

function KapasiteHalkasi({ oran, renk }: { oran: number; renk: string }) {
  const r = 34;
  const cevre = 2 * Math.PI * r;
  const offset = cevre * (1 - Math.min(oran, 1));
  return (
    <div className="relative inline-flex items-center justify-center" aria-hidden="true">
      <svg width="84" height="84" viewBox="0 0 84 84" className="-rotate-90">
        <circle cx="42" cy="42" r={r} fill="none" stroke="currentColor"
          strokeWidth="7" className="text-border" />
        <circle cx="42" cy="42" r={r} fill="none" stroke={renk}
          strokeWidth="7" strokeLinecap="round"
          strokeDasharray={cevre} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.34,1.56,0.64,1), stroke 0.3s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-base font-bold leading-none" style={{ color: renk }}>
          {Math.round(oran * 100)}%
        </span>
      </div>
    </div>
  );
}

export function BiologicalResultPanel({ giris, sonuc }: BiologicalResultPanelProps) {
  const stresInfo = stresRenkBul(sonuc.stresOrani);
  const kapasiteRenk =
    sonuc.kapasiteKullanimOrani >= 0.90 ? "#15803D"
    : sonuc.kapasiteKullanimOrani >= 0.75 ? "#22C55E"
    : sonuc.kapasiteKullanimOrani >= 0.60 ? "#EAB308"
    : sonuc.kapasiteKullanimOrani >= 0.40 ? "#F97316"
    : "#EF4444";

  const [senaryoIsmi, setSenaryoIsmi] = useState("");
  const [parselAdi, setParselAdi] = useState("");
  const [pdfYukluyor, setPdfYukluyor] = useState(false);
  const { biyolojikSenaryoEkle, gecmisKayitEkle } = useScenarioStore();

  const stresKaybi = sonuc.tavanKapasite - sonuc.tahminiVerim;

  const pdfIndir = async () => {
    setPdfYukluyor(true);
    try {
      const { pdfRaporOlustur } = await import("@/lib/pdf");
      await pdfRaporOlustur({
        giris: {
          azot: giris.azot,
          ndvi: giris.mevcutNdvi,
          katsayi: giris.azotVerimlilik,
          bugdayFiyati: giris.bugdayFiyati,
          arazi: giris.arazi,
        },
        sonuc: {
          verim: sonuc.tahminiVerim,
          toplamUretim: sonuc.toplamUretim,
          gelir: sonuc.gelir,
          dekarGelir: sonuc.dekarGelir,
        },
        parselAdi,
        senaryoIsmi,
      });
      toast.success("PDF raporu indirildi");
    } catch {
      toast.error("PDF oluşturulamadı");
    } finally {
      setPdfYukluyor(false);
    }
  };

  const kaydet = () => {
    if (!senaryoIsmi.trim()) {
      toast.error("Lütfen bir senaryo adı girin");
      return;
    }
    biyolojikSenaryoEkle(senaryoIsmi, parselAdi, giris, sonuc);
    gecmisKayitEkle(
      parselAdi || senaryoIsmi,
      { azot: giris.azot, ndvi: giris.mevcutNdvi, katsayi: 0, bugdayFiyati: giris.bugdayFiyati, arazi: giris.arazi },
      { verim: sonuc.tahminiVerim, toplamUretim: sonuc.toplamUretim, gelir: sonuc.gelir, dekarGelir: sonuc.dekarGelir },
    );
    toast.success(`"${senaryoIsmi}" senaryosu kaydedildi`);
    setSenaryoIsmi("");
    setParselAdi("");
  };

  return (
    <Card className="wheat-card h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle
            className="text-base font-semibold text-foreground flex items-center gap-2"
            style={{ fontFamily: "inherit" }}
          >
            <Leaf className="h-4 w-4 text-primary" aria-hidden="true" />
            Biyolojik Model Sonucu
          </CardTitle>
          <Badge
            variant="outline"
            style={{ borderColor: stresInfo.renk, color: stresInfo.renk }}
            className="text-xs"
          >
            {stresInfo.etiket}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Üçlü metrik */}
        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col items-center rounded-xl bg-primary/5 border border-primary/20 px-2 py-3 gap-1">
            <span className="text-xs text-muted-foreground text-center leading-tight">Tavan Kapasite</span>
            <span className="text-2xl font-extrabold text-primary leading-none">
              <AnimatedSayi hedef={sonuc.tavanKapasite} ondalik={0} />
            </span>
            <span className="text-xs text-muted-foreground">kg/dek</span>
          </div>

          <div className="flex flex-col items-center rounded-xl bg-secondary/50 px-2 py-2 gap-0.5">
            <span className="text-xs text-muted-foreground text-center leading-tight">Kap. Kullanımı</span>
            <KapasiteHalkasi oran={sonuc.kapasiteKullanimOrani} renk={kapasiteRenk} />
          </div>

          <div className="flex flex-col items-center rounded-xl bg-secondary/50 px-2 py-3 gap-1">
            <span className="text-xs text-muted-foreground text-center leading-tight">Tahmini Verim</span>
            <span className="text-2xl font-extrabold text-foreground leading-none">
              <AnimatedSayi hedef={sonuc.tahminiVerim} ondalik={0} />
            </span>
            <span className="text-xs text-muted-foreground">kg/dek</span>
          </div>
        </div>

        {/* Kapasite dolum çubuğu */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              Gerçekleşen:{" "}
              <span className="font-semibold text-foreground">
                {formatSayi(sonuc.tahminiVerim, 0)} kg/dek
              </span>
            </span>
            <span>
              Stres Kaybı:{" "}
              <span className="font-semibold" style={{ color: stresInfo.renk }}>
                {formatSayi(stresKaybi, 0)} kg/dek
              </span>
            </span>
          </div>
          <div className="h-3 rounded-full overflow-hidden bg-muted flex" aria-hidden="true">
            <div
              className="h-full transition-all duration-500"
              style={{ width: `${sonuc.kapasiteKullanimOrani * 100}%`, backgroundColor: kapasiteRenk }}
            />
            <div
              className="h-full transition-all duration-500"
              style={{ width: `${(1 - sonuc.kapasiteKullanimOrani) * 100}%`, backgroundColor: "#FCA5A5" }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Tavan: {formatSayi(sonuc.tavanKapasite, 0)} kg/dek
          </p>
        </div>

        <Separator />

        {/* Ekonomik metrikler */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-secondary/50 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-xs font-medium">Toplam Üretim</span>
            </div>
            <div className="text-xl font-bold text-foreground">
              <AnimatedSayi hedef={sonuc.toplamUretim} ondalik={0} />
            </div>
            <div className="text-xs text-muted-foreground">{giris.arazi} dekar için kg</div>
          </div>

          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/20 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
              <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-xs font-medium">Toplam Gelir</span>
            </div>
            <div className="text-xl font-bold text-amber-700 dark:text-amber-400">
              ₺<AnimatedSayi hedef={sonuc.gelir} ondalik={0} />
            </div>
            <div className="text-xs text-amber-600 dark:text-amber-500">{giris.bugdayFiyati} TL/kg</div>
          </div>
        </div>

        {/* Formül özeti */}
        <div className="rounded-lg bg-muted/60 p-3 text-center">
          <p className="text-xs text-muted-foreground font-mono leading-relaxed">
            ({giris.azot} ÷ {giris.azotVerimlilik}) × 100 × ({giris.mevcutNdvi.toFixed(2)} ÷{" "}
            {giris.idealNdvi.toFixed(2)}) ={" "}
            <span className="font-bold text-foreground">{formatSayi(sonuc.tahminiVerim, 0)} kg/dek</span>
          </p>
        </div>

        <Separator />

        {/* Senaryo kaydetme */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Senaryo Kaydet
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Senaryo adı *"
              value={senaryoIsmi}
              onChange={(e) => setSenaryoIsmi(e.target.value)}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Senaryo adı"
            />
            <input
              type="text"
              placeholder="Parsel adı"
              value={parselAdi}
              onChange={(e) => setParselAdi(e.target.value)}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Parsel adı"
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={kaydet} className="flex-1 cursor-pointer gap-2" variant="default">
              <Save className="h-4 w-4" aria-hidden="true" />
              Kaydet
              <ChevronRight className="h-4 w-4 ml-auto" aria-hidden="true" />
            </Button>
            <Button
              onClick={pdfIndir}
              disabled={pdfYukluyor}
              variant="outline"
              className="gap-1.5 cursor-pointer border-primary/30 text-primary hover:bg-primary/5"
              aria-label="PDF raporu indir"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              {pdfYukluyor ? "..." : "PDF"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
