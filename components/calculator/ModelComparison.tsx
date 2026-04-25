"use client";

import { useMemo } from "react";
import { Scale, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { HesaplamaGiris, HesaplaSonuc, BiyolojikGiris, BiyolojikSonuc } from "@/lib/types";
import { formatSayi, formatPara, modelKarsilastir } from "@/lib/calculations";

interface ModelComparisonProps {
  katsayiGiris: HesaplamaGiris;
  katsayiSonuc: HesaplaSonuc;
  biyolojikGiris: BiyolojikGiris;
  biyolojikSonuc: BiyolojikSonuc;
}

function UyumGostergesi({ yuzde }: { yuzde: number }) {
  const renk =
    yuzde >= 90 ? "#15803D"
    : yuzde >= 75 ? "#22C55E"
    : yuzde >= 60 ? "#EAB308"
    : "#EF4444";
  const etiket =
    yuzde >= 90 ? "Çok İyi Uyum"
    : yuzde >= 75 ? "İyi Uyum"
    : yuzde >= 60 ? "Orta Uyum"
    : "Düşük Uyum";

  return (
    <div className="flex flex-col items-center gap-2 py-4">
      <div className="relative inline-flex items-center justify-center">
        <svg width="100" height="100" viewBox="0 0 100 100" className="-rotate-90">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor"
            strokeWidth="8" className="text-border" />
          <circle cx="50" cy="50" r="40" fill="none" stroke={renk}
            strokeWidth="8" strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 40}`}
            strokeDashoffset={`${2 * Math.PI * 40 * (1 - Math.min(yuzde / 100, 1))}`}
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-2xl font-extrabold" style={{ color: renk }}>
            %{yuzde.toFixed(0)}
          </span>
          <span className="text-[10px] text-muted-foreground">uyum</span>
        </div>
      </div>
      <Badge variant="outline" style={{ borderColor: renk, color: renk }} className="text-xs">
        {etiket}
      </Badge>
    </div>
  );
}

interface KarsilastirmaKarti {
  etiket: string;
  katsayi: string | number;
  biyolojik: string | number;
  birim?: string;
  kazananTaraf?: "katsayi" | "biyolojik" | "esit";
}

function KarsilastirmaSatiri({
  etiket, katsayi, biyolojik, birim, kazananTaraf,
}: KarsilastirmaKarti) {
  const katsayiRenk = kazananTaraf === "katsayi" ? "text-primary font-bold" : "text-foreground";
  const biyolojikRenk = kazananTaraf === "biyolojik" ? "text-primary font-bold" : "text-foreground";

  return (
    <div className="flex items-center py-2.5">
      <div className="w-1/3 text-xs text-muted-foreground">{etiket}</div>
      <div className={`w-1/3 text-center text-sm ${katsayiRenk}`}>
        {typeof katsayi === "number" ? formatSayi(katsayi, 0) : katsayi}
        {birim && <span className="text-xs text-muted-foreground ml-1">{birim}</span>}
      </div>
      <div className={`w-1/3 text-center text-sm ${biyolojikRenk}`}>
        {typeof biyolojik === "number" ? formatSayi(biyolojik, 0) : biyolojik}
        {birim && <span className="text-xs text-muted-foreground ml-1">{birim}</span>}
      </div>
    </div>
  );
}

export function ModelComparison({
  katsayiGiris, katsayiSonuc, biyolojikGiris, biyolojikSonuc,
}: ModelComparisonProps) {
  const karsilastirma = useMemo(
    () => modelKarsilastir(katsayiGiris.azot, katsayiGiris.ndvi, katsayiGiris.katsayi, biyolojikSonuc),
    [katsayiGiris, biyolojikSonuc],
  );

  const farkYuzde =
    katsayiSonuc.verim > 0
      ? ((katsayiSonuc.verim - biyolojikSonuc.tahminiVerim) / katsayiSonuc.verim) * 100
      : 0;

  const tahminiKazanan: "katsayi" | "biyolojik" | "esit" =
    Math.abs(farkYuzde) < 2 ? "esit"
    : katsayiSonuc.verim > biyolojikSonuc.tahminiVerim ? "katsayi"
    : "biyolojik";

  const FarkIkonu =
    farkYuzde > 2 ? TrendingUp
    : farkYuzde < -2 ? TrendingDown
    : Minus;

  const farkRenk =
    Math.abs(farkYuzde) < 5 ? "text-green-600"
    : Math.abs(farkYuzde) < 15 ? "text-amber-600"
    : "text-red-500";

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-primary" aria-hidden="true" />
          <CardTitle className="text-base font-semibold" style={{ fontFamily: "inherit" }}>
            Model Karşılaştırma
          </CardTitle>
        </div>
        <p className="text-xs text-muted-foreground">
          Katsayı tabanlı ve biyolojik tavan kapasite modellerinin tahmin farkı
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Uyum göstergesi */}
        <UyumGostergesi yuzde={karsilastirma.uyumYuzdesi} />

        <Separator />

        {/* Kolon başlıkları */}
        <div className="flex items-center">
          <div className="w-1/3" />
          <div className="w-1/3 text-center">
            <Badge variant="outline" className="text-xs border-sky-400 text-sky-600 dark:text-sky-400">
              Katsayı
            </Badge>
          </div>
          <div className="w-1/3 text-center">
            <Badge variant="outline" className="text-xs border-primary/50 text-primary">
              Biyolojik
            </Badge>
          </div>
        </div>

        {/* Karşılaştırma satırları */}
        <div className="divide-y divide-border">
          <KarsilastirmaSatiri
            etiket="Tahmin Verimi"
            katsayi={katsayiSonuc.verim}
            biyolojik={biyolojikSonuc.tahminiVerim}
            birim="kg/dek"
            kazananTaraf={tahminiKazanan}
          />
          <KarsilastirmaSatiri
            etiket="Toplam Üretim"
            katsayi={katsayiSonuc.toplamUretim}
            biyolojik={biyolojikSonuc.toplamUretim}
            birim="kg"
          />
          <KarsilastirmaSatiri
            etiket="Toplam Gelir"
            katsayi={katsayiSonuc.gelir}
            biyolojik={biyolojikSonuc.gelir}
            birim="TL"
            kazananTaraf={
              katsayiSonuc.gelir > biyolojikSonuc.gelir ? "katsayi"
              : katsayiSonuc.gelir < biyolojikSonuc.gelir ? "biyolojik"
              : "esit"
            }
          />
          <KarsilastirmaSatiri
            etiket="Dekar Geliri"
            katsayi={katsayiSonuc.dekarGelir}
            biyolojik={biyolojikSonuc.dekarGelir}
            birim="TL/dek"
          />
        </div>

        <Separator />

        {/* Fark özeti */}
        <div className="rounded-lg bg-muted/50 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Mutlak Fark</p>
            <p className="text-sm font-bold text-foreground">
              {formatSayi(karsilastirma.fark, 0)} kg/dek
            </p>
          </div>
          <div className={`flex items-center gap-1 ${farkRenk}`}>
            <FarkIkonu className="h-4 w-4" aria-hidden="true" />
            <span className="text-sm font-bold">
              {farkYuzde > 0 ? "+" : ""}{farkYuzde.toFixed(1)}%
            </span>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Model Uyumu</p>
            <p className="text-sm font-bold text-foreground">
              %{karsilastirma.uyumYuzdesi.toFixed(1)}
            </p>
          </div>
        </div>

        {/* Öneri */}
        <div className="rounded-lg border border-border bg-card px-4 py-3 text-xs text-muted-foreground leading-relaxed">
          {karsilastirma.uyumYuzdesi >= 85 ? (
            <p>
              <span className="font-semibold text-foreground">İki model güçlü uyum gösteriyor.</span>{" "}
              Bu koşullarda her iki tahmin de güvenilir; katsayı modeli daha hızlı, biyolojik model
              stres faktörlerine daha duyarlıdır.
            </p>
          ) : karsilastirma.uyumYuzdesi >= 65 ? (
            <p>
              <span className="font-semibold text-foreground">Modeller arasında orta düzey sapma var.</span>{" "}
              NDVI ya da azot verimlilik parametrelerini gözden geçirin. Biyolojik modelin stres
              katsayısı gerçek tarla koşullarını daha iyi yansıtıyor olabilir.
            </p>
          ) : (
            <p>
              <span className="font-semibold text-foreground">Yüksek sapma saptandı.</span>{" "}
              Katsayı parametresi veya NDVI değerini bölgesel referanslarla doğrulayın. İki modelin
              tahminleri arasındaki büyük fark, girdi hatalarına işaret edebilir.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
