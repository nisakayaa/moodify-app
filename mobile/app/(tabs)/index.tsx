import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "../../utils/supabase";

export default function KarsilamaEkrani() {
  const router = useRouter();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarEmoji, setAvatarEmoji] = useState<string | null>(null);

  // Ekran her göründüğünde profili yeniden yükle
  useFocusEffect(
    useCallback(() => {
      profilYukle();
    }, []),
  );

  const profilYukle = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profil } = await supabase
      .from("profiles")
      .select("avatar_url, avatar_emoji")
      .eq("user_id", user.id)
      .single();

    if (profil) {
      setAvatarUrl(profil.avatar_url || null);
      setAvatarEmoji(profil.avatar_emoji || null);
    }
  };

  return (
    <View style={styles.container}>
      {/* Profil butonu - fotoğraf veya emoji */}
      <View style={styles.ustBar}>
        <TouchableOpacity
          style={styles.profilButon}
          onPress={() => router.push("/profil")}
        >
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.profilFoto} />
          ) : (
            <Text style={styles.profilIkon}>{avatarEmoji || "👤"}</Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.yildiz}>⭐</Text>
      <Text style={styles.baslik}>Moodify</Text>
      <Text style={styles.altBaslik}>Ruh haline göre müzik öner</Text>

      <View style={styles.adimlarContainer}>
        <View style={styles.adim}>
          <Text style={styles.adimBaslik}>Adım 1: Hadi Başlayalım</Text>
          <Text style={styles.adimAciklama}>
            Spotify veya Apple Music hesabını bağla, seni tanıyalım.
          </Text>
        </View>

        <View style={styles.adim}>
          <Text style={styles.adimBaslik}>Adım 2: Keşfet</Text>
          <Text style={styles.adimAciklama}>
            Birkaç hızlı soruyla ruh halini paylaş, sana özel öneriler gelsin.
          </Text>
        </View>

        <View style={styles.adim}>
          <Text style={styles.adimBaslik}>Adım 3: Dinle ve Kaydet</Text>
          <Text style={styles.adimAciklama}>
            Keşfettiğin şarkılar ve podcastler takvimine işlensin, geçmişini
            gör.
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.buton}
        onPress={() => router.push("/sorular")}
      >
        <Text style={styles.butonYazi}>Başlayalım</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#2a2620",
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  ustBar: {
    position: "absolute",
    top: 60,
    right: 20,
    zIndex: 10,
  },
  profilButon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#3d3832",
    borderWidth: 2,
    borderColor: "#c9a961",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  profilFoto: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
  },
  profilIkon: {
    fontSize: 22,
  },
  yildiz: {
    fontSize: 70,
    marginBottom: 20,
  },
  baslik: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#f5e6c8",
    marginBottom: 10,
    letterSpacing: 2,
  },
  altBaslik: {
    fontSize: 16,
    color: "#a89882",
    marginBottom: 40,
    textAlign: "center",
    fontStyle: "italic",
  },
  adimlarContainer: {
    width: "100%",
    marginBottom: 40,
  },
  adim: {
    marginBottom: 20,
  },
  adimBaslik: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#f5e6c8",
    marginBottom: 5,
  },
  adimAciklama: {
    fontSize: 14,
    color: "#a89882",
    lineHeight: 20,
  },
  buton: {
    backgroundColor: "#c9a961",
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderRadius: 30,
  },
  butonYazi: {
    color: "#2a2620",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});
