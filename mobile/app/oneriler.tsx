import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { AICevap, aiOneriGetir } from "../utils/mockAI";

const okunabilir: Record<string, string> = {
  muzik: "🎵 Müzik",
  podcast: "🎙️ Podcast",
  mutlu: "😊 Mutlu",
  huzunlu: "😔 Hüzünlü",
  enerjik: "⚡ Enerjik",
  sakin: "😌 Sakin",
  karisik: "🌀 Karışık",
  temizlik: "🧹 Temizlik",
  calismak: "💻 Çalışıyor",
  chill: "🌿 Chill",
  spor: "💪 Spor",
  yuruyus: "🚶 Yürüyüş",
  araba: "🚗 Araba",
  agliyorum: "🥲 Ağlıyor",
  overthink: "💭 Overthink",
  turkce: "🇹🇷 Türkçe",
  yabanci: "🌍 Yabancı",
  farketmez: "🤷 Fark etmez",
};

const devamSoruEtiketleri = ["Düşünce", "İstek", "Hedef ruh hali", "Tarz"];

type Cevaplar = {
  tur?: string;
  mood?: string;
  aktivite?: string;
  dil?: string;
};

function kisalt(metin: string, kelimeSayisi: number = 5): string {
  const kelimeler = metin.trim().split(/\s+/);
  if (kelimeler.length <= kelimeSayisi) return metin;
  return kelimeler.slice(0, kelimeSayisi).join(" ") + "...";
}

export default function OnerilerEkrani() {
  const params = useLocalSearchParams<{
    cevaplar?: string;
    yaziliCevaplar?: string;
  }>();
  const router = useRouter();

  const cevaplarStr =
    typeof params.cevaplar === "string" ? params.cevaplar : "{}";
  const cevaplar: Cevaplar = JSON.parse(cevaplarStr);

  const yaziliStr =
    typeof params.yaziliCevaplar === "string" ? params.yaziliCevaplar : "";
  const yaziliCevaplar: string[] = yaziliStr ? JSON.parse(yaziliStr) : [];
  const yaziliVarMi = yaziliCevaplar.length > 0;

  const goster = (key?: string) => (key ? okunabilir[key] || "-" : "-");

  const [aiCevap, setAiCevap] = useState<AICevap | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    const cagir = async () => {
      setYukleniyor(true);
      const cevap = await aiOneriGetir({
        ...cevaplar,
        yazili: yaziliCevaplar,
      });
      setAiCevap(cevap);
      setYukleniyor(false);
    };
    cagir();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.icerik}>
      <Text style={styles.baslik}>Senin İçin Hazırlandı 🎯</Text>
      <Text style={styles.altBaslik}>İşte paylaştıkların:</Text>

      <View style={styles.ozetKart}>
        <View style={styles.satir}>
          <Text style={styles.etiket}>Tür</Text>
          <Text style={styles.deger}>{goster(cevaplar.tur)}</Text>
        </View>
        <View style={styles.ayirici} />
        <View style={styles.satir}>
          <Text style={styles.etiket}>Ruh Hali</Text>
          <Text style={styles.deger}>{goster(cevaplar.mood)}</Text>
        </View>
        <View style={styles.ayirici} />
        <View style={styles.satir}>
          <Text style={styles.etiket}>Aktivite</Text>
          <Text style={styles.deger}>{goster(cevaplar.aktivite)}</Text>
        </View>
        <View style={styles.ayirici} />
        <View style={styles.satir}>
          <Text style={styles.etiket}>Dil</Text>
          <Text style={styles.deger}>{goster(cevaplar.dil)}</Text>
        </View>
      </View>

      {yaziliVarMi && (
        <View style={styles.hikayeKart}>
          <Text style={styles.hikayeBaslik}>Senin Hikayenden Notlar ✍️</Text>
          {yaziliCevaplar.map((cevap, index) => (
            <View key={index} style={styles.hikayeSatir}>
              <Text style={styles.hikayeCevap}>"{kisalt(cevap, 5)}"</Text>
              <Text style={styles.hikayeTip}>
                {devamSoruEtiketleri[index] || `Not ${index + 1}`}
              </Text>
            </View>
          ))}
        </View>
      )}

      {yukleniyor ? (
        <View style={styles.yukleniyorKart}>
          <ActivityIndicator size="large" color="#c9a961" />
          <Text style={styles.yukleniyorYazi}>AI senin için düşünüyor...</Text>
          <Text style={styles.yukleniyorAlt}>Birkaç saniye sürebilir ✨</Text>
        </View>
      ) : aiCevap && aiCevap.oneriler.length > 0 ? (
        <View style={styles.oneriBolum}>
          <Text style={styles.oneriAciklama}>{aiCevap.aciklama}</Text>
          {aiCevap.oneriler.map((item, index) => (
            <View key={index} style={styles.oneriKart}>
              <Text style={styles.oneriSira}>#{index + 1}</Text>
              <Text style={styles.oneriSarki}>{item.sarki}</Text>
              <Text style={styles.oneriSanatci}>{item.sanatci}</Text>
              <Text style={styles.oneriSebep}>"{item.sebep}"</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.hataKart}>
          <Text style={styles.hataYazi}>😔 Öneriler alınamadı</Text>
          <Text style={styles.hataAlt}>
            İnternet bağlantını kontrol et veya tekrar dene.
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.baslaButon}
        onPress={() => router.push("/(tabs)")}
      >
        <Text style={styles.baslaButonYazi}>Başa Dön</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#2a2620" },
  icerik: { padding: 30, paddingTop: 80, paddingBottom: 50 },
  baslik: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#f5e6c8",
    marginBottom: 8,
    letterSpacing: 1,
  },
  altBaslik: {
    fontSize: 16,
    color: "#a89882",
    marginBottom: 30,
    fontStyle: "italic",
  },
  ozetKart: {
    backgroundColor: "#3d3832",
    borderRadius: 20,
    padding: 25,
    borderWidth: 1,
    borderColor: "#5a5248",
    marginBottom: 20,
  },
  satir: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
  },
  etiket: {
    fontSize: 14,
    color: "#a89882",
    letterSpacing: 1,
    fontWeight: "600",
  },
  deger: { fontSize: 16, color: "#f5e6c8", fontWeight: "500" },
  ayirici: { height: 1, backgroundColor: "#5a5248", opacity: 0.5 },
  hikayeKart: {
    backgroundColor: "#3d3832",
    borderRadius: 20,
    padding: 25,
    borderWidth: 1,
    borderColor: "#5a5248",
    marginBottom: 30,
  },
  hikayeBaslik: {
    fontSize: 16,
    color: "#c9a961",
    fontWeight: "bold",
    marginBottom: 15,
    letterSpacing: 1,
  },
  hikayeSatir: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(90, 82, 72, 0.3)",
  },
  hikayeCevap: {
    fontSize: 15,
    color: "#f5e6c8",
    fontStyle: "italic",
    marginBottom: 4,
  },
  hikayeTip: { fontSize: 12, color: "#a89882", letterSpacing: 1 },
  yukleniyorKart: {
    backgroundColor: "#3d3832",
    borderRadius: 20,
    padding: 40,
    borderWidth: 2,
    borderColor: "#c9a961",
    borderStyle: "dashed",
    alignItems: "center",
    marginBottom: 30,
  },
  yukleniyorYazi: {
    fontSize: 18,
    color: "#c9a961",
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 5,
  },
  yukleniyorAlt: {
    fontSize: 14,
    color: "#a89882",
    textAlign: "center",
  },
  hataKart: {
    backgroundColor: "#3d3832",
    borderRadius: 20,
    padding: 30,
    borderWidth: 1,
    borderColor: "#5a5248",
    marginBottom: 30,
    alignItems: "center",
  },
  hataYazi: {
    fontSize: 18,
    color: "#f5e6c8",
    fontWeight: "bold",
    marginBottom: 8,
  },
  hataAlt: {
    fontSize: 14,
    color: "#a89882",
    textAlign: "center",
  },
  oneriBolum: { marginBottom: 30 },
  oneriAciklama: {
    fontSize: 15,
    color: "#f5e6c8",
    marginBottom: 20,
    lineHeight: 22,
    fontStyle: "italic",
  },
  oneriKart: {
    backgroundColor: "#3d3832",
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: "#5a5248",
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#c9a961",
  },
  oneriSira: {
    fontSize: 12,
    color: "#c9a961",
    fontWeight: "bold",
    letterSpacing: 2,
    marginBottom: 6,
  },
  oneriSarki: {
    fontSize: 18,
    color: "#f5e6c8",
    fontWeight: "bold",
    marginBottom: 3,
  },
  oneriSanatci: {
    fontSize: 14,
    color: "#a89882",
    marginBottom: 10,
  },
  oneriSebep: {
    fontSize: 13,
    color: "#c9a961",
    fontStyle: "italic",
    lineHeight: 18,
  },
  baslaButon: {
    backgroundColor: "#c9a961",
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: "center",
  },
  baslaButonYazi: {
    color: "#2a2620",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});
