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
   - Sayfa Bulma (which page)
   - Benzer Ayetler (similar ayahs — mütaşabih)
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
- Sample database: 100+ ayahs from Juz 30 across 19 surahs (Nebe, Naziat, Duha, İnşirah, Kadir, Zilzal, Adiyat, Asr, Hümeze, Fil, Kureyş, Maun, Kevser, Kafirun, Nasr, Tebbet, İhlas, Felak, Nas).
- Each ayah: Arabic text, Turkish meal, surah, juz, page number (Madinah mushaf).
- Similar/mütaşabih pairs explicitly modelled for the Benzer Ayetler mode.
- Architecture: JSON-style typed arrays in `src/data/ayahs.ts` — easily expandable to full Quran later.

## Storage
- All user data persisted locally via AsyncStorage (`@/src/utils/storage`).
- Keys: settings, daily stats, sessions history, mistake notebook, last session.
- No authentication required. Future-ready for cloud sync.

## Tech Stack
- Expo Router 6 (file-based, typed routes)
- React 19 / React Native 0.81
- TypeScript
- expo-haptics, expo-linear-gradient, react-native-safe-area-context
- No external chart library — custom native bar chart component.

## Out of Scope (v1)
- Cloud sync / accounts
- Audio recitation playback
- Full Quran database (only Juz 30 sample)
- AI-based question generation

## Smart Business Enhancement Idea
- **Daily Streak + Hatim Goal Tracker**: gamified 30-day streak system that nudges daily practice; perfect engagement driver and natural pathway to premium/paid hatim plans in the future.
