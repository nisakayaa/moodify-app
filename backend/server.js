const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

app.get("/", (req, res) => {
  res.json({ mesaj: "Moodify Backend çalışıyor! 🎵" });
});

app.post("/oneri-al", async (req, res) => {
  try {
    const { cevaplar, yaziliCevaplar } = req.body;

    const turText = cevaplar.tur === "muzik" ? "müzik" : "podcast";
    const moodMap = {
      mutlu: "mutlu",
      huzunlu: "hüzünlü",
      enerjik: "enerjik",
      sakin: "sakin",
      karisik: "karışık duygular içinde",
    };
    const aktiviteMap = {
      temizlik: "temizlik yaparken",
      calismak: "çalışırken",
      chill: "dinlenirken",
      spor: "spor yaparken",
      yuruyus: "yürürken",
      araba: "araba yolculuğunda",
      agliyorum: "duygusal bir anında",
      overthink: "çok düşünürken",
    };
    const dilMap = {
      turkce: "Türkçe",
      yabanci: "yabancı (İngilizce vb.)",
      farketmez: "hangi dilde olursa olsun",
    };

    const mood = moodMap[cevaplar.mood] || cevaplar.mood;
    const aktivite = aktiviteMap[cevaplar.aktivite] || cevaplar.aktivite;
    const dil = dilMap[cevaplar.dil] || cevaplar.dil;

    let yaziliKisim = "";
    if (yaziliCevaplar && yaziliCevaplar.length > 0) {
      yaziliKisim = `

Kullanıcı ayrıca şu detayları paylaştı:
1. Düşündüğü şey: "${yaziliCevaplar[0] || "-"}"
2. Seanstan beklentisi: "${yaziliCevaplar[1] || "-"}"
3. Olmak istediği ruh hali: "${yaziliCevaplar[2] || "-"}"
4. Sevdiği tarz: "${yaziliCevaplar[3] || "-"}"`;
    }

    const prompt = `Sen bir müzik küratörüsün. Kullanıcı ${mood} bir şekilde ${aktivite} ve ${dil} ${turText} dinlemek istiyor.${yaziliKisim}

Kullanıcıya tam 5 tane ${turText} öner. SADECE aşağıdaki JSON formatında cevap ver, başka hiçbir şey yazma:

{
  "aciklama": "Kısa bir açıklama (1-2 cümle), neden bu önerileri seçtiğini anlat",
  "oneriler": [
    {
      "sanatci": "Sanatçı/Yapımcı adı",
      "sarki": "Şarkı/Podcast bölümü adı",
      "sebep": "Kullanıcı için neden uygun (1 cümle)"
    }
  ]
}

Gerçek, var olan şarkıları/podcastleri öner. Dil tercihine uy. Yalnızca JSON döndür.`;

    console.log("📝 Prompt Gemini'ye gönderiliyor...");

    // Otomatik retry: 3 kere dene
    let result;
    let lastError;
    for (let deneme = 1; deneme <= 3; deneme++) {
      try {
        result = await model.generateContent(prompt);
        console.log(`✅ Gemini'den cevap geldi (deneme ${deneme})`);
        break;
      } catch (err) {
        lastError = err;
        console.log(`⚠️ Deneme ${deneme} başarısız: ${err.message}`);
        if (deneme < 3) {
          await new Promise((r) => setTimeout(r, 2000));
        }
      }
    }

    if (!result) {
      throw lastError;
    }

    const response = result.response;
    let text = response.text();

    text = text
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .trim();
    const aiCevap = JSON.parse(text);

    res.json(aiCevap);
  } catch (error) {
    console.error("❌ Hata:", error);
    res.status(500).json({
      hata: "AI önerisi alınamadı",
      detay: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`🎵 Moodify Backend çalışıyor: http://localhost:${PORT}`);
});
