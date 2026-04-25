import { Wheat, FlaskConical } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
              <Wheat className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
            </div>
            <span className="text-sm text-muted-foreground">
              Buğday Verim Tahmin Aracı
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link href="/metodoloji" className="hover:text-foreground transition-colors cursor-pointer">
              Metodoloji
            </Link>
            <Link href="/karsilastirma" className="hover:text-foreground transition-colors cursor-pointer">
              Karşılaştırma
            </Link>
            <Link href="/gecmis" className="hover:text-foreground transition-colors cursor-pointer">
              Geçmiş
            </Link>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bilimsel model: K × NDVI × N</span>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
          Tarım mühendisleri ve çiftçiler için profesyonel verim tahmin aracı.
          Hesaplamalar referans amaçlıdır.
        </div>
      </div>
    </footer>
  );
}
