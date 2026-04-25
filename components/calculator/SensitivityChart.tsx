"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HesaplamaGiris } from "@/lib/types";
import { hassasiyetVerisiOlustur } from "@/lib/calculations";
import { HEDEF_VERIM } from "@/lib/constants";

interface SensitivityChartProps {
  giris: HesaplamaGiris;
}

const RENKLER = {
  azot: "#15803d",
  ndvi: "#0ea5e9",
  katsayi: "#ca8a04",
};

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: number;
}

function OzelTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-lg text-xs">
      <p className="font-semibold text-foreground mb-2">Azot: {label?.toFixed(1)} kg/dek</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-muted-foreground">{p.name}:</span>
          <span className="font-medium text-foreground">{p.value?.toFixed(1)} kg/dek</span>
        </div>
      ))}
    </div>
  );
}

export function SensitivityChart({ giris }: SensitivityChartProps) {
  const veri = hassasiyetVerisiOlustur(giris);

  return (
    <Card className="wheat-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-foreground" style={{ fontFamily: "inherit" }}>
          Hassasiyet Analizi
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Her değişkenin verime etkisi — diğer parametreler sabit tutularak
        </p>
      </CardHeader>
      <CardContent>
        <div className="h-72" role="img" aria-label="Hassasiyet analizi çizgi grafiği">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={veri} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.7} />
              <XAxis
                dataKey="deger"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                label={{ value: "Azot (kg/dek)", position: "insideBottomRight", offset: -10, fontSize: 11, fill: "var(--muted-foreground)" }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                tickFormatter={(v) => `${v}`}
                label={{ value: "Verim (kg/dek)", angle: -90, position: "insideLeft", offset: 10, fontSize: 11, fill: "var(--muted-foreground)" }}
              />
              <Tooltip content={<OzelTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
              />
              <ReferenceLine
                y={HEDEF_VERIM}
                stroke="#ca8a04"
                strokeDasharray="6 3"
                label={{ value: "Hedef", position: "right", fontSize: 11, fill: "#ca8a04" }}
              />
              <Line
                type="monotone"
                dataKey="azotVerim"
                name="Azot etkisi"
                stroke={RENKLER.azot}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4, fill: RENKLER.azot }}
              />
              <Line
                type="monotone"
                dataKey="ndviVerim"
                name="NDVI etkisi"
                stroke={RENKLER.ndvi}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4, fill: RENKLER.ndvi }}
              />
              <Line
                type="monotone"
                dataKey="katsayiVerim"
                name="Katsayı etkisi"
                stroke={RENKLER.katsayi}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4, fill: RENKLER.katsayi }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
