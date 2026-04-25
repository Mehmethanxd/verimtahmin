"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wheat, BarChart3, BookOpen, History, Menu, X, Sun, Moon } from "lucide-react";
import { useState } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Hesaplayıcı", icon: Wheat },
  { href: "/metodoloji", label: "Metodoloji", icon: BookOpen },
  { href: "/karsilastirma", label: "Karşılaştırma", icon: BarChart3 },
  { href: "/gecmis", label: "Geçmiş", icon: History },
];

export function Header() {
  const pathname = usePathname();
  const [menuAcik, setMenuAcik] = useState(false);
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Wheat className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-bold text-foreground leading-tight" style={{ fontFamily: "Merriweather, serif" }}>
                Buğday Verim
              </div>
              <div className="text-xs text-muted-foreground">Tahmin Aracı</div>
            </div>
          </Link>

          {/* Masaüstü Nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Ana navigasyon">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer",
                  pathname === href
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
                aria-current={pathname === href ? "page" : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>

          {/* Sağ aksiyonlar */}
          <div className="flex items-center gap-2">
            {/* Tema değiştirici */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Tema değiştir"
              className="cursor-pointer"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" aria-hidden="true" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" aria-hidden="true" />
            </Button>

            {/* Mobil menu butonu */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden cursor-pointer"
              onClick={() => setMenuAcik(!menuAcik)}
              aria-label={menuAcik ? "Menüyü kapat" : "Menüyü aç"}
              aria-expanded={menuAcik}
            >
              {menuAcik ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobil menü */}
      {menuAcik && (
        <div className="md:hidden border-t border-border bg-card px-4 py-3">
          <nav className="flex flex-col gap-1" aria-label="Mobil navigasyon">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuAcik(false)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer",
                  pathname === href
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
                aria-current={pathname === href ? "page" : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
