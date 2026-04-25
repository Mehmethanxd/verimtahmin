"use client";

import { useEffect, useRef, useState } from "react";
import { TrendingUp, Banknote, Layers, Target, Save, ChevronRight, FileDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { HesaplamaGiris, HesaplaSonuc } from "@/lib/types";
import { HEDEF_VERIM } from "@/lib/constants";
import { yuzdeHesapla, formatSayi, formatPara } from "@/lib/calculations";
import { useScenarioStore } from "@/store/useScenarioStore";
import { HavaDurumu, TarimRisk } from "@/lib/weather";
import { toast } from "sonner";

interface ResultPanelProps {
  giris: HesaplamaGiris;
  sonuc: HesaplaSonuc;
  hava?: HavaDurumu | null;
  tarimRisk?: TarimRisk | null;
}

function AnimatedSayi({ hedef, ondalik = 1 }: { hedef: number; ondalik?: number }) {
  const [gosterilen, setGosterilen] = useState(0);
  const oncekiRef = useRef(0);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    const baslangic = oncekiRef.current;
    const fark = hedef - baslangic;
    const sure = 600;
    const basZamani = performance.now();

    if (animRef.current) cancelAnimationFrame(animRef.current);

    const adim = (simdi: number) => {
      const gecen = simdi - basZamani;
      const ilerleme = Math.min(gecen / sure, 1);
      const kolaylastirma = 1 - Math.pow(1 - ilerleme, 3);
      setGosterilen(parseFloat((baslangic + fark * kolaylastirma).toFixed(ondalik)));
      if (ilerleme < 1) animRef.current = requestAnimationFrame(adim);
      else oncekiRef.current = hedef;
    };

    animRef.current = requestAnimationFrame(adim);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [hedef, ondalik]);

  return <span>{gosterilen.toLocaleString("tr-TR", { minimumFractionDigits: ondalik, maximumFractionDigits: ondalik })}</span>;
}

function ProgressRing({ yuzde }: { yuzde: number }) {
  const yaricap = 54;
  const cevre = 2 * Math.PI * yaricap;
  const doldurma = Math.min(yuzde / 100, 1.5);
  const strokDashoffset = cevre * (1 - doldurma);
  const renk = yuzde >= 100 ? "#15803d" : yuzde >= 75 ? "#22c55e" : yuzde >= 50 ? "#ca8a04" : "#ef4444";

  return (
    <div className="relative inline-flex items-center justify-center" aria-hidden="true">
      <svg width="128" height="128" viewBox="0 0 128 128" className="-rotate-90">
        <circle cx="64" cy="64" r={yaricap} fill="none" stroke="currentColor" strokeWidth="10" className="text-border" />
        <circle
          cx="64"
          cy="64"
          r={yaricap}
          fill="none"
          stroke={renk}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={cevre}
          strokeDashoffset={strokDashoffset}
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), stroke 0.3s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold" style={{ color: renk, fontFamily: "Inter, sans-serif" }}>
          {Math.min(yuzde, 150)}%
        </span>
        <span className="text-xs text-muted-foreground">hedef</span>
      </div>
    </div>
  );
}

export function ResultPanel({ giris, sonuc, hava, tarimRisk }: ResultPanelProps) {
  const yuzde = yuzdeHesapla(sonuc.verim, HEDEF_VERIM);
  const { senaryoEkle, gecmisKayitEkle } = useScenarioStore();
  const [senaryoIsmi, setSenaryoIsmi] = useState("");
  const [parselAdi, setParselAdi] = useState("");
  const [pdfYukluyor, setPdfYukluyor] = useState(false);

  const verimDurumu = (): { etiket: string; renk: string } => {
    if (sonuc.verim >= 800) return { etiket: "Mükemmel", renk: "text-green-700 dark:text-green-400" };
    if (sonuc.verim >= 600) return { etiket: "İyi", renk: "text-green-600 dark:text-green-500" };
    if (sonuc.verim >= 400) return { etiket: "Orta", renk: "text-amber-600 dark:text-amber-400" };
    return { etiket: "Düşük", renk: "text-red-600 dark:text-red-400" };
  };

  const durum = verimDurumu();

  const pdfIndir = async () => {
    setPdfYukluyor(true);
    try {
      const { pdfRaporOlustur } = await import("@/lib/pdf");
      await pdfRaporOlustur({ giris, sonuc, parselAdi, senaryoIsmi, hava, tarimRisk });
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
    senaryoEkle(senaryoIsmi, parselAdi, giris, sonuc);
    gecmisKayitEkle(parselAdi || senaryoIsmi, giris, sonuc);
    toast.success(`"${senaryoIsmi}" senaryosu kaydedildi`);
    setSenaryoIsmi("");
    setParselAdi("");
  };

  return (
    <Card className="wheat-card h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground" style={{ fontFamily: "inherit" }}>
            Tahmin Sonucu
          </CardTitle>
          <Badge variant="outline" className={`text-xs ${durum.renk} border-current`}>
            {durum.etiket}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Ana verim göstergesi */}
        <div className="flex flex-col items-center py-2">
          <ProgressRing yuzde={yuzde} />
          <div className="mt-4 text-center">
            <div className="flex items-baseline justify-center gap-2">
              <span className="text-5xl font-extrabold text-foreground" style={{ fontFamily: "Inter, sans-serif" }}>
                <AnimatedSayi hedef={sonuc.verim} ondalik={1} />
              </span>
              <span className="text-lg text-muted-foreground font-medium">kg/dek</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Hedef: {HEDEF_VERIM} kg/dek
            </p>
          </div>
        </div>

        <Separator />

        {/* Metrikler ızgarası */}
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

          <div className="rounded-xl bg-secondary/50 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-xs font-medium">Dekar Geliri</span>
            </div>
            <div className="text-xl font-bold text-foreground">
              ₺<AnimatedSayi hedef={sonuc.dekarGelir} ondalik={0} />
            </div>
            <div className="text-xs text-muted-foreground">TL/dekar</div>
          </div>

          <div className="rounded-xl bg-secondary/50 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Target className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-xs font-medium">Hedefe Oran</span>
            </div>
            <div className={`text-xl font-bold ${durum.renk}`}>
              {yuzde}%
            </div>
            <div className="text-xs text-muted-foreground">
              {yuzde >= 100 ? "Hedef aşıldı" : `${HEDEF_VERIM - sonuc.verim > 0 ? `${formatSayi(HEDEF_VERIM - sonuc.verim, 0)} kg/dek eksik` : "Hedefte"}`}
            </div>
          </div>
        </div>

        <Separator />

        {/* Formül özeti */}
        <div className="rounded-lg bg-muted/60 p-3 text-center">
          <p className="text-xs text-muted-foreground font-mono">
            {giris.katsayi.toFixed(1)} × {giris.ndvi.toFixed(2)} × {giris.azot.toFixed(1)} ={" "}
            <span className="font-bold text-foreground">{formatSayi(sonuc.verim, 1)} kg/dek</span>
          </p>
        </div>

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
            <Button
              onClick={kaydet}
              className="flex-1 cursor-pointer gap-2"
              variant="default"
            >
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
