# Moodify

Ruh haline göre AI destekli müzik ve podcast önerileri sunan mobil uygulama.

## Hakkında

Moodify, kullanıcının ruh halini, yaptığı aktiviteyi ve dil tercihlerini Gemini AI ile analiz ederek kişiselleştirilmiş müzik ve podcast önerileri sunar.

Proje aktif olarak geliştirilmektedir.

## Özellikler

Tamamlanan:

- 4 seçmeli soru ile ruh hali analizi
- 4 açık uçlu detay sorusu
- Google Gemini AI ile öneriler
- Email/şifre ile kayıt ve giriş
- Kullanıcı adı ve avatar (emoji veya fotoğraf)
- Profil fotoğrafı yükleme

Geliştirilmekte:

- Öneri geçmişi
- İstatistikler
- Spotify entegrasyonu
- Google Play yayını

## Teknolojiler

Mobile: React Native, Expo, TypeScript
Backend: Node.js, Express, Google Gemini API
Database: Supabase (PostgreSQL, Auth, Storage)

## Kurulum

Backend:

    cd backend
    npm install
    node server.js

Mobile:

    cd mobile
    npm install
    npx expo start

Her iki klasorde .env.example dosyasini .env olarak kopyalayip kendi API anahtarlarinizi eklemeniz gerekir.

## Gelistirici

Nisa Kaya
Bilgisayar Muhendisligi Ogrencisi
GitHub: @nisakayaa
