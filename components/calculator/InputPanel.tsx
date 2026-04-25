"use client";

import { useCallback } from "react";
import { Info, RotateCcw, Sprout, Droplets, Calculator } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { HesaplamaGiris } from "@/lib/types";
import { VARSAYILAN_DEGERLER, AZOT_ARALIK, NDVI_ARALIK, KATSAYI_ARALIK, FIYAT_ARALIK, ARAZI_ARALIK } from "@/lib/constants";
import { ndviDurumBul, ndviRenkInterpolasyon, gerekliAzotHesapla } from "@/lib/calculations";

interface InputPanelProps {
  degerler: HesaplamaGiris;
  onChange: (degerler: Partial<HesaplamaGiris>) => void;
  hedefVerim?: number;
}

interface SliderGrupProps {
  label: string;
  aciklama: string;
  icon: React.ReactNode;
  deger: number;
  min: number;
  max: number;
  adim: number;
  birim: string;
  renk?: string;
  uyari?: string;
  onChange: (deger: number) => void;
}

function SliderGrup({ label, aciklama, icon, deger, min, max, adim, birim, renk, uyari, onChange }: SliderGrupProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">{icon}</span>
          <span className="text-sm font-semibold text-foreground">{label}</span>
          <Tooltip>
            <TooltipTrigger className="cursor-pointer" aria-label={`${label} hakkında bilgi`}>
              <Info className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground transition-colors" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-52">
              <p className="text-xs">{aciklama}</p>
            </TooltipContent>
          </Tooltip>
        </div>
        <div className="flex items-baseline gap-1">
          <input
            type="number"
            value={deger}
            min={min}
            max={max}
            step={adim}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              if (!isNaN(v) && v >= min && v <= max) onChange(v);
            }}
            className="w-20 rounded-md border border-border bg-background px-2 py-1 text-right text-sm font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label={`${label} değeri`}
          />
          <span className="text-xs text-muted-foreground">{birim}</span>
        </div>
      </div>

      <Slider
        value={[deger]}
        min={min}
        max={max}
        step={adim}
        onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : v)}
        className="cursor-pointer"
        style={renk ? { "--slider-color": renk } as React.CSSProperties : undefined}
        aria-label={label}
        aria-valuenow={deger}
        aria-valuemin={min}
        aria-valuemax={max}
      />

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{min} {birim}</span>
        {uyari && <span className="text-amber-600 font-medium">{uyari}</span>}
        <span>{max} {birim}</span>
      </div>
    </div>
  );
}

export function InputPanel({ degerler, onChange, hedefVerim = 700 }: InputPanelProps) {
  const ndviDurum = ndviDurumBul(degerler.ndvi);
  const ndviRenk = ndviRenkInterpolasyon(degerler.ndvi);
  const gerekliAzot = gerekliAzotHesapla(hedefVerim, degerler.ndvi, degerler.katsayi);

  const sifirla = useCallback(() => {
    onChange(VARSAYILAN_DEGERLER);
  }, [onChange]);

  const ndviUyari = degerler.ndvi > 0.95
    ? "Olağandışı yüksek!"
    : degerler.ndvi < 0.4
    ? "Kritik düşük!"
    : undefined;

  return (
    <Card className="wheat-card h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground" style={{ fontFamily: "inherit" }}>
            Giriş Değişkenleri
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={sifirla}
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Varsayılan değerlere sıfırla"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Sıfırla
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Azot */}
        <SliderGrup
          label="Azot Miktarı"
          aciklama="Tarlaya uygulanan saf azot miktarı. Fenolojik dönemlere göre bölünerek uygulanmalıdır."
          icon={<Sprout className="h-4 w-4" />}
          deger={degerler.azot}
          min={AZOT_ARALIK.min}
          max={AZOT_ARALIK.max}
          adim={AZOT_ARALIK.adim}
          birim="kg/dek"
          onChange={(v) => onChange({ azot: v })}
        />

        <Separator />

        {/* NDVI */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">
                <Droplets className="h-4 w-4" style={{ color: ndviRenk }} />
              </span>
              <span className="text-sm font-semibold text-foreground">NDVI Değeri</span>
              <Tooltip>
                <TooltipTrigger className="cursor-pointer" aria-label="NDVI hakkında bilgi">
                  <Info className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground transition-colors" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-52">
                  <p className="text-xs">
                    Normalized Difference Vegetation Index — uydu veya drone verisiyle ölçülen yaprak sağlığı göstergesi (0-1 arası).
                  </p>
                </TooltipContent>
              </Tooltip>
              <Badge
                variant="outline"
                style={{ borderColor: ndviRenk, color: ndviRenk }}
                className="text-xs h-5 px-1.5"
              >
                {ndviDurum.etiket}
              </Badge>
            </div>
            <div className="flex items-baseline gap-1">
              <input
                type="number"
                value={degerler.ndvi}
                min={NDVI_ARALIK.min}
                max={NDVI_ARALIK.max}
                step={NDVI_ARALIK.adim}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (!isNaN(v) && v >= NDVI_ARALIK.min && v <= NDVI_ARALIK.max) onChange({ ndvi: v });
                }}
                className="w-20 rounded-md border border-border bg-background px-2 py-1 text-right text-sm font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                aria-label="NDVI değeri"
              />
            </div>
          </div>

          {/* Görsel NDVI gradyanı */}
          <div className="relative">
            <div
              className="h-2 rounded-full mb-2"
              style={{
                background: "linear-gradient(to right, #EF4444, #F97316, #EAB308, #84CC16, #22C55E, #15803D)",
              }}
              aria-hidden="true"
            />
            <div
              className="absolute top-0 h-2 w-1 rounded-full border-2 border-white shadow-md transition-all duration-200"
              style={{
                left: `${((degerler.ndvi - NDVI_ARALIK.min) / (NDVI_ARALIK.max - NDVI_ARALIK.min)) * 100}%`,
                backgroundColor: ndviRenk,
                transform: "translateX(-50%)",
              }}
              aria-hidden="true"
            />
          </div>

          <Slider
            value={[degerler.ndvi]}
            min={NDVI_ARALIK.min}
            max={NDVI_ARALIK.max}
            step={NDVI_ARALIK.adim}
            onValueChange={(v) => { const val = Array.isArray(v) ? v[0] : v; onChange({ ndvi: parseFloat(val.toFixed(2)) }); }}
            className="cursor-pointer"
            aria-label="NDVI değeri"
            aria-valuenow={degerler.ndvi}
            aria-valuemin={NDVI_ARALIK.min}
            aria-valuemax={NDVI_ARALIK.max}
          />

          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{NDVI_ARALIK.min}</span>
            {ndviUyari && (
              <span className="text-amber-600 font-medium">{ndviUyari}</span>
            )}
            <span>{NDVI_ARALIK.max}</span>
          </div>
        </div>

        <Separator />

        {/* Katsayı */}
        <SliderGrup
          label="Dönüşüm Katsayısı"
          aciklama="Azotun tane dönüşüm verimliliğini ifade eden katsayı. Çeşide, iklime ve toprak koşullarına göre değişir."
          icon={<Calculator className="h-4 w-4" />}
          deger={degerler.katsayi}
          min={KATSAYI_ARALIK.min}
          max={KATSAYI_ARALIK.max}
          adim={KATSAYI_ARALIK.adim}
          birim=""
          onChange={(v) => onChange({ katsayi: parseFloat(v.toFixed(1)) })}
        />

        <Separator />

        {/* Ekonomik parametreler */}
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Ekonomik Parametreler
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="fiyat">
                Buğday Fiyatı
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="fiyat"
                  type="number"
                  value={degerler.bugdayFiyati}
                  min={FIYAT_ARALIK.min}
                  max={FIYAT_ARALIK.max}
                  step={FIYAT_ARALIK.adim}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (!isNaN(v) && v > 0) onChange({ bugdayFiyati: v });
                  }}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <span className="text-xs text-muted-foreground whitespace-nowrap">TL/kg</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="arazi">
                Arazi Büyüklüğü
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="arazi"
                  type="number"
                  value={degerler.arazi}
                  min={ARAZI_ARALIK.min}
                  max={ARAZI_ARALIK.max}
                  step={ARAZI_ARALIK.adim}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (!isNaN(v) && v > 0) onChange({ arazi: v });
                  }}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <span className="text-xs text-muted-foreground">dekar</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ters hesaplama ipucu */}
        <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-xs text-amber-700 dark:text-amber-400">
              <span className="font-semibold">{hedefVerim} kg/dek hedef</span> için gereken azot:{" "}
              <span className="font-bold">{gerekliAzot.toFixed(1)} kg/dek</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
