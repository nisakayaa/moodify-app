import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../utils/supabase";

export default function GirisEkrani() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  const girisYap = async () => {
    if (!email.trim() || !sifre.trim()) {
      Alert.alert("Eksik bilgi", "Email ve şifreni gir");
      return;
    }

    setYukleniyor(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: sifre,
    });
    setYukleniyor(false);

    if (error) {
      Alert.alert("Giriş başarısız", error.message);
    } else {
      router.replace("/(tabs)");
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
        <Text style={styles.yildiz}>⭐</Text>
        <Text style={styles.baslik}>Moodify'a Hoş Geldin</Text>
        <Text style={styles.altBaslik}>Bugün nasıl hissediyorsun?</Text>

        <View style={styles.form}>
          <Text style={styles.etiket}>EMAIL</Text>
          <TextInput
            style={styles.input}
            placeholder="ornek@email.com"
            placeholderTextColor="#7a7268"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.etiket}>ŞİFRE</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#7a7268"
            value={sifre}
            onChangeText={setSifre}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.buton, yukleniyor && styles.butonPasif]}
            onPress={girisYap}
            disabled={yukleniyor}
          >
            {yukleniyor ? (
              <ActivityIndicator color="#2a2620" />
            ) : (
              <Text style={styles.butonYazi}>Giriş Yap</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.linkButon}
          onPress={() => router.push("/kayit")}
        >
          <Text style={styles.linkYazi}>
            Hesabın yok mu? <Text style={styles.linkVurgu}>Kayıt Ol</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#2a2620" },
  icerik: {
    padding: 30,
    paddingTop: 80,
    paddingBottom: 40,
    flexGrow: 1,
  },
  yildiz: { fontSize: 60, textAlign: "center", marginBottom: 15 },
  baslik: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#f5e6c8",
    textAlign: "center",
    letterSpacing: 1,
    marginBottom: 5,
  },
  altBaslik: {
    fontSize: 16,
    color: "#a89882",
    textAlign: "center",
    fontStyle: "italic",
    marginBottom: 40,
  },
  form: { marginBottom: 20 },
  etiket: {
    fontSize: 12,
    color: "#c9a961",
    letterSpacing: 2,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    backgroundColor: "#3d3832",
    borderWidth: 2,
    borderColor: "#5a5248",
    borderRadius: 15,
    paddingHorizontal: 18,
    paddingVertical: 15,
    color: "#f5e6c8",
    fontSize: 16,
  },
  buton: {
    backgroundColor: "#c9a961",
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 30,
  },
  butonPasif: { opacity: 0.5 },
  butonYazi: {
    color: "#2a2620",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  linkButon: { alignItems: "center", paddingVertical: 15 },
  linkYazi: { color: "#a89882", fontSize: 15 },
  linkVurgu: { color: "#c9a961", fontWeight: "bold" },
});
