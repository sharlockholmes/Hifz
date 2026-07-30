# Hafızlık Sınav Hazırlık - PRD

## Vision
A Turkish-language mobile app (React Native + Expo, Android-first) that helps Hifz students strengthen Quran memorization through interactive quizzes, exams, and daily practice.

## Target Users
- Hifz students (currently memorizing Quran)
- Hafiz preparing for examination/revision
- Anyone wanting to test their memorization of Quran (initial scope: Juz 30 / Amme)

## Core Features (MVP)
1. **Home Screen** — Greeting, daily progress hero card (correct/wrong/accuracy/streak), continue last session, exam quick access, bento grid of 7 quiz modes, last session summary.
2. **7 Quiz Modes** — all share question flow + reveal + feedback + result screen:
   - Ayet Devam Ettirme (verse continuation, Arabic)
   - Önceki Ayet (find previous ayah)
   - Sonraki Ayet (find next ayah)
   - Sure Bulma (which surah)
   - Cüz Bulma (which juz)
   - Sayfa Başı Bulma (which page starts with this ayah)
   - Sayfa Sonu Bulma (which page ends with this ayah)
3. **Exam Mode** — Timed (10 min) realistic exam, 15 random questions across modes, pass mark 70%, full result report.
4. **Mistake Notebook** — Auto-stores wrong answers, allows "Practice only mistakes" sessions, removes a mistake automatically once answered correctly.
5. **Statistics** — Total / correct / wrong / accuracy / daily streak. Period toggle: Week, Month, All. Native bar chart highlights best day in gold.
6. **Settings** — Theme (system/light/dark), font size (4 steps), difficulty (easy/medium/hard), sound effects (haptics), reset all progress.

## Design
- Classic Islamic green (#105D26) + gold (#D4AF37) palette per user choice.
- Bento grid for quiz modes (Ayet Devam Ettirme = full-width primary card; Sure Bulma & Benzer Ayetler = gold accents).
- Light & dark mode with full token coverage.
- Arabic text uses RTL, larger size, line-height 1.8.
- Touch targets >= 48px, fully rounded primary buttons.

## Data
- **Full Quran database**: all 114 surahs, 30 juz, 604 pages, 6236 ayahs. Bundled locally as `src/data/quran.json`.
- Each ayah: Arabic text (Uthmani script), surah name/number, ayah number, juz, page number (Madinah Mushaf), ruku, hizb.
- Waqf annotations (U+06D6–U+06ED) preserved for Mushaf authenticity — shrunk in-line via central `ArabicText` component.
- Architecture: typed arrays + indexes in `src/data/ayahs.ts`. Repository-backed persistence with clean cloud-sync interface (`src/repositories/`).

## Memorization Range (Ezber Aralığı) — Turkish Hifz Workflow
Every quiz mode & the Exam respect the user's selected memorization range. 9 kinds grouped into 3 categories:
- **Genel**: Tüm Kuran (default)
- **Cüz Bazlı**: Tek Cüz · Çoklu Cüz (aralık) · Belirli Sureler (multi-select)
- **İle Git Metodu** (classic Turkish hifz): 1 / 2 / 3 / 5 / 10 ile git — quiz only the LAST N pages of the juz currently being revised.
- **Revision Cycle**: When any İle Git kind is active the app tracks a revision cursor (Cycle 1–20, Current Juz 1–30). User taps "Bu Cüzü Tamamladım" to manually advance to the next juz. Cycle rolls over after Juz 30.
- **Strict distractor mode** optional toggle: force wrong answer options to also come only from the active range.

## Architecture (Phase 0 foundations)
- **Repository layer** (`src/repositories/`) — interfaces + local (AsyncStorage) implementations. Swappable with cloud sync later without touching screens.
- **Feature flags** (`src/config/feature-flags.ts`) — arabicFontSelectionEnabled, mushafImagesEnabled, adsEnabled, premiumEnabled, cloudSyncEnabled, accountsEnabled, gamificationEnabled. All off by default.
- **Service stubs** (`src/services/`) — AdService, PremiumService, CloudSyncService. Safe no-ops until flags flip.
- **Mushaf provider** (`src/mushaf/`) — text provider active; image provider stub placeholder for future Madinah Mushaf page renderings.
- **i18n** (`src/i18n/`) — dotted-key catalog, Turkish only for now. Interpolation syntax mirrors i18next so we can swap engines free.
- **Central Arabic text engine** (`src/components/arabic/ArabicText.tsx`) — memoised, waqf-aware, variant-based tokens (`src/theme/typography.ts`).

## Storage
- All user data persisted locally via AsyncStorage through the repository layer.
- Schema versioned via `STORAGE_KEYS` constants; forward-compat migrations handled in `LocalSettingsRepository.load()`.
- No authentication required. Cloud sync path scaffolded but disabled by feature flag.

## Tech Stack
- Expo Router 6 (file-based, typed routes)
- React 19 / React Native 0.81
- TypeScript strict mode
- expo-haptics, expo-linear-gradient, react-native-safe-area-context
- No external chart library — custom native bar chart component.
- No external state manager — feature-scoped React contexts + repository pattern.

## Out of Scope (v1)
- Cloud sync / accounts (architecture ready, feature flag off)
- Audio recitation playback
- Ads / premium (architecture ready, feature flags off)
- Real Madinah Mushaf page images (architecture ready, `mushafImagesEnabled` off)
- Alternative Arabic fonts (Naskh/IndoPak — architecture ready, `arabicFontSelectionEnabled` off)
- Similar Ayat / mütaşabih mode (explicitly removed from v1 per user decision; may return in a future version with a redesigned data model)

## Smart Business Enhancement Idea
- **Daily Streak + Hatim Goal Tracker**: gamified 30-day streak system that nudges daily practice; perfect engagement driver and natural pathway to premium/paid hatim plans in the future.

## Quran Text & Font Pipeline (updated June 2026)
- **Font**: Official KFGQPC HAFS Uthmanic Script (`assets/fonts/UthmanicHafs1Ver18.ttf`, 237 KB). Loaded via `use-quran-font.ts` (`QURAN_FONT = "UthmanicHafs"`).
- **Text data**: quran.json `t` fields are the OFFICIAL KFGQPC hafsData_v18 aya_text VERBATIM (trailing ayah-number digits stripped). ZERO character conversions — the font and text come from the same authority, so waqf placement, sukun (U+06E1), silent-zero (U+0652), tanween variants (U+0657/U+0656 etc.) all render as designed. NEVER apply Unicode transforms to this text.
- **j/p fields**: KFGQPC jozz/page values (authoritative Madinah Mushaf; 56 page + 2 juz boundary corrections vs the old alquran.cloud values).
- **Basmala**: NOT embedded in surah-first ayahs (official convention; only 1:1 IS the basmala). `isBasmala()` in ayahs.ts is encoding-robust (folds ٱ→ا, strips U+06D6–U+06ED) and correctly excludes exactly 1:1 from question pools.
- Waqf marks are attached directly to their word (official encoding) — renders correctly in the Chromium pipeline. The earlier NBSP workaround was only needed for the removed RN <Text> pipeline.
- **Rendering pipeline (June 2026, "Hıfz Pro" redesign)**:
  - `QuranTextRender` (src/components/arabic/QuranTextRender.tsx) — NATIVE: Chromium WebView per verse display; KFGQPC font embedded as base64 data URI (`hafs-font-base64.ts`, generated file); strict CSP `default-src 'none'` → zero network; transparent bg, no scroll, pointerEvents none (touches pass to parent Touchable); auto-height via postMessage after `document.fonts.ready`.
  - `QuranTextRender.web.tsx` — WEB: delegates to Text-based `ArabicText` (browser is already Chromium).
  - Used ONLY by `AyahCard` (variant "ayah") and `OptionButton` Arabic path (variant "option"). All other text keeps RN <Text>.
  - `ArabicText` draws ONE unbroken shaped run — never re-introduce per-character run splitting (causes orphaned dotted-circle marks).
- **Full-Quran shaping scan**: all 6236 ayahs shape with zero .notdef / dotted-circle glyphs (uharfbuzz + the bundled TTF).
- Reference data for future work: KFGQPC hafsData_v18.json (github thetruetruth/quran-data-kfgqpc).

## Study Mode Display Names (current)
Sayfa Başı Bulma, Sayfa Sonu Bulma, Sure Bulma, Cüz Bulma, Ayet Tamamlama, Önceki Ayeti Bulma, Sonraki Ayeti Bulma (titles in src/i18n/locales/tr.ts).
