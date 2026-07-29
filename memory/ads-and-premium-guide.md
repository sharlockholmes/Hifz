# Reklam ve Premium Altyapısı — Nasıl Aktif Edilir?

Bu doküman, ileride kararlaştırıldığında reklamları ve/veya Premium
sistemini nasıl aktifleştireceğinizi anlatır.

**ŞU AN**: Her ikisi de KAPALI. Uygulama %100 ücretsiz, reklamsız.
**KOD DURUMU**: Altyapı hazır, tek satır flag değişimiyle çalışır.

---

## 1. Reklamları Aktif Etme

### Adım 1 — AdMob hesabı aç
- https://admob.google.com'a gir → yeni hesap aç
- **Apps → Add App**: iOS ve Android için ayrı ayrı uygulama ekle
- Her uygulama için oluşan **App ID**'yi kopyala (şu formatta:
  `ca-app-pub-1234567890123456~9876543210`)
- **Ad Units → Create Ad Unit**: Banner + Interstitial olmak üzere
  ihtiyacın olan reklam birimlerini oluştur ve **Unit ID**'lerini al
  (`ca-app-pub-1234567890123456/1122334455`)

### Adım 2 — Kodda ID'leri değiştir
- `frontend/app.json` içinde plugin bölümünde `androidAppId` ve `iosAppId`
  değerlerini gerçek App ID'lerinle değiştir
- `frontend/src/ads/runtime.ts` içinde `AD_UNIT_IDS` objesindeki
  placeholder'ları gerçek Unit ID'leri ile değiştir

### Adım 3 — Master switch'i aç
- `frontend/src/ads/runtime.ts` → `export const ADS_ENABLED = true;`

### Adım 4 — Native rebuild
Reklam SDK'sı native modül. Expo Go'da ÇALIŞMAZ.
```bash
# Publish butonundan iOS/Android build üret
# ya da manuel: eas build --profile production --platform all
```

### Adım 5 — Bannerları / interstitial'ları yerleştir
Herhangi bir ekrana banner eklemek için:
```tsx
import { BannerSlot } from "@/src/components/ads/BannerSlot";

// Ekranın istediğin yerinde:
<BannerSlot placement="home-top" />
```

Quiz akışında her N soruda bir interstitial:
```tsx
import { adManager } from "@/src/ads/AdManager";

// submit() sonrası:
await adManager.noteQuestionAnswered(25);  // her 25 soruda bir
```

Session sonunda interstitial:
```tsx
await adManager.maybeShowInterstitial("afterSession");
```

Placement'lar `frontend/src/ads/runtime.ts`'de tanımlı:
`home-top` / `home-bottom` / `quiz-bottom`.

---

## 2. Premium'u Aktif Etme

### Adım 1 — IAP kütüphanesi ekle
Bu adım için `react-native-iap` veya `expo-in-app-purchases`
entegrasyonu playbook expert'ten alınmalı. Şu an sadece iskelet var.

### Adım 2 — Master switch'i aç
- `frontend/src/premium/index.ts` → `const PREMIUM_ENABLED = true;`

### Adım 3 — Satın alma akışını bağla
`src/premium/index.ts` içindeki `grantPremium(source, expiresAt)`
fonksiyonu zaten hazır. Başarılı satın alma sonrası bunu çağır.

### Adım 4 — Sonuç
Premium kullanıcılar için:
- `isPremium()` → `true`
- `canShowAds()` → otomatik olarak `false` (reklamlar bypass edilir)
- Diğer TÜM özellikler zaten ücretsizdi, hiçbir değişiklik olmaz

---

## Güvenlik Notu

- Test IDs (Google demo) her zaman güvenli — production'da revenue
  vermez, policy ihlali yaratmaz. Placeholder olarak kalması sorun
  değildir.
- Ancak **production build'de mutlaka gerçek Unit ID'lerini kullan** —
  yoksa hiç kazanç gelmez.
- Play Console + App Store'da uygulamayı "Contains Ads" olarak işaretle.
- EU/UK/EEA kullanıcıları için UMP consent otomatik olarak çalışıyor
  (`AdManager.bootstrap()` içinde).
