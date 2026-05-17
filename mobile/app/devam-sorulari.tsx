import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Şimdilik sabit sorular (AI entegrasyonunda dinamik olacak)
const devamSorulari = [
  "Son zamanlarda hayatında en çok ne düşündürüyor seni?",
  "Bu müzik/podcast seansı seni nereye götürsün istersin?",
  "Şu an olmak istediğin bir ruh hali veya yer var mı?",
  "Daha önce dinlediğin ve şu an tekrar duymak istediğin bir tarz var mı?",
];

export default function DevamSorulariEkrani() {
  const params = useLocalSearchParams<{ cevaplar?: string }>();
  const router = useRouter();

  const ilkCevaplar = params.cevaplar ? JSON.parse(params.cevaplar) : {};

  const [suankiSoru, setSuankiSoru] = useState(0);
  // Tüm cevapları array'de tutuyoruz (geri dönünce eski cevap burada duruyor)
  const [tumCevaplar, setTumCevaplar] = useState<string[]>(["", "", "", ""]);

  const aktifSoru = devamSorulari[suankiSoru];
  const sonSoruMu = suankiSoru === devamSorulari.length - 1;
  const ilkSoruMu = suankiSoru === 0;
  const cevap = tumCevaplar[suankiSoru];

  // Aktif sorunun cevabını güncelle
  const cevabiGuncelle = (yeniCevap: string) => {
    const yeni = [...tumCevaplar];
    yeni[suankiSoru] = yeniCevap;
    setTumCevaplar(yeni);
  };

  const ileriGit = () => {
    if (sonSoruMu) {
      router.push({
        pathname: "/oneriler",
        params: {
          cevaplar: JSON.stringify(ilkCevaplar),
          yaziliCevaplar: JSON.stringify(tumCevaplar),
        },
      });
    } else {
      setSuankiSoru(suankiSoru + 1);
    }
  };

  const geriGit = () => {
    if (!ilkSoruMu) {
      setSuankiSoru(suankiSoru - 1);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.icerik}
        keyboardShouldPersistTaps="handled"
      >
        {/* Üst bar: Geri butonu + sayaç */}
        <View style={styles.ustBar}>
          {!ilkSoruMu ? (
            <TouchableOpacity onPress={geriGit} style={styles.geriButon}>
              <Text style={styles.geriButonYazi}>← Geri</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.geriButonBos} />
          )}

          <Text style={styles.etiket}>
            {suankiSoru + 1} / {devamSorulari.length}
          </Text>
        </View>

        <Text style={styles.soru}>{aktifSoru}</Text>

        <TextInput
          style={styles.input}
          placeholder="İçinden geldiği gibi yaz..."
          placeholderTextColor="#7a7268"
          value={cevap}
          onChangeText={cevabiGuncelle}
          multiline
          textAlignVertical="top"
          autoFocus
        />

        <TouchableOpacity
          style={[styles.ileriButon, !cevap.trim() && styles.ileriButonPasif]}
          onPress={ileriGit}
          disabled={!cevap.trim()}
        >
          <Text style={styles.ileriButonYazi}>
            {sonSoruMu ? "Öneri Al 🎯" : "İleri →"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2a2620",
  },
  icerik: {
    padding: 30,
    paddingTop: 80,
    paddingBottom: 50,
    flexGrow: 1,
  },
  ustBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  geriButon: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#5a5248",
  },
  geriButonBos: {
    width: 70, // geri butonu olmadığında sayacın sağa kaymasını engeller
  },
  geriButonYazi: {
    color: "#f5e6c8",
    fontSize: 14,
    fontWeight: "500",
  },
  etiket: {
    fontSize: 14,
    color: "#c9a961",
    letterSpacing: 2,
    fontWeight: "bold",
  },
  soru: {
    fontSize: 24,
    color: "#f5e6c8",
    fontWeight: "bold",
    marginBottom: 30,
    lineHeight: 32,
  },
  input: {
    backgroundColor: "#3d3832",
    borderWidth: 2,
    borderColor: "#5a5248",
    borderRadius: 15,
    padding: 20,
    color: "#f5e6c8",
    fontSize: 16,
    minHeight: 150,
    marginBottom: 30,
  },
  ileriButon: {
    backgroundColor: "#c9a961",
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: "center",
  },
  ileriButonPasif: {
    opacity: 0.4,
  },
  ileriButonYazi: {
    color: "#2a2620",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});
