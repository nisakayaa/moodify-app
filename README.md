---

## 🎨 Tasarım Sistemi

Moodify, **vintage warm palette** ile tasarlandı:

| Renk | Hex | Kullanım |
|------|-----|----------|
| Background | `#2a2620` | Dark warm brown |
| Primary text | `#f5e6c8` | Cream |
| Accent | `#c9a961` | Gold |
| Secondary text | `#a89882` | Muted beige |
| Card | `#3d3832` | Card background |
| Error | `#c95a5a` | Soft red |

---

## 🚀 Kurulum

### Gereksinimler

- Node.js (v18+)
- Expo Go uygulaması (telefon)
- Supabase hesabı (ücretsiz)
- Google Gemini API anahtarı (ücretsiz)

### 1. Repoyu Klonla

```bash
git clone https://github.com/nisakayaa/moodify-app.git
cd moodify-app
```

### 2. Backend Kurulumu

```bash
cd backend
npm install

# .env.example'ı .env olarak kopyala ve doldur
cp .env.example .env
# .env içine kendi GEMINI_API_KEY'ini ekle

node server.js
```

### 3. Mobile Kurulumu

```bash
cd mobile
npm install

# .env.example'ı .env olarak kopyala
cp .env.example .env
# .env içine kendi Supabase URL ve key'ini ekle

npx expo start
```

### 4. Supabase Kurulumu

`SQL Editor` üzerinden gerekli tabloları, RLS policy'leri ve trigger'ları oluştur. Şema dosyası yakında eklenecek.

---

## 🔐 Güvenlik

- API anahtarları `.env` dosyasında saklanır (Git'e dahil edilmez)
- Supabase Row Level Security tüm tablolarda aktif
- Her kullanıcı sadece kendi verisine erişebilir
- Storage policy'leri ile foto yükleme korunmuştur
- Database trigger'ları otomatik profil yaratımı sağlar

---

## 📸 Ekran Görüntüleri

> Yakında eklenecek

---

## 🗺️ Yol Haritası

- [x] AI tabanlı öneri sistemi
- [x] Kullanıcı kayıt/giriş sistemi
- [x] Profil yönetimi (avatar + kullanıcı adı)
- [x] Profil fotoğrafı yükleme
- [ ] Öneri geçmişi
- [ ] İstatistikler
- [ ] Spotify entegrasyonu
- [ ] Takvim görünümü
- [ ] Google Play yayını
- [ ] App Store yayını

---

## 👤 Geliştirici

**Nisa Kaya**  
Bilgisayar Mühendisliği Öğrencisi  
Konya, Türkiye 🇹🇷

- GitHub: [@nisakayaa](https://github.com/nisakayaa)

---

## 📝 Lisans

Bu proje şu an geliştirme aşamasındadır. Detaylı lisans bilgisi yakında eklenecektir.

---

> 💛 _Moodify, kullanıcılara "kendini iyi hisset" duygusunu paylaşmak için yapıldı._
