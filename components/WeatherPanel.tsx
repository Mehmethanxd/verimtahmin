"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  Cloud, Thermometer, Droplets, Wind, Eye, Sun,
  Search, AlertTriangle, RefreshCw, MapPin, Key, ChevronDown
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  havaDurumuGetir, tahminGetir, tarimRiskDegerlendir,
  ruzgarYonuHarfi, durumTurkce, sehirOnerisiGetir,
  HavaDurumu, TahminNokta, TarimRisk, SehirOneri
} from "@/lib/weather";

const HAVA_ICON_MAP: Record<string, string> = {
  "800": "☀️", "801": "🌤️", "802": "⛅", "803": "🌥️", "804": "☁️",
};

function havaDurumIkon(kod: number): string {
  if (HAVA_ICON_MAP[String(kod)]) return HAVA_ICON_MAP[String(kod)];
  if (kod >= 200 && kod < 300) return "⛈️";
  if (kod >= 300 && kod < 400) return "🌦️";
  if (kod >= 500 && kod < 600) return "🌧️";
  if (kod >= 600 && kod < 700) return "❄️";
  if (kod >= 700 && kod < 800) return "🌫️";
  return "🌡️";
}

const RISK_RENK: Record<string, string> = {
  yok: "text-green-700 dark:text-green-400",
  dusuk: "text-yellow-600 dark:text-yellow-400",
  orta: "text-orange-600 dark:text-orange-400",
  yuksek: "text-red-600 dark:text-red-400",
};

const RISK_ETIKET: Record<string, string> = {
  yok: "Yok", dusuk: "Düşük", orta: "Orta", yuksek: "Yüksek",
};

function RiskBadge({ seviye }: { seviye: string }) {
  return (
    <span className={`text-xs font-semibold ${RISK_RENK[seviye]}`}>
      {RISK_ETIKET[seviye]}
    </span>
  );
}

interface WeatherPanelProps {
  onHavaDurumuDegisti?: (hava: HavaDurumu | null, risk: TarimRisk | null) => void;
}

export function WeatherPanel({ onHavaDurumuDegisti }: WeatherPanelProps) {
  const [sehir, setSehir] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiKeyGoster, setApiKeyGoster] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [hava, setHava] = useState<HavaDurumu | null>(null);
  const [tahmin, setTahmin] = useState<TahminNokta[]>([]);
  const [risk, setRisk] = useState<TarimRisk | null>(null);
  const [yukluyor, setYukluyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  // Autocomplete state
  const [oneriler, setOneriler] = useState<SehirOneri[]>([]);
  const [oneriYukluyor, setOneriYukluyor] = useState(false);
  const [acikMenu, setAcikMenu] = useState(false);
  const [seciliIdx, setSeciliIdx] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setApiKey(localStorage.getItem("owm-api-key") ?? "");
    setMounted(true);
  }, []);

  // Dışarı tıklanınca menüyü kapat
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        inputRef.current && !inputRef.current.contains(e.target as Node) &&
        menuRef.current && !menuRef.current.contains(e.target as Node)
      ) {
        setAcikMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const sehirGuncelle = (deger: string) => {
    setSehir(deger);
    setSeciliIdx(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (deger.trim().length < 2 || !apiKey.trim()) {
      setOneriler([]);
      setAcikMenu(false);
      return;
    }

    setOneriYukluyor(true);
    debounceRef.current = setTimeout(async () => {
      const sonuclar = await sehirOnerisiGetir(deger, apiKey).catch(() => []);
      setOneriler(sonuclar);
      setAcikMenu(sonuclar.length > 0);
      setOneriYukluyor(false);
    }, 350);
  };

  const oneriSec = (oneri: SehirOneri) => {
    setSehir(oneri.tam);
    setOneriler([]);
    setAcikMenu(false);
    inputRef.current?.blur();
    havaDurumuYukle(oneri.isim + "," + oneri.ulke);
  };

  const klavyeYonet = (e: React.KeyboardEvent) => {
    if (!acikMenu) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSeciliIdx((i) => Math.min(i + 1, oneriler.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSeciliIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      if (seciliIdx >= 0 && oneriler[seciliIdx]) {
        e.preventDefault();
        oneriSec(oneriler[seciliIdx]);
      } else {
        setAcikMenu(false);
        havaDurumuYukle();
      }
    } else if (e.key === "Escape") {
      setAcikMenu(false);
    }
  };

  const havaDurumuYukle = useCallback(async (hedefSehir?: string) => {
    const aramaMetni = hedefSehir ?? sehir;
    if (!aramaMetni.trim()) return;
    if (!apiKey.trim()) { setHata("API anahtarı giriniz"); return; }

    setYukluyor(true);
    setHata(null);
    setAcikMenu(false);
    try {
      localStorage.setItem("owm-api-key", apiKey);
      const havaDurumu = await havaDurumuGetir(aramaMetni, apiKey);
      const tahminData = await tahminGetir(aramaMetni, apiKey).catch(() => [] as TahminNokta[]);
      const yeniRisk = tarimRiskDegerlendir(havaDurumu);
      setHava(havaDurumu);
      setTahmin(tahminData);
      setRisk(yeniRisk);
      onHavaDurumuDegisti?.(havaDurumu, yeniRisk);
    } catch (e) {
      const mesaj = e instanceof Error ? e.message : "Bilinmeyen hata";
      setHata(
        mesaj.includes("401") || mesaj.toLowerCase().includes("geçersiz")
          ? "Geçersiz API anahtarı — openweathermap.org'dan yeni anahtar alın (aktivasyon ~2 saat sürebilir)"
          : mesaj.includes("404") || mesaj.toLowerCase().includes("bulunamadı")
          ? `"${aramaMetni}" şehri bulunamadı`
          : mesaj
      );
    } finally {
      setYukluyor(false);
    }
  }, [sehir, apiKey, onHavaDurumuDegisti]);

  return (
    <Card className="wheat-card">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground" style={{ fontFamily: "inherit" }}>
          <Cloud className="h-4 w-4 text-primary" aria-hidden="true" />
          Hava Durumu
          <Badge variant="outline" className="text-xs ml-auto border-primary/30 text-primary">Tarımsal</Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* API Key girişi */}
        <div className="space-y-2">
          <button
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            onClick={() => setApiKeyGoster(!apiKeyGoster)}
            aria-expanded={apiKeyGoster}
          >
            <Key className="h-3.5 w-3.5" aria-hidden="true" />
            OpenWeatherMap API Anahtarı
            {mounted && apiKey && <span className="text-green-600 dark:text-green-400">✓ Kayıtlı</span>}
          </button>
          {apiKeyGoster && (
            <input
              type="password"
              placeholder="API anahtarınızı girin..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="OpenWeatherMap API anahtarı"
            />
          )}
          {!apiKey && (
            <p className="text-xs text-muted-foreground">
              Ücretsiz API anahtarı için{" "}
              <span className="text-primary font-medium">openweathermap.org</span>
              &apos;da kayıt olun.
            </p>
          )}
        </div>

        {/* Şehir arama + autocomplete */}
        <div className="flex gap-2 items-start">
          <div className="relative flex-1">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" aria-hidden="true" />
            {oneriYukluyor && (
              <RefreshCw className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground animate-spin z-10" aria-hidden="true" />
            )}
            <input
              ref={inputRef}
              type="text"
              placeholder="Şehir adı yazın (ör: Çorlu, Konya...)"
              value={sehir}
              onChange={(e) => sehirGuncelle(e.target.value)}
              onKeyDown={klavyeYonet}
              onFocus={() => oneriler.length > 0 && setAcikMenu(true)}
              className="w-full rounded-md border border-border bg-background pl-9 pr-9 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="Şehir adı"
              aria-autocomplete="list"
              aria-expanded={acikMenu}
              aria-controls="sehir-onerileri"
              role="combobox"
              autoComplete="off"
            />

            {/* Dropdown öneriler */}
            {acikMenu && oneriler.length > 0 && (
              <div
                ref={menuRef}
                id="sehir-onerileri"
                role="listbox"
                aria-label="Şehir önerileri"
                className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border border-border bg-card shadow-lg overflow-hidden"
              >
                {oneriler.map((oneri, idx) => (
                  <button
                    key={`${oneri.lat}-${oneri.lon}`}
                    role="option"
                    aria-selected={idx === seciliIdx}
                    onMouseDown={(e) => { e.preventDefault(); oneriSec(oneri); }}
                    onMouseEnter={() => setSeciliIdx(idx)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      idx === seciliIdx
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground hover:bg-muted/60"
                    }`}
                  >
                    <MapPin className={`h-3.5 w-3.5 shrink-0 ${idx === seciliIdx ? "text-primary-foreground" : "text-muted-foreground"}`} aria-hidden="true" />
                    <span className="flex-1 truncate">{oneri.tam}</span>
                    {oneri.ulke === "TR" && (
                      <ChevronDown className={`h-3.5 w-3.5 -rotate-90 shrink-0 ${idx === seciliIdx ? "text-primary-foreground/70" : "text-muted-foreground"}`} aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            onClick={() => havaDurumuYukle()}
            disabled={yukluyor || !sehir.trim() || !apiKey.trim()}
            className="gap-1.5 cursor-pointer shrink-0"
            size="sm"
          >
            {yukluyor
              ? <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
              : <Search className="h-4 w-4" aria-hidden="true" />
            }
            Ara
          </Button>
        </div>

        {/* Hata */}
        {hata && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-3">
            <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" aria-hidden="true" />
            <p className="text-xs text-red-700 dark:text-red-400">{hata}</p>
          </div>
        )}

        {/* Hava durumu sonucu */}
        {hava && risk && (
          <>
            <div className="rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl" role="img" aria-label={durumTurkce(hava.durumKod)}>
                    {havaDurumIkon(hava.durumKod)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-foreground">{hava.sehir}, {hava.ulke}</p>
                    <p className="text-xs text-muted-foreground capitalize">{hava.durum}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-foreground">{hava.sicaklik}°C</p>
                  <p className="text-xs text-muted-foreground">Hissedilen: {hava.hissedilen}°C</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: <Droplets className="h-3.5 w-3.5" />, label: "Nem", value: `${hava.nem}%` },
                { icon: <Wind className="h-3.5 w-3.5" />, label: "Rüzgar", value: `${hava.ruzgarHizi} m/s ${ruzgarYonuHarfi(hava.ruzgarYon)}` },
                { icon: <Eye className="h-3.5 w-3.5" />, label: "Görüş", value: `${(hava.gorununum / 1000).toFixed(1)} km` },
                { icon: <Thermometer className="h-3.5 w-3.5" />, label: "Basınç", value: `${hava.basinc} hPa` },
                { icon: <Cloud className="h-3.5 w-3.5" />, label: "Bulut", value: `${hava.bulutsuluk}%` },
                { icon: <Sun className="h-3.5 w-3.5" />, label: "Güneş", value: `${hava.gunes}–${hava.batis}` },
              ].map(({ icon, label, value }) => (
                <div key={label} className="rounded-lg bg-muted/40 p-2.5 space-y-1">
                  <div className="flex items-center gap-1 text-muted-foreground">{icon}<span className="text-xs">{label}</span></div>
                  <p className="text-xs font-semibold text-foreground">{value}</p>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Tarımsal Risk Değerlendirmesi
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted/40 p-2.5">
                  <p className="text-xs text-muted-foreground mb-1">Don Riski</p>
                  <RiskBadge seviye={risk.donRiski} />
                </div>
                <div className="rounded-lg bg-muted/40 p-2.5">
                  <p className="text-xs text-muted-foreground mb-1">Kuraklık</p>
                  <RiskBadge seviye={risk.kuraklık} />
                </div>
                <div className="rounded-lg bg-muted/40 p-2.5">
                  <p className="text-xs text-muted-foreground mb-1">Buharlaşma</p>
                  <RiskBadge seviye={risk.buharlaşma} />
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 p-3">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs text-amber-700 dark:text-amber-400">{risk.tavsiye}</p>
              </div>
            </div>

            {tahmin.length > 0 && (
              <>
                <Separator />
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    24 Saatlik Tahmin
                  </h3>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {tahmin.slice(0, 6).map((t, i) => (
                      <div
                        key={i}
                        className="flex flex-col items-center gap-1 rounded-lg bg-muted/40 p-2.5 min-w-[72px] shrink-0 text-center"
                      >
                        <p className="text-xs text-muted-foreground">{t.saat}</p>
                        <span className="text-base" role="img" aria-label={durumTurkce(t.durumKod)}>
                          {havaDurumIkon(t.durumKod)}
                        </span>
                        <p className="text-sm font-bold text-foreground">{t.sicaklik}°</p>
                        <p className="text-xs text-muted-foreground">{t.nem}%</p>
                        {t.yagis > 0 && (
                          <p className="text-xs text-blue-600 dark:text-blue-400">{t.yagis.toFixed(1)}mm</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {!hava && !hata && (
          <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
            <Cloud className="h-10 w-10 mb-2 opacity-30" aria-hidden="true" />
            <p className="text-sm">Şehir adı yazarak hava durumunu görüntüleyin</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
