# Tipografi İyileştirme Backlog'u

Yayın öncesi stabilite önceliklendi. Aşağıdaki öneriler bir sonraki
bakım / görsel iyileştirme sürümünde ele alınmak üzere raporlanmıştır.
**Bu dosyada listelenen değişiklikler HENÜZ UYGULANMADI.**

Karar tarihi: 2026-07-29
Karar veren: Ürün sahibi
Durum: Ertelendi / Backlog

---

## Kaynak Dosyalar
- `src/theme/typography.ts` — variant tokenleri (baseSize, lineHeight, annotationScale, padding)
- `src/components/arabic/ArabicText.tsx` — merkezi render bileşeni
- `src/data/ayahs.ts` — `ANNOTATION_RUN_RE` (U+0610–061A, U+06D6–06ED)
- `src/hooks/use-quran-font.ts` — Amiri Quran + Scheherazade New yükleyici

## Öneri Listesi (öncelik sırası)

### A. Yüksek Etki / Düşük Risk

1. **Kısa ayet lineHeight adaptasyonu** — `ArabicText`'e opsiyonel `compact?: boolean`
   propu ekle; ayet kelime sayısı < 6 ise `lineHeightMultiplier`'ı `2.4` yerine `2.0`
   kullan. Etki: Cüz 30 kartları daha kompakt görünür.

2. **Android fake-bold koruması** — `ArabicText` iç `<Text>`'lerine açıkça
   `fontWeight: 'normal'` set et. Android bazı tema/renk geçişlerinde varsayılan
   olarak fake bold uyguluyor, Arapça glyph'leri distorte oluyor.

3. **`selectable={false}`** — Quiz seçenek butonlarında long-press seçim davranışı
   tap target'ı bozuyor. `ArabicText`'e `selectable={false}` set edilebilir.

### B. Kozmetik / Profesyonel

4. **Waqf işaretleri %55 → %65** — `annotationScale` her variant için 0.55'ten
   0.65'e çıkarılabilir. Madine Mushaf'ındaki gerçek oranla daha uyumlu.

5. **8pt vertical rhythm** — `theme/typography.ts` içindeki `paddingTop`/
   `paddingBottom` değerlerini 8pt grid'e hizala (8, 8, 0, 0, 4/4 gibi).

6. **`textAlignVertical: 'center'`** — Android'de baseline stabilitesi için
   `ArabicText`'in stil objesine eklenebilir.

### C. Deneysel

7. **`textBreakStrategy: 'balanced'`** (Android) — React Native 0.75+ Arapça
   metin sarma kalitesini iyileştirebilir. Cihaz farkı gösterir, test gerekir.

8. **Waqf kod noktalarının tam listesi** — ANNOTATION_RUN_RE'nin U+06DD (end-of-ayah)
   ve U+06DE (Rub El Hizb) glyph'lerini yakaladığını doğrulayan snapshot testi ekle.

---

## Yürürlüğe Alma Notu

Bu değişikliklerden herhangi biri uygulanırken:
- `scripts/validate-donus-modu.ts` ve `scripts/validate-20-consecutive.ts`
  testlerini önceden çalıştır (baseline).
- Uygulama sonrası aynı testlerin ve manuel Cüz 30 quiz akışının bozulmadığını
  doğrula (ArabicText memoization + component unmount davranışı hassastır).
- Amiri Quran fontu ve `alquran.cloud` metin kaynağı değişmez — bunlar
  kararlaştırılmış lisans-güvenli temel.
