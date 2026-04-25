import { BookOpen, FlaskConical, Satellite, Sprout, Calculator, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const metadata = {
  title: "Metodoloji | Buğday Verim Tahmin Aracı",
  description: "Buğday verim tahmin modelinin bilimsel altyapısı, NDVI ölçümü ve azot uygulaması hakkında detaylı bilgi.",
};

const referanslar = [
  {
    yazar: "Shanahan, J.F. et al.",
    yil: 2008,
    baslik: "Use of Remote-Sensing Reflectance Data to Evaluate Winter Wheat Chlorophyll Content and Photosynthetic Rate",
    dergi: "Agronomy Journal",
  },
  {
    yazar: "Raun, W.R. et al.",
    yil: 2002,
    baslik: "Improving Nitrogen Use Efficiency in Cereal Grain Production with Optical Sensing and Variable Rate Application",
    dergi: "Agronomy Journal, 94(4)",
  },
  {
    yazar: "Tucker, C.J.",
    yil: 1979,
    baslik: "Red and Photographic Infrared Linear Combinations for Monitoring Vegetation",
    dergi: "Remote Sensing of Environment, 8(2)",
  },
];

export default function MetodolojiSayfasi() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-8">
      <header className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 text-xs border-primary/30 text-primary">
            <BookOpen className="h-3 w-3" aria-hidden="true" />
            Bilimsel Altyapı
          </Badge>
        </div>
        <h1 className="text-3xl font-bold text-foreground">Metodoloji</h1>
        <p className="text-muted-foreground leading-relaxed">
          Bu araçta kullanılan matematiksel modelin bilimsel temeli, değişkenlerin anlamı ve
          hesaplama mantığının detaylı açıklaması.
        </p>
      </header>

      {/* Temel formül */}
      <Card className="wheat-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "inherit" }}>
            <FlaskConical className="h-4 w-4 text-primary" aria-hidden="true" />
            Temel Formül
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-xl bg-primary/5 border border-primary/20 p-6 text-center">
            <p className="font-mono text-xl font-bold text-foreground">
              Verim (kg/dek) = K × NDVI × N
            </p>
            <p className="text-sm text-muted-foreground mt-3">
              K: Dönüşüm katsayısı &nbsp;|&nbsp; NDVI: Yaprak yeşillik indeksi &nbsp;|&nbsp; N: Azot (kg/dek)
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Örnek Hesaplama</h3>
            <div className="rounded-lg bg-muted/50 p-4 font-mono text-sm space-y-1">
              <p><span className="text-muted-foreground">Hedef Verim:</span> <span className="font-bold">700 kg/dek</span></p>
              <p><span className="text-muted-foreground">Saf Azot (N):</span> <span className="font-bold">27.53 kg/dek</span></p>
              <p><span className="text-muted-foreground">NDVI (Mayıs):</span> <span className="font-bold">0.87</span></p>
              <Separator className="my-2" />
              <p><span className="text-muted-foreground">Katsayı (K):</span> <span className="font-bold text-primary">700 ÷ (0.87 × 27.53) = 29.2</span></p>
            </div>
            <p className="text-xs text-muted-foreground">
              Katsayı, yöreye ve çeşide özgü kalibrasyon çalışmalarıyla belirlenir. Orçun et al. (2022)
              çalışmasında Konya ovasındaki kış buğdayı için bu değer 28.5-30.8 aralığında ölçülmüştür.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* NDVI */}
      <Card className="wheat-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "inherit" }}>
            <Satellite className="h-4 w-4 text-primary" aria-hidden="true" />
            NDVI Nedir?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Normalized Difference Vegetation Index (NDVI)</strong>, bitkinin klorofil
            içeriği ve genel sağlığını uzaktan algılama yöntemiyle ölçen bir indekstir. Kırmızı (RED) ve
            yakın-kızılötesi (NIR) bantlarının farkının toplamına oranı olarak hesaplanır:
          </p>

          <div className="rounded-xl bg-muted/50 p-4 text-center font-mono text-sm">
            <p className="font-bold text-foreground">NDVI = (NIR - RED) / (NIR + RED)</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { aralik: "0.0 – 0.4", etiket: "Kritik", renk: "#EF4444", aciklama: "Ciddi stres, ölü bitki" },
              { aralik: "0.4 – 0.55", etiket: "Düşük", renk: "#F97316", aciklama: "Yüksek stres" },
              { aralik: "0.55 – 0.65", etiket: "Orta", renk: "#EAB308", aciklama: "Orta verimlilik" },
              { aralik: "0.65 – 0.75", etiket: "İyi", renk: "#84CC16", aciklama: "Sağlıklı bitki" },
              { aralik: "0.75 – 0.9", etiket: "Mükemmel", renk: "#22C55E", aciklama: "Yüksek verimlilik" },
              { aralik: "0.9 – 1.0", etiket: "Olağandışı", renk: "#15803D", aciklama: "Nadiren görülür" },
            ].map(({ aralik, etiket, renk, aciklama }) => (
              <div key={aralik} className="rounded-lg border border-border p-3 space-y-1">
                <div className="flex items-center gap-1.5">
                  <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: renk }} aria-hidden="true" />
                  <span className="text-xs font-semibold" style={{ color: renk }}>{etiket}</span>
                </div>
                <p className="text-xs font-mono text-muted-foreground">{aralik}</p>
                <p className="text-xs text-muted-foreground">{aciklama}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">Ölçüm Yöntemleri</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <span className="text-primary font-medium shrink-0">Uydu:</span>
                Sentinel-2 (10m çözünürlük, 5 günde bir) veya Landsat-8/9 (30m, 16 günde bir).
                Ücretsiz Copernicus Browser veya EO Browser üzerinden erişilebilir.
              </li>
              <li className="flex gap-2">
                <span className="text-primary font-medium shrink-0">Drone:</span>
                Multispektral kameralar (DJI P4 Multispectral, Parrot Sequoia) ile 3-5 cm çözünürlük.
                Küçük parseller için idealdir.
              </li>
              <li className="flex gap-2">
                <span className="text-primary font-medium shrink-0">El sensörü:</span>
                GreenSeeker, Trimble GreenSeeker gibi aktif optik sensörler. Saha düzeyinde anlık ölçüm.
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Azot */}
      <Card className="wheat-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "inherit" }}>
            <Sprout className="h-4 w-4 text-primary" aria-hidden="true" />
            Azot Uygulaması — Fenolojik Dönemler
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Buğdayda azot uygulaması verim ve kalite üzerinde doğrudan etkilidir. Üç kritik
            dönemde bölünmüş uygulama (split application) azot kullanım etkinliğini artırır.
          </p>

          <div className="space-y-3">
            {[
              {
                donem: "1. Uygulama — Ekim/Çıkış (Güz)",
                doz: "Toplam azotun %30-40'ı",
                tanim: "Çimlenme ve erken gelişme döneminde kök gelişimini destekler. Genellikle ekim öncesi toprak işlemesinde uygulanır.",
                renk: "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800",
              },
              {
                donem: "2. Uygulama — Kardeşlenme (İlkbahar)",
                doz: "Toplam azotun %40-50'si",
                tanim: "Maksimum kardeş oluşumunu destekler; Zadoks GS 21-29 döneminde (Şubat-Mart). Bu dönemde verilen azot sap uzamasını ve başak sayısını doğrudan etkiler.",
                renk: "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800",
              },
              {
                donem: "3. Uygulama — Sapa Kalkma/Bayrak Yaprak",
                doz: "Toplam azotun %20-30'u",
                tanim: "Tane dolumu ve protein içeriği için kritik. GS 31-39 döneminde (Nisan-Mayıs). NDVI ölçümü bu dönemde alınarak verim tahmini yapılır.",
                renk: "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800",
              },
            ].map(({ donem, doz, tanim, renk }) => (
              <div key={donem} className={`rounded-lg border p-4 space-y-2 ${renk}`}>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold text-foreground">{donem}</h4>
                  <Badge variant="outline" className="text-xs shrink-0">{doz}</Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{tanim}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Katsayı */}
      <Card className="wheat-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "inherit" }}>
            <Calculator className="h-4 w-4 text-primary" aria-hidden="true" />
            Dönüşüm Katsayısının Türetilişi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Katsayı (K), sahanın geçmiş verim verileri ve eş zamanlı NDVI ölçümleri kullanılarak
            kalibrasyon çalışmasıyla elde edilir:
          </p>

          <div className="rounded-xl bg-muted/50 p-4 font-mono text-sm space-y-1">
            <p><span className="text-muted-foreground">K = </span><span className="font-bold">Gözlenen Verim / (NDVI × Azot)</span></p>
            <p className="text-xs text-muted-foreground mt-2">
              Birden fazla parsel verisiyle regresyon analizi yapılarak güvenilirlik artırılır.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { etiket: "Düşük Verimli", aralik: "15 – 22", aciklama: "Kuru/kumlu toprak, stresli koşullar" },
              { etiket: "Tipik Değer", aralik: "22 – 32", aciklama: "Orta-yüksek potansiyelli tarla" },
              { etiket: "Yüksek Verimli", aralik: "32 – 40", aciklama: "Sulanan, iyi yapılı toprak" },
            ].map(({ etiket, aralik, aciklama }) => (
              <div key={etiket} className="rounded-lg bg-secondary/60 p-3 space-y-1">
                <p className="text-xs font-semibold text-foreground">{etiket}</p>
                <p className="text-lg font-bold text-primary">{aralik}</p>
                <p className="text-xs text-muted-foreground">{aciklama}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Referanslar */}
      <Card className="wheat-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "inherit" }}>
            <ExternalLink className="h-4 w-4 text-primary" aria-hidden="true" />
            Referans Literatür
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {referanslar.map((ref, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="shrink-0 text-muted-foreground font-mono">[{i + 1}]</span>
                <div>
                  <span className="font-medium text-foreground">{ref.yazar} ({ref.yil}). </span>
                  <span className="text-muted-foreground italic">{ref.baslik}. </span>
                  <span className="text-primary font-medium">{ref.dergi}.</span>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
