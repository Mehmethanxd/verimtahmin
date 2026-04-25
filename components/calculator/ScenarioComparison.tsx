"use client";

import { Trash2, CheckSquare, Square, BarChart3 } from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useScenarioStore } from "@/store/useScenarioStore";
import { formatSayi, formatPara } from "@/lib/calculations";
import { HEDEF_VERIM } from "@/lib/constants";

const RENKLER = ["#15803d", "#0ea5e9", "#ca8a04", "#8b5cf6"];

export function ScenarioComparison() {
  const { senaryolar, seciliSenaryoIds, senaryoSec, senaryoSecimKaldir, senaryoSil, tumSenaryolariTemizle } =
    useScenarioStore();

  const seciliSenaryolar = senaryolar.filter((s) => seciliSenaryoIds.includes(s.id));

  if (senaryolar.length === 0) {
    return (
      <Card className="wheat-card">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <BarChart3 className="h-12 w-12 text-muted-foreground/40 mb-4" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">Henüz kaydedilmiş senaryo yok</p>
          <p className="text-xs text-muted-foreground mt-1">
            Hesap sonucunu &quot;Senaryo Kaydet&quot; ile kaydedin
          </p>
        </CardContent>
      </Card>
    );
  }

  const radarVerisi = [
    {
      metrik: "Azot",
      ...Object.fromEntries(seciliSenaryolar.map((s) => [s.isim, s.giris.azot])),
    },
    {
      metrik: "NDVI×100",
      ...Object.fromEntries(seciliSenaryolar.map((s) => [s.isim, s.giris.ndvi * 100])),
    },
    {
      metrik: "Katsayı",
      ...Object.fromEntries(seciliSenaryolar.map((s) => [s.isim, s.giris.katsayi])),
    },
    {
      metrik: "Verim/10",
      ...Object.fromEntries(seciliSenaryolar.map((s) => [s.isim, s.sonuc.verim / 10])),
    },
    {
      metrik: "Arazi",
      ...Object.fromEntries(seciliSenaryolar.map((s) => [s.isim, Math.min(s.giris.arazi, 100)])),
    },
  ];

  return (
    <Card className="wheat-card">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base font-semibold text-foreground" style={{ fontFamily: "inherit" }}>
            Senaryo Karşılaştırma
          </CardTitle>
          {senaryolar.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={tumSenaryolariTemizle}
              className="text-xs text-destructive hover:text-destructive cursor-pointer h-7"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
              Tümünü Temizle
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Karşılaştırmak için en fazla 3 senaryo seçin</p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Senaryo listesi */}
        <div className="space-y-2">
          {senaryolar.map((senaryo, idx) => {
            const secili = seciliSenaryoIds.includes(senaryo.id);
            const renk = RENKLER[senaryolar.indexOf(senaryo) % RENKLER.length];
            const tarih = new Date(senaryo.tarih).toLocaleDateString("tr-TR");

            return (
              <div
                key={senaryo.id}
                className={`flex items-center gap-3 rounded-lg border p-3 transition-colors cursor-pointer ${
                  secili ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                }`}
                onClick={() => secili ? senaryoSecimKaldir(senaryo.id) : senaryoSec(senaryo.id)}
                role="checkbox"
                aria-checked={secili}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    secili ? senaryoSecimKaldir(senaryo.id) : senaryoSec(senaryo.id);
                  }
                }}
              >
                {secili ? (
                  <CheckSquare className="h-4 w-4 shrink-0" style={{ color: renk }} aria-hidden="true" />
                ) : (
                  <Square className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground truncate">{senaryo.isim}</span>
                    {senaryo.parselAdi && (
                      <Badge variant="outline" className="text-xs h-4 px-1">
                        {senaryo.parselAdi}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                    <span>{formatSayi(senaryo.sonuc.verim, 1)} kg/dek</span>
                    <span>•</span>
                    <span>₺{formatPara(senaryo.sonuc.dekarGelir)}/dek</span>
                    <span>•</span>
                    <span>{tarih}</span>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0 cursor-pointer text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    senaryoSil(senaryo.id);
                  }}
                  aria-label={`${senaryo.isim} senaryosunu sil`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            );
          })}
        </div>

        {/* Karşılaştırma tablosu */}
        {seciliSenaryolar.length >= 2 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-xs" aria-label="Senaryo karşılaştırma tablosu">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Parametre</th>
                    {seciliSenaryolar.map((s, i) => (
                      <th key={s.id} className="text-right py-2 px-2 font-semibold" style={{ color: RENKLER[i] }}>
                        {s.isim}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "Azot (kg/dek)", getValue: (s: typeof seciliSenaryolar[0]) => s.giris.azot.toFixed(1) },
                    { label: "NDVI", getValue: (s: typeof seciliSenaryolar[0]) => s.giris.ndvi.toFixed(2) },
                    { label: "Katsayı", getValue: (s: typeof seciliSenaryolar[0]) => s.giris.katsayi.toFixed(1) },
                    { label: "Arazi (dek)", getValue: (s: typeof seciliSenaryolar[0]) => s.giris.arazi },
                    { label: "Verim (kg/dek)", getValue: (s: typeof seciliSenaryolar[0]) => formatSayi(s.sonuc.verim, 1), bold: true },
                    { label: "Toplam Üretim (kg)", getValue: (s: typeof seciliSenaryolar[0]) => formatPara(s.sonuc.toplamUretim) },
                    { label: "Toplam Gelir (₺)", getValue: (s: typeof seciliSenaryolar[0]) => `₺${formatPara(s.sonuc.gelir)}`, highlight: true },
                    { label: "Hedefe Oran", getValue: (s: typeof seciliSenaryolar[0]) => `${Math.round(s.sonuc.verim / HEDEF_VERIM * 100)}%` },
                  ].map(({ label, getValue, bold, highlight }) => (
                    <tr key={label} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-2 pr-4 text-muted-foreground">{label}</td>
                      {seciliSenaryolar.map((s) => (
                        <td
                          key={s.id}
                          className={`py-2 px-2 text-right ${bold ? "font-bold text-foreground" : "text-foreground"} ${highlight ? "text-amber-700 dark:text-amber-400 font-semibold" : ""}`}
                        >
                          {getValue(s)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Radar grafiği */}
            <div className="h-64" role="img" aria-label="Senaryo radar karşılaştırma grafiği">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarVerisi}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis
                    dataKey="metrik"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  {seciliSenaryolar.map((s, i) => (
                    <Radar
                      key={s.id}
                      name={s.isim}
                      dataKey={s.isim}
                      stroke={RENKLER[i]}
                      fill={RENKLER[i]}
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  ))}
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "12px" }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {seciliSenaryolar.length === 1 && (
          <p className="text-center text-xs text-muted-foreground py-4">
            Karşılaştırma için en az 1 senaryo daha seçin
          </p>
        )}
      </CardContent>
    </Card>
  );
}
