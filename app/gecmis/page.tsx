"use client";

import { useState } from "react";
import { History, Trash2, Search, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useScenarioStore } from "@/store/useScenarioStore";
import { formatSayi, formatPara } from "@/lib/calculations";
import { HEDEF_VERIM } from "@/lib/constants";
import { ndviDurumBul } from "@/lib/calculations";
import { toast } from "sonner";

export default function GecmisSayfasi() {
  const { gecmisKayitlar, gecmisKayitSil, tumGecmisiTemizle } = useScenarioStore();
  const [aramaMetni, setAramaMetni] = useState("");
  const [siralama, setSiralama] = useState<"tarih" | "verim" | "gelir">("tarih");

  const filtreliKayitlar = gecmisKayitlar
    .filter((k) => {
      if (!aramaMetni) return true;
      const metin = aramaMetni.toLowerCase();
      return (
        k.isim.toLowerCase().includes(metin) ||
        (k.parselAdi?.toLowerCase().includes(metin) ?? false) ||
        (k.notlar?.toLowerCase().includes(metin) ?? false)
      );
    })
    .sort((a, b) => {
      if (siralama === "tarih") return new Date(b.tarih).getTime() - new Date(a.tarih).getTime();
      if (siralama === "verim") return b.sonuc.verim - a.sonuc.verim;
      return b.sonuc.gelir - a.sonuc.gelir;
    });

  const kayitSil = (id: string, isim: string) => {
    gecmisKayitSil(id);
    toast.success(`"${isim}" kaydı silindi`);
  };

  const tumunuTemizle = () => {
    if (gecmisKayitlar.length === 0) return;
    tumGecmisiTemizle();
    toast.success("Tüm geçmiş temizlendi");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <header className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1.5 text-xs border-primary/30 text-primary">
                <History className="h-3 w-3" aria-hidden="true" />
                {gecmisKayitlar.length} Kayıt
              </Badge>
            </div>
            <h1 className="text-3xl font-bold text-foreground">Geçmiş Kayıtlar</h1>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 cursor-pointer text-destructive hover:text-destructive border-destructive/30 hover:border-destructive"
            onClick={tumunuTemizle}
            disabled={gecmisKayitlar.length === 0}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Tümünü Temizle
          </Button>
        </div>
        <p className="text-muted-foreground text-sm">
          Kaydedilen tüm hesaplama geçmişi. Veriler tarayıcınızda saklanır.
        </p>
      </header>

      {/* Arama ve sıralama */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            placeholder="Senaryo veya parsel ara..."
            value={aramaMetni}
            onChange={(e) => setAramaMetni(e.target.value)}
            className="w-full rounded-lg border border-border bg-background pl-9 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="Geçmiş kayıtlarda ara"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
          <select
            value={siralama}
            onChange={(e) => setSiralama(e.target.value as typeof siralama)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
            aria-label="Sıralama seçimi"
          >
            <option value="tarih">En Yeni</option>
            <option value="verim">En Yüksek Verim</option>
            <option value="gelir">En Yüksek Gelir</option>
          </select>
        </div>
      </div>

      {/* Kayıt listesi */}
      {filtreliKayitlar.length === 0 ? (
        <Card className="wheat-card">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <History className="h-12 w-12 text-muted-foreground/40 mb-4" aria-hidden="true" />
            <p className="text-sm font-medium text-muted-foreground">
              {aramaMetni ? "Aramayla eşleşen kayıt bulunamadı" : "Henüz kayıt yok"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Ana sayfadan hesap yapıp senaryo kaydedince burada görünür
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtreliKayitlar.map((kayit) => {
            const yuzde = Math.round(kayit.sonuc.verim / HEDEF_VERIM * 100);
            const ndviDurum = ndviDurumBul(kayit.giris.ndvi);
            const tarih = new Date(kayit.tarih);
            const tarihStr = tarih.toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" });
            const saatStr = tarih.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

            return (
              <Card key={kayit.id} className="wheat-card">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-3">
                      {/* Başlık satırı */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-foreground">{kayit.isim}</h3>
                        {kayit.parselAdi && (
                          <Badge variant="outline" className="text-xs h-5">
                            {kayit.parselAdi}
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground ml-auto">
                          {tarihStr} — {saatStr}
                        </span>
                      </div>

                      {/* Değerler */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="rounded-lg bg-muted/40 px-3 py-2">
                          <p className="text-xs text-muted-foreground">Azot</p>
                          <p className="text-sm font-bold text-foreground">{kayit.giris.azot.toFixed(1)} kg/dek</p>
                        </div>
                        <div className="rounded-lg bg-muted/40 px-3 py-2">
                          <p className="text-xs text-muted-foreground">NDVI</p>
                          <p className="text-sm font-bold" style={{ color: ndviDurum.renk }}>
                            {kayit.giris.ndvi.toFixed(2)} — {ndviDurum.etiket}
                          </p>
                        </div>
                        <div className="rounded-lg bg-primary/5 border border-primary/20 px-3 py-2">
                          <p className="text-xs text-muted-foreground">Verim</p>
                          <p className="text-sm font-bold text-primary">{formatSayi(kayit.sonuc.verim, 1)} kg/dek</p>
                        </div>
                        <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 px-3 py-2">
                          <p className="text-xs text-muted-foreground">Gelir</p>
                          <p className="text-sm font-bold text-amber-700 dark:text-amber-400">
                            ₺{formatPara(kayit.sonuc.dekarGelir)}/dek
                          </p>
                        </div>
                      </div>

                      {/* Alt bilgi */}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>Arazi: {kayit.giris.arazi} dek</span>
                        <span>•</span>
                        <span>Fiyat: {kayit.giris.bugdayFiyati} TL/kg</span>
                        <span>•</span>
                        <span className={`font-medium ${yuzde >= 100 ? "text-green-700 dark:text-green-400" : yuzde >= 75 ? "text-amber-600" : "text-red-600"}`}>
                          Hedefe %{yuzde}
                        </span>
                        <span>•</span>
                        <span>Toplam: ₺{formatPara(kayit.sonuc.gelir)}</span>
                      </div>

                      {kayit.notlar && (
                        <p className="text-xs text-muted-foreground italic border-l-2 border-border pl-3">
                          {kayit.notlar}
                        </p>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 cursor-pointer text-muted-foreground hover:text-destructive"
                      onClick={() => kayitSil(kayit.id, kayit.isim)}
                      aria-label={`${kayit.isim} kaydını sil`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
