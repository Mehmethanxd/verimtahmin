export interface HavaDurumu {
  sehir: string;
  ulke: string;
  sicaklik: number;        // °C
  hissedilen: number;      // °C
  nem: number;             // %
  ruzgarHizi: number;      // m/s
  ruzgarYon: number;       // derece
  durum: string;           // açık, bulutlu, yağmurlu...
  durumKod: number;
  gorununum: number;       // metre
  bulutsuluk: number;      // %
  basinc: number;          // hPa
  yagis1s?: number;        // mm (son 1 saat)
  gunes: string;           // doğuş saati
  batis: string;           // batış saati
}

export interface TahminNokta {
  tarih: string;
  saat: string;
  sicaklik: number;
  nem: number;
  ruzgar: number;
  yagis: number;
  durum: string;
  durumKod: number;
}

// Tarımsal risk değerlendirmesi
export interface TarimRisk {
  donRiski: "yok" | "dusuk" | "orta" | "yuksek";
  kuraklık: "yok" | "dusuk" | "orta" | "yuksek";
  buharlaşma: "dusuk" | "orta" | "yuksek";
  tavsiye: string;
}

export function tarimRiskDegerlendir(hava: HavaDurumu): TarimRisk {
  const donRiski =
    hava.sicaklik < 0 ? "yuksek"
    : hava.sicaklik < 2 ? "orta"
    : hava.sicaklik < 5 ? "dusuk"
    : "yok";

  const kuraklık =
    hava.nem < 30 ? "yuksek"
    : hava.nem < 45 ? "orta"
    : hava.nem < 60 ? "dusuk"
    : "yok";

  const buharlaşma =
    hava.sicaklik > 30 && hava.nem < 50 ? "yuksek"
    : hava.sicaklik > 20 ? "orta"
    : "dusuk";

  let tavsiye = "";
  if (donRiski === "yuksek") tavsiye = "Don riski! Ekim/gübreleme ertelenebilir.";
  else if (kuraklık === "yuksek") tavsiye = "Yüksek buharlaşma — sulama öncelikli.";
  else if (hava.ruzgarHizi > 8) tavsiye = "Kuvvetli rüzgar — ilaçlama önerilmez.";
  else if (hava.bulutsuluk < 20 && hava.sicaklik > 10) tavsiye = "Güneşli, gübre uygulaması için uygun.";
  else tavsiye = "Tarım faaliyetleri için uygun koşullar.";

  return { donRiski, kuraklık, buharlaşma, tavsiye };
}

export function durumTurkce(kod: number): string {
  if (kod >= 200 && kod < 300) return "Gök gürültülü fırtına";
  if (kod >= 300 && kod < 400) return "Çisenti";
  if (kod >= 500 && kod < 510) return "Yağmurlu";
  if (kod === 511) return "Dondurucu yağmur";
  if (kod >= 511 && kod < 600) return "Sağanak";
  if (kod >= 600 && kod < 700) return "Karlı";
  if (kod === 701) return "Sisli";
  if (kod === 741) return "Yoğun sis";
  if (kod === 800) return "Açık";
  if (kod === 801) return "Az bulutlu";
  if (kod === 802) return "Parçalı bulutlu";
  if (kod >= 803) return "Bulutlu";
  return "Bilinmiyor";
}

export function ruzgarYonuHarfi(derece: number): string {
  const yonler = ["K", "KD", "D", "GD", "G", "GB", "B", "KB"];
  return yonler[Math.round(derece / 45) % 8];
}

export async function havaDurumuGetir(sehir: string, apiKey: string): Promise<HavaDurumu> {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(sehir)}&appid=${apiKey}&units=metric&lang=tr`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 401) throw new Error("Geçersiz API anahtarı (401)");
    if (res.status === 404) throw new Error(`"${sehir}" şehri bulunamadı (404)`);
    if (res.status === 429) throw new Error("Çok fazla istek — biraz bekleyin (429)");
    throw new Error(`Hava durumu alınamadı (HTTP ${res.status})`);
  }
  const d = await res.json();

  const tarihOlustur = (unix: number) =>
    new Date(unix * 1000).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

  return {
    sehir: d.name,
    ulke: d.sys.country,
    sicaklik: Math.round(d.main.temp * 10) / 10,
    hissedilen: Math.round(d.main.feels_like * 10) / 10,
    nem: d.main.humidity,
    ruzgarHizi: Math.round(d.wind.speed * 10) / 10,
    ruzgarYon: d.wind.deg ?? 0,
    durum: d.weather[0].description,
    durumKod: d.weather[0].id,
    gorununum: d.visibility ?? 10000,
    bulutsuluk: d.clouds.all,
    basinc: d.main.pressure,
    yagis1s: d.rain?.["1h"],
    gunes: tarihOlustur(d.sys.sunrise),
    batis: tarihOlustur(d.sys.sunset),
  };
}

export interface SehirOneri {
  isim: string;      // şehir adı
  ulke: string;      // TR, DE...
  bolge?: string;    // eyalet/il
  lat: number;
  lon: number;
  tam: string;       // görünen etiket
}

export async function sehirOnerisiGetir(sorgu: string, apiKey: string): Promise<SehirOneri[]> {
  if (sorgu.trim().length < 2) return [];

  const parse = (d: unknown[]): SehirOneri[] =>
    (d as Array<{
      name: string; country: string; state?: string; local_names?: Record<string, string>; lat: number; lon: number;
    }>).map((item) => {
      const gorünenIsim = item.local_names?.tr ?? item.name;
      const bolge = item.state ? `, ${item.state}` : "";
      return {
        isim: item.name,
        ulke: item.country,
        bolge: item.state,
        lat: item.lat,
        lon: item.lon,
        tam: `${gorünenIsim}${bolge}, ${item.country}`,
      };
    });

  // Türkiye öncelikli: iki paralel istek — biri ",TR" ekli diğeri global
  const [trRes, globalRes] = await Promise.all([
    fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(sorgu)},TR&limit=5&appid=${apiKey}`),
    fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(sorgu)}&limit=5&appid=${apiKey}`),
  ]);

  const trData = trRes.ok ? parse(await trRes.json()) : [];
  const globalData = globalRes.ok ? parse(await globalRes.json()) : [];

  // TR sonuçları başa, tekrar edenleri çıkar (lat/lon bazında)
  const gosterilen = new Set<string>();
  const birlesik: SehirOneri[] = [];

  for (const s of [...trData, ...globalData]) {
    const anahtar = `${s.lat.toFixed(2)}-${s.lon.toFixed(2)}`;
    if (!gosterilen.has(anahtar)) {
      gosterilen.add(anahtar);
      birlesik.push(s);
    }
  }

  return birlesik.slice(0, 6);
}

export async function tahminGetir(sehir: string, apiKey: string): Promise<TahminNokta[]> {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(sehir)}&appid=${apiKey}&units=metric&cnt=8&lang=tr`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Tahmin alınamadı (HTTP ${res.status})`);
  const d = await res.json();

  return d.list.map((item: {
    dt: number;
    main: { temp: number; humidity: number };
    wind: { speed: number };
    rain?: { "3h"?: number };
    weather: Array<{ description: string; id: number }>;
  }) => {
    const dt = new Date(item.dt * 1000);
    return {
      tarih: dt.toLocaleDateString("tr-TR", { weekday: "short", day: "numeric", month: "short" }),
      saat: dt.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
      sicaklik: Math.round(item.main.temp),
      nem: item.main.humidity,
      ruzgar: Math.round(item.wind.speed * 10) / 10,
      yagis: item.rain?.["3h"] ?? 0,
      durum: item.weather[0].description,
      durumKod: item.weather[0].id,
    };
  });
}
