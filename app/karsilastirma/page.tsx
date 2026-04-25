"use client";

import { BarChart3, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScenarioComparison } from "@/components/calculator/ScenarioComparison";
import { useScenarioStore } from "@/store/useScenarioStore";
import { formatSayi, formatPara } from "@/lib/calculations";
import { HEDEF_VERIM } from "@/lib/constants";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function KarsilastirmaSayfasi() {
  const { senaryolar } = useScenarioStore();

  const barVerisi = senaryolar.map((s) => ({
    isim: s.isim.length > 12 ? s.isim.slice(0, 12) + "…" : s.isim,
    verim: parseFloat(s.sonuc.verim.toFixed(1)),
    gelir: parseFloat((s.sonuc.dekarGelir / 100).toFixed(0)), // 100 TL biriminde
  }));

  const csvIndir = () => {
    if (senaryolar.length === 0) {
      toast.error("İndirilecek senaryo yok");
      return;
    }
    const basliklar = ["Senaryo", "Parsel", "Tarih", "Azot (kg/dek)", "NDVI", "Katsayı", "Arazi (dek)", "Buğday Fiyatı (TL/kg)", "Verim (kg/dek)", "Toplam Üretim (kg)", "Dekar Geliri (TL)", "Toplam Gelir (TL)"];
    const satirlar = senaryolar.map((s) => [
      s.isim,
      s.parselAdi || "",
      new Date(s.tarih).toLocaleDateString("tr-TR"),
      s.giris.azot,
      s.giris.ndvi,
      s.giris.katsayi,
      s.giris.arazi,
      s.giris.bugdayFiyati,
      formatSayi(s.sonuc.verim, 1),
      formatPara(s.sonuc.toplamUretim),
      formatPara(s.sonuc.dekarGelir),
      formatPara(s.sonuc.gelir),
    ]);

    const icerik = [basliklar, ...satirlar].map((r) => r.join(";")).join("\n");
    const blob = new Blob(["\uFEFF" + icerik], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bugday-senaryolar-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV dosyası indirildi");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
      <header className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1.5 text-xs border-primary/30 text-primary">
                <BarChart3 className="h-3 w-3" aria-hidden="true" />
                {senaryolar.length} Senaryo
              </Badge>
            </div>
            <h1 className="text-3xl font-bold text-foreground">Senaryo Karşılaştırma</h1>
          </div>
          <Button
            variant="outline"
            className="gap-2 cursor-pointer"
            onClick={csvIndir}
            disabled={senaryolar.length === 0}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            CSV İndir
          </Button>
        </div>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Kaydettiğiniz senaryoları karşılaştırın. Ana sayfadan en fazla 3 senaryo seçerek
          radar grafiği ve detaylı tablo görüntüleyebilirsiniz.
        </p>
      </header>

      {/* Tüm senaryolar çubuk grafiği */}
      {senaryolar.length > 0 && (
        <Card className="wheat-card">
          <CardHeader>
            <CardTitle className="text-base font-semibold" style={{ fontFamily: "inherit" }}>
              Tüm Senaryolar — Verim ve Gelir Karşılaştırması
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72" role="img" aria-label="Senaryolar çubuk grafiği">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barVerisi} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.7} />
                  <XAxis
                    dataKey="isim"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    tickLine={false}
                    axisLine={{ stroke: "var(--border)" }}
                  />
                  <YAxis
                    yAxisId="verim"
                    orientation="left"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    tickLine={false}
                    axisLine={{ stroke: "var(--border)" }}
                    label={{ value: "kg/dek", angle: -90, position: "insideLeft", offset: 10, fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    yAxisId="gelir"
                    orientation="right"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    tickLine={false}
                    axisLine={{ stroke: "var(--border)" }}
                    label={{ value: "×100 TL", angle: 90, position: "insideRight", offset: 10, fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: "12px" }} />
                  <ReferenceLine yAxisId="verim" y={HEDEF_VERIM} stroke="#ca8a04" strokeDasharray="6 3" />
                  <Bar yAxisId="verim" dataKey="verim" name="Verim (kg/dek)" fill="#15803d" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="gelir" dataKey="gelir" name="Gelir (×100 TL/dek)" fill="#ca8a04" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Senaryo karşılaştırma bileşeni */}
      <ScenarioComparison />

      {/* Tam tablo */}
      {senaryolar.length > 0 && (
        <Card className="wheat-card overflow-hidden">
          <CardHeader>
            <CardTitle className="text-base font-semibold" style={{ fontFamily: "inherit" }}>
              Tüm Senaryo Verileri
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm" aria-label="Tüm senaryolar tablosu">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Senaryo</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground">Azot</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground">NDVI</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground">K</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground">Verim</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground">Hedef %</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground">Gelir/Dek</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground">Tarih</th>
                  </tr>
                </thead>
                <tbody>
                  {senaryolar.map((s) => {
                    const yuzde = Math.round(s.sonuc.verim / HEDEF_VERIM * 100);
                    return (
                      <tr key={s.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-medium text-foreground">{s.isim}</div>
                          {s.parselAdi && <div className="text-xs text-muted-foreground">{s.parselAdi}</div>}
                        </td>
                        <td className="py-3 px-4 text-right text-foreground">{s.giris.azot.toFixed(1)}</td>
                        <td className="py-3 px-4 text-right text-foreground">{s.giris.ndvi.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right text-foreground">{s.giris.katsayi.toFixed(1)}</td>
                        <td className="py-3 px-4 text-right font-bold text-foreground">{formatSayi(s.sonuc.verim, 1)}</td>
                        <td className={`py-3 px-4 text-right font-semibold ${yuzde >= 100 ? "text-green-700 dark:text-green-400" : yuzde >= 75 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400"}`}>
                          {yuzde}%
                        </td>
                        <td className="py-3 px-4 text-right text-amber-700 dark:text-amber-400 font-medium">
                          ₺{formatPara(s.sonuc.dekarGelir)}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground text-xs">
                          {new Date(s.tarih).toLocaleDateString("tr-TR")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
