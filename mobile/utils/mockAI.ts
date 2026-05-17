// Bu dosya backend'imize istek atıp AI önerileri alır

export type AIOneri = {
  sanatci: string;
  sarki: string;
  sebep: string;
};

export type AICevap = {
  aciklama: string;
  oneriler: AIOneri[];
};

export type KullaniciCevaplari = {
  tur?: string;
  mood?: string;
  aktivite?: string;
  dil?: string;
  yazili?: string[];
};

// ÖNEMLİ: Kendi IP'ni yaz! (ipconfig komutundan alacaksın)
const BACKEND_URL = "http://192.168.1.7:3000";

export async function aiOneriGetir(
  cevaplar: KullaniciCevaplari,
): Promise<AICevap> {
  try {
    const response = await fetch(`${BACKEND_URL}/oneri-al`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        cevaplar: {
          tur: cevaplar.tur,
          mood: cevaplar.mood,
          aktivite: cevaplar.aktivite,
          dil: cevaplar.dil,
        },
        yaziliCevaplar: cevaplar.yazili || [],
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend hatası: ${response.status}`);
    }

    const data: AICevap = await response.json();
    return data;
  } catch (error) {
    console.error("AI öneri hatası:", error);
    // Hata durumunda boş cevap
    return {
      aciklama: "Öneriler alınırken bir hata oluştu. Lütfen tekrar dene.",
      oneriler: [],
    };
  }
}
