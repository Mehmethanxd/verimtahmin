"use client";

import { useState, useCallback } from "react";
import { Info, RotateCcw, Sprout, Droplets, ChevronDown } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { BiyolojikGiris } from "@/lib/types";
import {
  VARSAYILAN_BIYOLOJIK, AZOT_ARALIK, NDVI_ARALIK,
  IDEAL_NDVI_ARALIK, AZOT_VERIMLILIK_ARALIK, FIYAT_ARALIK, ARAZI_ARALIK
} from "@/lib/constants";
import { ndviDurumBul, ndviRenkInterpolasyon } from "@/lib/calculations";

interface BiologicalInputPanelProps {
  degerler: BiyolojikGiris;
  onChange: (d: Partial<BiyolojikGiris>) => void;
}

function SatirInput({
  label, aciklama, birim, deger, min, max, adim,
  onChange, renk,
}: {
  label: string; aciklama: string; birim: string; deger: number;
  min: number; max: number; adim: number; onChange: (v: number) => void; renk?: string;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{label}</span>
          <Tooltip>
            <TooltipTrigger className="cursor-pointer" aria-label={`${label} hakkında bilgi`}>
              <Info className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground transition-colors" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-56">
              <p className="text-xs">{aciklama}</p>
            </TooltipContent>
          </Tooltip>
        </div>
        <div className="flex items-baseline gap-1">
          <input
            type="number" value={deger} min={min} max={max} step={adim}
            onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v) && v >= min && v <= max) onChange(v); }}
            className="w-20 rounded-md border border-border bg-background px-2 py-1 text-right text-sm font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label={`${label} değeri`}
          />
          <span className="text-xs text-muted-foreground">{birim}</span>
        </div>
      </div>
      <Slider
        value={[deger]} min={min} max={max} step={adim}
        onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : v)}
        className="cursor-pointer"
        aria-label={label}
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{min}{birim && ` ${birim}`}</span>
        <span>{max}{birim && ` ${birim}`}</span>
      </div>
    </div>
  );
}

export function BiologicalInputPanel({ degerler, onChange }: BiologicalInputPanelProps) {
  const [ileriAyarAcik, setIleriAyarAcik] = useState(false);
  const ndviRenk = ndviRenkInterpolasyon(degerler.mevcutNdvi);
  const ndviDurum = ndviDurumBul(degerler.mevcutNdvi);
  const idealRenk = ndviRenkInterpolasyon(degerler.idealNdvi);

  const sifirla = useCallback(() => onChange(VARSAYILAN_BIYOLOJIK), [onChange]);

  const tavanKapasite = (degerler.azot / degerler.azotVerimlilik) * 100;
  const kapasiteOrani = Math.min(degerler.mevcutNdvi / degerler.idealNdvi, 1);

  return (
    <Card className="wheat-card h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2" style={{ fontFamily: "inherit" }}>
            <Sprout className="h-4 w-4 text-primary" aria-hidden="true" />
            Biyolojik Model Girdileri
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={sifirla}
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Sıfırla
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          FAO standardı: her {degerler.azotVerimlilik} kg azot → 100 kg buğday danesi
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Azot */}
        <SatirInput
          label="Azot Miktarı" birim="kg/dek"
          aciklama="Tarlaya uygulanan saf azot. Biyolojik modelde azot miktarı doğrudan teorik tavan kapasiteyi belirler."
          deger={degerler.azot} min={AZOT_ARALIK.min} max={AZOT_ARALIK.max} adim={AZOT_ARALIK.adim}
          onChange={(v) => onChange({ azot: v })}
        />

        {/* Tavan göstergesi */}
        <div className="rounded-lg bg-primary/5 border border-primary/20 px-4 py-2.5 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Teorik Tavan Kapasite</span>
          <span className="text-sm font-bold text-primary">{tavanKapasite.toFixed(0)} kg/dek</span>
        </div>

        <Separator />

        {/* Mevcut NDVI */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="h-4 w-4" style={{ color: ndviRenk }} aria-hidden="true" />
              <span className="text-sm font-semibold text-foreground">Mevcut NDVI</span>
              <Tooltip>
                <TooltipTrigger className="cursor-pointer" aria-label="Mevcut NDVI hakkında bilgi">
                  <Info className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground transition-colors" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-56">
                  <p className="text-xs">Tarlanızdaki şu anki yaprak yeşillik oranı. İdeal NDVI&apos;ya oranı, kapasite kullanımını belirler.</p>
                </TooltipContent>
              </Tooltip>
              <Badge variant="outline" style={{ borderColor: ndviRenk, color: ndviRenk }} className="text-xs h-5 px-1.5">
                {ndviDurum.etiket}
              </Badge>
            </div>
            <div className="flex items-baseline gap-1">
              <input
                type="number" value={degerler.mevcutNdvi} min={NDVI_ARALIK.min} max={NDVI_ARALIK.max} step={NDVI_ARALIK.adim}
                onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v) && v >= NDVI_ARALIK.min && v <= NDVI_ARALIK.max) onChange({ mevcutNdvi: parseFloat(v.toFixed(2)) }); }}
                className="w-20 rounded-md border border-border bg-background px-2 py-1 text-right text-sm font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                aria-label="Mevcut NDVI"
              />
            </div>
          </div>

          {/* Çift gösterge: mevcut vs ideal */}
          <div className="relative h-2 rounded-full overflow-hidden bg-muted">
            <div
              className="absolute top-0 left-0 h-full rounded-full transition-all duration-300"
              style={{
                width: `${(degerler.mevcutNdvi / NDVI_ARALIK.max) * 100}%`,
                backgroundColor: ndviRenk,
              }}
              aria-hidden="true"
            />
            {/* İdeal NDVI işareti */}
            <div
              className="absolute top-0 h-full w-0.5 bg-amber-500"
              style={{ left: `${(degerler.idealNdvi / NDVI_ARALIK.max) * 100}%` }}
              aria-hidden="true"
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{NDVI_ARALIK.min}</span>
            <span className="text-amber-600 font-medium">İdeal: {degerler.idealNdvi}</span>
            <span>{NDVI_ARALIK.max}</span>
          </div>

          <Slider
            value={[degerler.mevcutNdvi]} min={NDVI_ARALIK.min} max={NDVI_ARALIK.max} step={NDVI_ARALIK.adim}
            onValueChange={(v) => onChange({ mevcutNdvi: parseFloat((Array.isArray(v) ? v[0] : v).toFixed(2)) })}
            className="cursor-pointer"
            aria-label="Mevcut NDVI"
          />
        </div>

        {/* Kapasite kullanım ipucu */}
        <div className="rounded-lg bg-muted/50 px-4 py-2 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Kapasite Kullanım Oranı</span>
          <span className="font-bold" style={{ color: ndviRenk }}>
            %{(kapasiteOrani * 100).toFixed(1)}
          </span>
        </div>

        <Separator />

        {/* Ekonomik */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground" htmlFor="bio-fiyat">Buğday Fiyatı</label>
            <div className="flex items-center gap-1.5">
              <input id="bio-fiyat" type="number" value={degerler.bugdayFiyati} min={FIYAT_ARALIK.min} max={FIYAT_ARALIK.max} step={FIYAT_ARALIK.adim}
                onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v) && v > 0) onChange({ bugdayFiyati: v }); }}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              <span className="text-xs text-muted-foreground whitespace-nowrap">TL/kg</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground" htmlFor="bio-arazi">Arazi</label>
            <div className="flex items-center gap-1.5">
              <input id="bio-arazi" type="number" value={degerler.arazi} min={ARAZI_ARALIK.min} max={ARAZI_ARALIK.max}
                onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v) && v > 0) onChange({ arazi: v }); }}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              <span className="text-xs text-muted-foreground">dekar</span>
            </div>
          </div>
        </div>

        {/* İleri ayarlar accordion */}
        <div className="rounded-lg border border-border overflow-hidden">
          <button
            onClick={() => setIleriAyarAcik(!ileriAyarAcik)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium text-muted-foreground hover:bg-muted/40 transition-colors cursor-pointer"
            aria-expanded={ileriAyarAcik}
          >
            <span>İleri Ayarlar</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${ileriAyarAcik ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>

          {ileriAyarAcik && (
            <div className="px-4 pb-4 pt-2 space-y-4 border-t border-border bg-muted/20">
              <SatirInput
                label="İdeal NDVI"
                aciklama="Mayıs zirvesinde kusursuz beslenmiş, hastalıksız buğdayın standart NDVI değeri. Bölgeye göre 0.80-0.92 arasında değişebilir."
                birim="" deger={degerler.idealNdvi}
                min={IDEAL_NDVI_ARALIK.min} max={IDEAL_NDVI_ARALIK.max} adim={IDEAL_NDVI_ARALIK.adim}
                onChange={(v) => onChange({ idealNdvi: parseFloat(v.toFixed(2)) })}
                renk={idealRenk}
              />
              <SatirInput
                label="Azot Verimliliği"
                aciklama="Kaç kg saf azot 100 kg buğday üretir? FAO standardı 4 kg. Yüksek toprak verimliliğinde 3.5, zorlu koşullarda 4.5+ olabilir."
                birim="kg N/100 kg" deger={degerler.azotVerimlilik}
                min={AZOT_VERIMLILIK_ARALIK.min} max={AZOT_VERIMLILIK_ARALIK.max} adim={AZOT_VERIMLILIK_ARALIK.adim}
                onChange={(v) => onChange({ azotVerimlilik: parseFloat(v.toFixed(1)) })}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
