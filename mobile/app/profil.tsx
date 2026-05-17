import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../utils/supabase";

const avatarEmojileri = [
  "🎵",
  "🎶",
  "🎸",
  "🎹",
  "🎤",
  "🎧",
  "📻",
  "🎺",
  "🌟",
  "✨",
  "🌙",
  "☀️",
  "🌸",
  "🌿",
  "🔥",
  "💫",
  "😊",
  "😎",
  "🥺",
  "🤩",
  "😌",
  "🌀",
  "💭",
  "💛",
];

export default function ProfilEkrani() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [kayitTarihi, setKayitTarihi] = useState<string | null>(null);
  const [kullaniciAdi, setKullaniciAdi] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("🎵");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const [duzenleniyor, setDuzenleniyor] = useState(false);
  const [yeniKullaniciAdi, setYeniKullaniciAdi] = useState("");
  const [yeniAvatar, setYeniAvatar] = useState("🎵");
  const [emojiSeciciAcik, setEmojiSeciciAcik] = useState(false);
  const [avatarSecenekleri, setAvatarSecenekleri] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [fotoYukleniyor, setFotoYukleniyor] = useState(false);

  useEffect(() => {
    profilYukle();
  }, []);

  const profilYukle = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.replace("/giris");
      return;
    }

    setEmail(user.email || null);
    setUserId(user.id);

    if (user.created_at) {
      const tarih = new Date(user.created_at);
      setKayitTarihi(
        tarih.toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      );
    }

    const { data: profil } = await supabase
      .from("profiles")
      .select("kullanici_adi, avatar_emoji, avatar_url")
      .eq("user_id", user.id)
      .single();

    if (profil) {
      setKullaniciAdi(profil.kullanici_adi || "");
      setAvatarEmoji(profil.avatar_emoji || "🎵");
      setAvatarUrl(profil.avatar_url || null);
      setYeniKullaniciAdi(profil.kullanici_adi || "");
      setYeniAvatar(profil.avatar_emoji || "🎵");
    }
  };

  const duzenlemeyiBaslat = () => {
    setYeniKullaniciAdi(kullaniciAdi);
    setYeniAvatar(avatarEmoji);
    setDuzenleniyor(true);
  };

  const iptalEt = () => {
    setDuzenleniyor(false);
    setYeniKullaniciAdi(kullaniciAdi);
    setYeniAvatar(avatarEmoji);
  };

  const kaydet = async () => {
    if (!userId) return;

    const temizAd = yeniKullaniciAdi.trim();

    if (temizAd.length > 0 && temizAd.length < 3) {
      Alert.alert("Hata", "Kullanıcı adı en az 3 karakter olmalı");
      return;
    }

    setKaydediliyor(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        kullanici_adi: temizAd || null,
        avatar_emoji: yeniAvatar,
      })
      .eq("user_id", userId);

    setKaydediliyor(false);

    if (error) {
      if (error.message.includes("duplicate") || error.code === "23505") {
        Alert.alert("Bu kullanıcı adı alınmış", "Başka bir tane dene");
      } else {
        Alert.alert("Hata", error.message);
      }
      return;
    }

    setKullaniciAdi(temizAd);
    setAvatarEmoji(yeniAvatar);
    setDuzenleniyor(false);
    Alert.alert("Başarılı! ✨", "Profilin güncellendi.");
  };

  const fotografSec = async () => {
    setAvatarSecenekleri(false);

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "İzin gerekli",
        "Galeriden fotoğraf seçmek için izin vermen lazım",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (result.canceled) return;

    await fotografYukle(result.assets[0].uri);
  };

  const fotografYukle = async (uri: string) => {
    if (!userId) return;

    setFotoYukleniyor(true);

    try {
      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();

      const fileExt = uri.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `${userId}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, arrayBuffer, {
          contentType: `image/${fileExt}`,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(fileName);

      const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("user_id", userId);

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      Alert.alert("Başarılı! 📸", "Profil fotoğrafın güncellendi.");
    } catch (error: any) {
      Alert.alert("Hata", error.message || "Fotoğraf yüklenemedi");
    } finally {
      setFotoYukleniyor(false);
    }
  };

  const fotografSil = async () => {
    if (!userId) return;

    Alert.alert(
      "Fotoğrafı Kaldır",
      "Profil fotoğrafını kaldırmak istiyor musun?",
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Kaldır",
          style: "destructive",
          onPress: async () => {
            setAvatarSecenekleri(false);
            setFotoYukleniyor(true);

            const { error } = await supabase
              .from("profiles")
              .update({ avatar_url: null })
              .eq("user_id", userId);

            setFotoYukleniyor(false);

            if (error) {
              Alert.alert("Hata", error.message);
              return;
            }

            setAvatarUrl(null);
            Alert.alert("Kaldırıldı", "Emoji avatara dönüldü.");
          },
        },
      ],
    );
  };

  const emojiSec = () => {
    setAvatarSecenekleri(false);
    setEmojiSeciciAcik(true);
  };

  const cikisYap = () => {
    Alert.alert("Çıkış Yap", "Hesabından çıkmak istediğine emin misin?", [
      { text: "İptal", style: "cancel" },
      {
        text: "Çıkış Yap",
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace("/giris");
        },
      },
    ]);
  };

  const spotifyBagla = () => {
    Alert.alert("Yakında! 🎵", "Spotify entegrasyonu yakında aktif olacak.");
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.icerik}>
      <View style={styles.ustBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.geriButon}
        >
          <Text style={styles.geriYazi}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.baslik}>Profil</Text>
        {!duzenleniyor ? (
          <TouchableOpacity
            onPress={duzenlemeyiBaslat}
            style={styles.duzenleButon}
          >
            <Text style={styles.duzenleYazi}>Düzenle</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.duzenleButon} />
        )}
      </View>

      <View style={styles.avatarBolum}>
        <TouchableOpacity
          onPress={() => {
            if (duzenleniyor) setAvatarSecenekleri(true);
          }}
          style={[styles.avatar, duzenleniyor && styles.avatarDuzenleniyor]}
          disabled={!duzenleniyor}
        >
          {fotoYukleniyor ? (
            <ActivityIndicator color="#c9a961" size="large" />
          ) : avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarEmoji}>
              {duzenleniyor ? yeniAvatar : avatarEmoji}
            </Text>
          )}
        </TouchableOpacity>
        {duzenleniyor && (
          <Text style={styles.avatarIpucu}>Değiştirmek için dokun</Text>
        )}

        {duzenleniyor ? (
          <TextInput
            style={styles.kullaniciAdiInput}
            placeholder="kullanıcı adı"
            placeholderTextColor="#7a7268"
            value={yeniKullaniciAdi}
            onChangeText={setYeniKullaniciAdi}
            autoCapitalize="none"
            maxLength={20}
          />
        ) : (
          <Text style={styles.kullaniciAdi}>
            {kullaniciAdi ? `@${kullaniciAdi}` : "kullanıcı adı ekle"}
          </Text>
        )}

        <Text style={styles.email}>{email}</Text>
        {kayitTarihi && (
          <Text style={styles.kayitTarihi}>Üye oldu: {kayitTarihi}</Text>
        )}
      </View>

      {duzenleniyor && (
        <View style={styles.duzenleButonlar}>
          <TouchableOpacity style={styles.iptalButon} onPress={iptalEt}>
            <Text style={styles.iptalYazi}>İptal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.kaydetButon, kaydediliyor && styles.butonPasif]}
            onPress={kaydet}
            disabled={kaydediliyor}
          >
            {kaydediliyor ? (
              <ActivityIndicator color="#2a2620" />
            ) : (
              <Text style={styles.kaydetYazi}>Kaydet</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {!duzenleniyor && (
        <>
          <View style={styles.kart}>
            <Text style={styles.kartBaslik}>İSTATİSTİKLERİN</Text>
            <View style={styles.istatistikler}>
              <View style={styles.istatistik}>
                <Text style={styles.istatistikSayi}>0</Text>
                <Text style={styles.istatistikEtiket}>Öneri Alındı</Text>
              </View>
              <View style={styles.istatistikAyraci} />
              <View style={styles.istatistik}>
                <Text style={styles.istatistikSayi}>0</Text>
                <Text style={styles.istatistikEtiket}>Gün Aktif</Text>
              </View>
            </View>
          </View>

          <View style={styles.kart}>
            <Text style={styles.kartBaslik}>BAĞLI HESAPLAR</Text>
            <TouchableOpacity
              style={styles.baglantiButon}
              onPress={spotifyBagla}
            >
              <View style={styles.baglantiIcerik}>
                <Text style={styles.baglantiEmoji}>🎵</Text>
                <View style={styles.baglantiMetinler}>
                  <Text style={styles.baglantiAd}>Spotify</Text>
                  <Text style={styles.baglantiAlt}>
                    Bağla ve kişisel öneriler al
                  </Text>
                </View>
              </View>
              <Text style={styles.baglantiIkon}>→</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.cikisButon} onPress={cikisYap}>
            <Text style={styles.cikisYazi}>Çıkış Yap</Text>
          </TouchableOpacity>

          <Text style={styles.versiyon}>Moodify v0.1.0</Text>
        </>
      )}

      {/* Avatar Seçenekleri Modal */}
      <Modal
        visible={avatarSecenekleri}
        transparent
        animationType="slide"
        onRequestClose={() => setAvatarSecenekleri(false)}
      >
        <TouchableOpacity
          style={styles.modalArkaplan}
          activeOpacity={1}
          onPress={() => setAvatarSecenekleri(false)}
        >
          <View style={styles.modalIcerik}>
            <Text style={styles.modalBaslik}>Avatar Seç</Text>

            <TouchableOpacity style={styles.secenekButon} onPress={fotografSec}>
              <Text style={styles.secenekEmoji}>📸</Text>
              <View style={styles.secenekMetinler}>
                <Text style={styles.secenekAd}>Galeriden Seç</Text>
                <Text style={styles.secenekAlt}>Kendi fotoğrafını yükle</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secenekButon} onPress={emojiSec}>
              <Text style={styles.secenekEmoji}>😊</Text>
              <View style={styles.secenekMetinler}>
                <Text style={styles.secenekAd}>Emoji Seç</Text>
                <Text style={styles.secenekAlt}>Emoji avatarla devam et</Text>
              </View>
            </TouchableOpacity>

            {avatarUrl && (
              <TouchableOpacity
                style={[styles.secenekButon, styles.secenekSilButon]}
                onPress={fotografSil}
              >
                <Text style={styles.secenekEmoji}>🗑️</Text>
                <View style={styles.secenekMetinler}>
                  <Text style={[styles.secenekAd, { color: "#c95a5a" }]}>
                    Fotoğrafı Kaldır
                  </Text>
                  <Text style={styles.secenekAlt}>Emoji avatara dön</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Emoji Seçici Modal */}
      <Modal
        visible={emojiSeciciAcik}
        transparent
        animationType="slide"
        onRequestClose={() => setEmojiSeciciAcik(false)}
      >
        <TouchableOpacity
          style={styles.modalArkaplan}
          activeOpacity={1}
          onPress={() => setEmojiSeciciAcik(false)}
        >
          <View style={styles.modalIcerik}>
            <Text style={styles.modalBaslik}>Emoji Seç</Text>
            <View style={styles.emojiGrid}>
              {avatarEmojileri.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={[
                    styles.emojiKutu,
                    yeniAvatar === emoji && styles.emojiSecili,
                  ]}
                  onPress={() => {
                    setYeniAvatar(emoji);
                    setAvatarUrl(null);
                    setEmojiSeciciAcik(false);
                  }}
                >
                  <Text style={styles.emojiYazi}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#2a2620" },
  icerik: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  ustBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },
  geriButon: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#5a5248",
  },
  geriYazi: { color: "#f5e6c8", fontSize: 14 },
  baslik: {
    fontSize: 20,
    color: "#f5e6c8",
    fontWeight: "bold",
    letterSpacing: 1,
  },
  duzenleButon: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#c9a961",
    minWidth: 70,
    alignItems: "center",
  },
  duzenleYazi: { color: "#c9a961", fontSize: 14, fontWeight: "bold" },
  avatarBolum: { alignItems: "center", marginBottom: 30 },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#3d3832",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
    borderWidth: 3,
    borderColor: "#c9a961",
    overflow: "hidden",
  },
  avatarDuzenleniyor: { borderColor: "#f5e6c8", borderStyle: "dashed" },
  avatarEmoji: { fontSize: 55 },
  avatarImage: { width: "100%", height: "100%", borderRadius: 55 },
  avatarIpucu: {
    fontSize: 12,
    color: "#a89882",
    fontStyle: "italic",
    marginBottom: 10,
  },
  kullaniciAdi: {
    fontSize: 18,
    color: "#f5e6c8",
    fontWeight: "bold",
    marginBottom: 4,
  },
  kullaniciAdiInput: {
    fontSize: 18,
    color: "#f5e6c8",
    fontWeight: "bold",
    backgroundColor: "#3d3832",
    borderWidth: 2,
    borderColor: "#c9a961",
    borderRadius: 15,
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginBottom: 10,
    minWidth: 200,
    textAlign: "center",
  },
  email: { fontSize: 14, color: "#a89882", marginBottom: 4 },
  kayitTarihi: { fontSize: 12, color: "#7a7268", fontStyle: "italic" },
  duzenleButonlar: { flexDirection: "row", gap: 10, marginBottom: 20 },
  iptalButon: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#5a5248",
    alignItems: "center",
  },
  iptalYazi: { color: "#f5e6c8", fontSize: 16, fontWeight: "500" },
  kaydetButon: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 25,
    backgroundColor: "#c9a961",
    alignItems: "center",
  },
  butonPasif: { opacity: 0.5 },
  kaydetYazi: {
    color: "#2a2620",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  kart: {
    backgroundColor: "#3d3832",
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: "#5a5248",
    marginBottom: 15,
  },
  kartBaslik: {
    fontSize: 12,
    color: "#c9a961",
    letterSpacing: 2,
    fontWeight: "bold",
    marginBottom: 15,
  },
  istatistikler: { flexDirection: "row", justifyContent: "space-around" },
  istatistik: { alignItems: "center", flex: 1 },
  istatistikSayi: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#f5e6c8",
    marginBottom: 4,
  },
  istatistikEtiket: { fontSize: 12, color: "#a89882", letterSpacing: 1 },
  istatistikAyraci: {
    width: 1,
    backgroundColor: "#5a5248",
    marginHorizontal: 10,
  },
  baglantiButon: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  baglantiIcerik: { flexDirection: "row", alignItems: "center", flex: 1 },
  baglantiEmoji: { fontSize: 30, marginRight: 15 },
  baglantiMetinler: { flex: 1 },
  baglantiAd: {
    fontSize: 16,
    color: "#f5e6c8",
    fontWeight: "bold",
    marginBottom: 2,
  },
  baglantiAlt: { fontSize: 12, color: "#a89882" },
  baglantiIkon: { fontSize: 20, color: "#a89882" },
  cikisButon: {
    backgroundColor: "transparent",
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#c95a5a",
    marginTop: 10,
    marginBottom: 20,
  },
  cikisYazi: {
    color: "#c95a5a",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  versiyon: { fontSize: 12, color: "#7a7268", textAlign: "center" },
  modalArkaplan: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalIcerik: {
    backgroundColor: "#3d3832",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    paddingBottom: 40,
  },
  modalBaslik: {
    fontSize: 18,
    color: "#f5e6c8",
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    letterSpacing: 1,
  },
  secenekButon: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2a2620",
    padding: 18,
    borderRadius: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#5a5248",
  },
  secenekSilButon: { borderColor: "#c95a5a" },
  secenekEmoji: { fontSize: 30, marginRight: 15 },
  secenekMetinler: { flex: 1 },
  secenekAd: {
    fontSize: 16,
    color: "#f5e6c8",
    fontWeight: "bold",
    marginBottom: 2,
  },
  secenekAlt: { fontSize: 12, color: "#a89882" },
  emojiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  emojiKutu: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: "#2a2620",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  emojiSecili: { borderColor: "#c9a961", backgroundColor: "#4a3f30" },
  emojiYazi: { fontSize: 30 },
});
