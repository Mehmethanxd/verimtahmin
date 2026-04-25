"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Senaryo, GecmisKayit, HesaplamaGiris, HesaplaSonuc, BiyolojikGiris, BiyolojikSonuc } from "@/lib/types";

interface ScenarioState {
  senaryolar: Senaryo[];
  gecmisKayitlar: GecmisKayit[];
  seciliSenaryoIds: string[];

  senaryoEkle: (isim: string, parselAdi: string, giris: HesaplamaGiris, sonuc: HesaplaSonuc) => void;
  biyolojikSenaryoEkle: (isim: string, parselAdi: string, giris: BiyolojikGiris, sonuc: BiyolojikSonuc) => void;
  senaryoSil: (id: string) => void;
  senaryoSec: (id: string) => void;
  senaryoSecimKaldir: (id: string) => void;
  tumSenaryolariTemizle: () => void;

  gecmisKayitEkle: (parselAdi: string, giris: HesaplamaGiris, sonuc: HesaplaSonuc, notlar?: string) => void;
  gecmisKayitSil: (id: string) => void;
  tumGecmisiTemizle: () => void;
}

export const useScenarioStore = create<ScenarioState>()(
  persist(
    (set) => ({
      senaryolar: [],
      gecmisKayitlar: [],
      seciliSenaryoIds: [],

      senaryoEkle: (isim, parselAdi, giris, sonuc) =>
        set((state) => ({
          senaryolar: [
            ...state.senaryolar,
            {
              id: crypto.randomUUID(),
              isim,
              parselAdi,
              tarih: new Date().toISOString(),
              model: "katsayi" as const,
              giris,
              sonuc,
            },
          ],
        })),

      biyolojikSenaryoEkle: (isim, parselAdi, giris, sonuc) =>
        set((state) => ({
          senaryolar: [
            ...state.senaryolar,
            {
              id: crypto.randomUUID(),
              isim,
              parselAdi,
              tarih: new Date().toISOString(),
              model: "biyolojik" as const,
              giris: {
                azot: giris.azot,
                ndvi: giris.mevcutNdvi,
                katsayi: 0,
                bugdayFiyati: giris.bugdayFiyati,
                arazi: giris.arazi,
              },
              sonuc: {
                verim: sonuc.tahminiVerim,
                toplamUretim: sonuc.toplamUretim,
                gelir: sonuc.gelir,
                dekarGelir: sonuc.dekarGelir,
              },
              biyolojikGiris: giris,
              biyolojikSonuc: sonuc,
            },
          ],
        })),

      senaryoSil: (id) =>
        set((state) => ({
          senaryolar: state.senaryolar.filter((s) => s.id !== id),
          seciliSenaryoIds: state.seciliSenaryoIds.filter((sid) => sid !== id),
        })),

      senaryoSec: (id) =>
        set((state) => ({
          seciliSenaryoIds:
            state.seciliSenaryoIds.includes(id)
              ? state.seciliSenaryoIds
              : [...state.seciliSenaryoIds, id].slice(-3), // max 3 senaryo
        })),

      senaryoSecimKaldir: (id) =>
        set((state) => ({
          seciliSenaryoIds: state.seciliSenaryoIds.filter((sid) => sid !== id),
        })),

      tumSenaryolariTemizle: () => set({ senaryolar: [], seciliSenaryoIds: [] }),

      gecmisKayitEkle: (parselAdi, giris, sonuc, notlar) =>
        set((state) => ({
          gecmisKayitlar: [
            {
              id: crypto.randomUUID(),
              isim: parselAdi || "İsimsiz Hesaplama",
              parselAdi,
              tarih: new Date().toISOString(),
              model: "katsayi" as const,
              giris,
              sonuc,
              notlar,
            },
            ...state.gecmisKayitlar,
          ].slice(0, 100), // max 100 kayıt
        })),

      gecmisKayitSil: (id) =>
        set((state) => ({
          gecmisKayitlar: state.gecmisKayitlar.filter((k) => k.id !== id),
        })),

      tumGecmisiTemizle: () => set({ gecmisKayitlar: [] }),
    }),
    {
      name: "bugday-verim-store",
    }
  )
);
