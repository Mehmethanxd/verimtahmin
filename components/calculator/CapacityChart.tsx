"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BiyolojikSonuc, HesaplaSonuc } from "@/lib/types";

interface CapacityChartProps {
  biyolojikSonuc: BiyolojikSonuc;
  katsayiSonuc: HesaplaSonuc;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function OzelTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const toplam = payload.reduce((acc, p) => acc + (p.value || 0), 0);
  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-lg text-xs">
      <p className="font-semibold text-foreground mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-4 py-0.5">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="font-bold text-foreground">{p.value?.toFixed(0)} kg/dek</span>
        </div>
      ))}
      {payload.length > 1 && (
        <div className="border-t border-border mt-1.5 pt-1.5 flex justify-between font-semibold">
          <span className="text-muted-foreground">Toplam Kapasite</span>
          <span className="text-foreground">{toplam.toFixed(0)} kg/dek</span>
        </div>
      )}
    </div>
  );
}

export function CapacityChart({ biyolojikSonuc, katsayiSonuc }: CapacityChartProps) {
  const veri = [
    {
      isim: "Katsayı Modeli",
      "Tahmin Verimi": Math.round(katsayiSonuc.verim),
    },
    {
      isim: "Biyolojik Model",
      "Gerçekleşen Verim": Math.round(biyolojikSonuc.tahminiVerim),
      "Stres Kaybı": Math.round(biyolojikSonuc.tavanKapasite - biyolojikSonuc.tahminiVerim),
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold" style={{ fontFamily: "inherit" }}>
          Kapasite Kullanım Analizi
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Biyolojik modelin tavan kapasitesi ve stres kayıplarının görselleştirilmesi
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={veri} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="isim"
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              unit=" kg"
              width={56}
            />
            <Tooltip content={<OzelTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
              iconType="square"
            />
            <ReferenceLine
              y={700}
              stroke="#ca8a04"
              strokeDasharray="4 4"
              label={{ value: "Hedef: 700 kg", position: "insideTopRight", fontSize: 10, fill: "#ca8a04" }}
            />
            <Bar dataKey="Tahmin Verimi" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={72} />
            <Bar dataKey="Gerçekleşen Verim" stackId="bio" fill="#15803D" radius={[0, 0, 0, 0]} maxBarSize={72} />
            <Bar dataKey="Stres Kaybı" stackId="bio" fill="#FCA5A5" radius={[4, 4, 0, 0]} maxBarSize={72} />
          </BarChart>
        </ResponsiveContainer>

        {/* Özet istatistikler */}
        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-border">
          <div className="text-center">
            <div className="text-xs text-muted-foreground">Tavan Kapasite</div>
            <div className="text-sm font-bold text-primary">
              {biyolojikSonuc.tavanKapasite.toFixed(0)} kg/dek
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground">Kapasite Kullanımı</div>
            <div className="text-sm font-bold text-foreground">
              %{(biyolojikSonuc.kapasiteKullanimOrani * 100).toFixed(1)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground">Stres Kaybı</div>
            <div className="text-sm font-bold text-rose-500">
              {(biyolojikSonuc.tavanKapasite - biyolojikSonuc.tahminiVerim).toFixed(0)} kg/dek
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
