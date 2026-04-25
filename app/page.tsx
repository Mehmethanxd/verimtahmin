"use client";

import { useState, useMemo } from "react";
import { FlaskConical, Leaf, Scale, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { InputPanel } from "@/components/calculator/InputPanel";
import { ResultPanel } from "@/components/calculator/ResultPanel";
import { BiologicalInputPanel } from "@/components/calculator/BiologicalInputPanel";
import { BiologicalResultPanel } from "@/components/calculator/BiologicalResultPanel";
import { SensitivityChart } from "@/components/calculator/SensitivityChart";
import { ScenarioComparison } from "@/components/calculator/ScenarioComparison";
import { CapacityChart } from "@/components/calculator/CapacityChart";
import { ModelComparison } from "@/components/calculator/ModelComparison";
import { WeatherPanel } from "@/components/WeatherPanel";
import { HesaplamaGiris, BiyolojikGiris } from "@/lib/types";
import { VARSAYILAN_DEGERLER, VARSAYILAN_BIYOLOJIK } from "@/lib/constants";
import { verimHesapla, biyolojikVerimHesapla } from "@/lib/calculations";
import { HavaDurumu, TarimRisk } from "@/lib/weather";

export default function AnaSayfa() {
  const [degerler, setDegerler] = useState<HesaplamaGiris>(VARSAYILAN_DEGERLER);
  const [biyolojikDegerler, setBiyolojikDegerler] = useState<BiyolojikGiris>(VARSAYILAN_BIYOLOJIK);
  const [grafikleriGoster, setGrafikleriGoster] = useState(true);
  const [hava, setHava] = useState<HavaDurumu | null>(null);
  const [tarimRisk, setTarimRisk] = useState<TarimRisk | null>(null);

  const sonuc = useMemo(() => verimHesapla(degerler), [degerler]);
  const biyolojikSonuc = useMemo(() => biyolojikVerimHesapla(biyolojikDegerler), [biyolojikDegerler]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
      {/* Sayfa başlığı */}
      <header className="text-center space-y-3">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Badge variant="outline" className="gap-1.5 text-xs border-primary/30 text-primary">
            <FlaskConical className="h-3 w-3" aria-hidden="true" />
            K × NDVI × N &amp; Biyolojik Tavan Kapasite
          </Badge>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
          Buğday Verim Tahmin Aracı
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          İki bilimsel model ile parseli için güvenilir buğday verimi tahmini yapın.
          Tarım mühendisleri ve çiftçiler için geliştirilmiştir.
        </p>
      </header>

      {/* Model seçici tabs */}
      <section aria-label="Model seçimi ve hesap panelleri">
        <Tabs defaultValue="katsayi" className="space-y-6">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="katsayi" className="gap-1.5 flex-1 sm:flex-none">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              Katsayı Modeli
            </TabsTrigger>
            <TabsTrigger value="biyolojik" className="gap-1.5 flex-1 sm:flex-none">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              Biyolojik Model
            </TabsTrigger>
            <TabsTrigger value="karsilastirma" className="gap-1.5 flex-1 sm:flex-none">
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              Karşılaştırma
            </TabsTrigger>
          </TabsList>

          {/* Katsayı Modeli */}
          <TabsContent value="katsayi">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <InputPanel
                degerler={degerler}
                onChange={(yeni) => setDegerler((prev) => ({ ...prev, ...yeni }))}
                hedefVerim={700}
              />
              <ResultPanel
                giris={degerler}
                sonuc={sonuc}
                hava={hava}
                tarimRisk={tarimRisk}
              />
            </div>
          </TabsContent>

          {/* Biyolojik Model */}
          <TabsContent value="biyolojik">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BiologicalInputPanel
                degerler={biyolojikDegerler}
                onChange={(yeni) => setBiyolojikDegerler((prev) => ({ ...prev, ...yeni }))}
              />
              <BiologicalResultPanel
                giris={biyolojikDegerler}
                sonuc={biyolojikSonuc}
              />
            </div>
          </TabsContent>

          {/* Karşılaştırma */}
          <TabsContent value="karsilastirma">
            <div className="space-y-6">
              {/* Her iki modelin özet sonuçları */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/20 px-5 py-4 space-y-1">
                  <div className="flex items-center gap-2 mb-2">
                    <FlaskConical className="h-4 w-4 text-sky-600" aria-hidden="true" />
                    <span className="text-sm font-semibold text-sky-700 dark:text-sky-400">Katsayı Modeli</span>
                  </div>
                  <div className="text-3xl font-extrabold text-foreground">
                    {sonuc.verim.toFixed(0)}{" "}
                    <span className="text-base font-medium text-muted-foreground">kg/dek</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {degerler.katsayi.toFixed(1)} × {degerler.ndvi.toFixed(2)} × {degerler.azot.toFixed(1)}
                  </p>
                </div>

                <div className="rounded-xl border border-primary/20 bg-primary/5 px-5 py-4 space-y-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Leaf className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span className="text-sm font-semibold text-primary">Biyolojik Model</span>
                  </div>
                  <div className="text-3xl font-extrabold text-foreground">
                    {biyolojikSonuc.tahminiVerim.toFixed(0)}{" "}
                    <span className="text-base font-medium text-muted-foreground">kg/dek</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Tavan: {biyolojikSonuc.tavanKapasite.toFixed(0)} kg/dek •{" "}
                    Kap. %{(biyolojikSonuc.kapasiteKullanimOrani * 100).toFixed(0)}
                  </p>
                </div>
              </div>

              {/* Detaylı karşılaştırma ve kapasite grafiği */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ModelComparison
                  katsayiGiris={degerler}
                  katsayiSonuc={sonuc}
                  biyolojikGiris={biyolojikDegerler}
                  biyolojikSonuc={biyolojikSonuc}
                />
                <CapacityChart
                  biyolojikSonuc={biyolojikSonuc}
                  katsayiSonuc={sonuc}
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Hava durumu */}
      <section aria-label="Hava durumu">
        <WeatherPanel
          onHavaDurumuDegisti={(yeniHava, yeniRisk) => {
            setHava(yeniHava);
            setTarimRisk(yeniRisk);
          }}
        />
      </section>

      {/* Alt bölüm — grafikler ve karşılaştırma */}
      <section aria-label="Analiz ve senaryo karşılaştırma">
        <button
          className="flex w-full items-center justify-between rounded-lg bg-secondary/50 px-4 py-3 text-sm font-semibold text-foreground hover:bg-secondary transition-colors cursor-pointer mb-4"
          onClick={() => setGrafikleriGoster(!grafikleriGoster)}
          aria-expanded={grafikleriGoster}
          aria-controls="analiz-bolumu"
        >
          <span>Duyarlılık Analizi ve Senaryo Karşılaştırma</span>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
              grafikleriGoster ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {grafikleriGoster && (
          <div id="analiz-bolumu" className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <SensitivityChart giris={degerler} />
            <ScenarioComparison />
          </div>
        )}
      </section>
    </div>
  );
}
