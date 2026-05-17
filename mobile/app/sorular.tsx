import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const sorular = [
  {
    id: "tur",
    soru: "Ne dinlemek istiyorsun?",
    secenekler: [
      { id: "muzik", emoji: "🎵", yazi: "Müzik" },
      { id: "podcast", emoji: "🎙️", yazi: "Podcast" },
    ],
  },
  {
    id: "mood",
    soru: "Şu an kendini nasıl hissediyorsun?",
    secenekler: [
      { id: "mutlu", emoji: "😊", yazi: "Mutlu" },
      { id: "huzunlu", emoji: "😔", yazi: "Hüzünlü" },
      { id: "enerjik", emoji: "⚡", yazi: "Enerjik" },
      { id: "sakin", emoji: "😌", yazi: "Sakin" },
      { id: "karisik", emoji: "🌀", yazi: "Karışık" },
    ],
  },
  {
    id: "aktivite",
    soru: "Şu an ne yapıyorsun?",
    secenekler: [
      { id: "temizlik", emoji: "🧹", yazi: "Temizlik" },
      { id: "calismak", emoji: "💻", yazi: "Çalışıyorum" },
      { id: "chill", emoji: "🌿", yazi: "Chill" },
      { id: "spor", emoji: "💪", yazi: "Spor yapıyorum" },
      { id: "yuruyus", emoji: "🚶", yazi: "Yürüyorum" },
      { id: "araba", emoji: "🚗", yazi: "Araba yolculuğu" },
      { id: "agliyorum", emoji: "🥲", yazi: "Ağlıyorum" },
      { id: "overthink", emoji: "💭", yazi: "Overthink" },
    ],
  },
  {
    id: "dil",
    soru: "Dil tercihi?",
    secenekler: [
      { id: "turkce", emoji: "🇹🇷", yazi: "Türkçe" },
      { id: "yabanci", emoji: "🌍", yazi: "Yabancı" },
      { id: "farketmez", emoji: "🤷", yazi: "Fark etmez" },
    ],
  },
];

export default function SorularEkrani() {
  const router = useRouter();
  const [suankiSoru, setSuankiSoru] = useState(0);
  const [cevaplar, setCevaplar] = useState<Record<string, string>>({});
  const [secilen, setSecilen] = useState<string | null>(null);

  const aktifSoru = sorular[suankiSoru];
  const sonSoruMu = suankiSoru === sorular.length - 1;
  const cokSecenekli = aktifSoru.secenekler.length > 6;

  // Son soru değilse normal ileri git
  const ileriGit = () => {
    const yeniCevaplar = { ...cevaplar, [aktifSoru.id]: secilen! };
    setCevaplar(yeniCevaplar);
    setSuankiSoru(suankiSoru + 1);
    setSecilen(null);
  };

  // Son sorudaysa: Direkt öneri al
  const oneriAl = () => {
    const yeniCevaplar = { ...cevaplar, [aktifSoru.id]: secilen! };
    router.push({
      pathname: "/oneriler",
      params: { cevaplar: JSON.stringify(yeniCevaplar) },
    });
  };

  // Son sorudaysa: Devam sorularına git
  const devamSorulari = () => {
    const yeniCevaplar = { ...cevaplar, [aktifSoru.id]: secilen! };
    router.push({
      pathname: "/devam-sorulari",
      params: { cevaplar: JSON.stringify(yeniCevaplar) },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.icerik}>
        <Text style={styles.soruNo}>
          SORU {suankiSoru + 1} / {sorular.length}
        </Text>

        <Text style={styles.soru}>{aktifSoru.soru}</Text>

        <View style={styles.secenekler}>
          {aktifSoru.secenekler.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                cokSecenekli ? styles.secenekKucuk : styles.secenek,
                secilen === item.id && styles.secenekSecili,
              ]}
              onPress={() => setSecilen(item.id)}
            >
              <Text
                style={
                  cokSecenekli ? styles.secenekYaziKucuk : styles.secenekYazi
                }
              >
                {item.emoji} {item.yazi}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.butonContainer}>
        {secilen && !sonSoruMu && (
          <TouchableOpacity style={styles.ileriButon} onPress={ileriGit}>
            <Text style={styles.ileriButonYazi}>İleri →</Text>
          </TouchableOpacity>
        )}

        {secilen && sonSoruMu && (
          <View style={styles.ikiButon}>
            <TouchableOpacity style={styles.oneriButon} onPress={oneriAl}>
              <Text style={styles.oneriButonYazi}>Öneri Al 🎯</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.devamButon} onPress={devamSorulari}>
              <Text style={styles.devamButonYazi}>
                Daha Detaylı Tanıyalım 🧠
              </Text>
              <Text style={styles.devamButonAlt}>
                4 soru daha cevapla, öneri daha isabetli olsun
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2a2620",
    paddingHorizontal: 30,
    paddingTop: 80,
    paddingBottom: 40,
  },
  icerik: {
    flex: 1,
    justifyContent: "center",
  },
  soruNo: {
    fontSize: 14,
    color: "#c9a961",
    marginBottom: 10,
    letterSpacing: 2,
    fontWeight: "bold",
  },
  soru: {
    fontSize: 28,
    color: "#f5e6c8",
    fontWeight: "bold",
    marginBottom: 30,
    lineHeight: 36,
  },
  secenekler: {
    gap: 10,
  },
  secenek: {
    backgroundColor: "#3d3832",
    paddingVertical: 18,
    paddingHorizontal: 25,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "#5a5248",
  },
  secenekKucuk: {
    backgroundColor: "#3d3832",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#5a5248",
  },
  secenekSecili: {
    borderColor: "#c9a961",
    backgroundColor: "#4a3f30",
  },
  secenekYazi: {
    color: "#f5e6c8",
    fontSize: 18,
    fontWeight: "500",
  },
  secenekYaziKucuk: {
    color: "#f5e6c8",
    fontSize: 16,
    fontWeight: "500",
  },
  butonContainer: {
    minHeight: 60,
    justifyContent: "center",
  },
  ileriButon: {
    backgroundColor: "#c9a961",
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: "center",
  },
  ileriButonYazi: {
    color: "#2a2620",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  ikiButon: {
    gap: 12,
  },
  oneriButon: {
    backgroundColor: "#c9a961",
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: "center",
  },
  oneriButonYazi: {
    color: "#2a2620",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  devamButon: {
    backgroundColor: "transparent",
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#5a5248",
  },
  devamButonYazi: {
    color: "#f5e6c8",
    fontSize: 16,
    fontWeight: "bold",
  },
  devamButonAlt: {
    color: "#a89882",
    fontSize: 12,
    marginTop: 3,
    fontStyle: "italic",
  },
});
