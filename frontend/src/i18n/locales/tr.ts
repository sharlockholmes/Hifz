/**
 * Turkish translation catalog — the single source of truth.
 *
 * Rules:
 *   • Never introduce a user-visible string in code. Always add it here
 *     first and call `t("...")`.
 *   • Use dotted paths grouped by screen / component.
 *   • For interpolation use `{{name}}` placeholders (matches i18next syntax
 *     so we can swap engines later without touching call sites).
 *
 * When adding a new locale (e.g. `en`) mirror this file structure exactly.
 */

export const tr = {
  common: {
    back: "Geri",
    close: "Kapat",
    cancel: "Vazgeç",
    save: "Kaydet",
    ok: "Tamam",
    yes: "Evet",
    no: "Hayır",
    apply: "Uygula",
    reset: "Sıfırla",
    edit: "Düzenle",
    loading: "Yükleniyor…",
    of: "/",
    juz: "Cüz",
    surah: "Sure",
    page: "Sayfa",
    minutes: "dk",
    seconds: "sn",
  },
  greeting: {
    eyebrow: "HAFIZLIK",
    hello: "Esselamü Aleyküm",
    subtitle: "Bugün hafızanı pekiştirme zamanı.",
    streakDays: "{{count}} gün",
  },
  home: {
    dailyGoalEyebrow: "BUGÜNKÜ HEDEF",
    dailyGoal: "{{done}} / {{goal}} soru",
    correct: "Doğru",
    wrong: "Yanlış",
    accuracy: "İsabet",
    quickContinue: "Devam Et",
    noResumeAvailable: "Yarım soru yok",
    quickExam: "Sınav Modu",
    quickExamSub: "Süreli, 15 soru",
    chipTotalCorrect: "Toplam Doğru",
    chipAccuracy: "İsabet Oranı",
    modesTitle: "Çalışma Modları",
    modesBadge: "7 mod",
    modeStart: "Başla",
    lastSessionEyebrow: "SON OTURUM",
    lastSessionSummary: "{{correct}} doğru / {{total}} toplam",
    rangeBadgePrefix: "Ezber Aralığı:",
  },
  quiz: {
    questionOf: "Soru {{current}} / {{total}}",
    submit: "Cevapla",
    nextQuestion: "Sonraki Soru",
    finishSeeResults: "Bitir ve Sonucu Gör",
    correct: "Doğru!",
    wrong: "Yanlış",
    emptyPool: "Bu modda henüz çözecek soru yok.",
    emptyPoolBackBtn: "Geri Dön",
    resultTitle: "Sonuç",
    resultCongrats: "TEBRİKLER",
    resultKeepGoing: "DEVAM ET",
    resultAccuracy: "%{{acc}} isabet",
    resultSummary: "{{correct}} doğru / {{wrong}} yanlış · {{total}} soru",
    retry: "Tekrar Çöz",
    home: "Ana Sayfaya Dön",
    mistakesTitle: "Yanlışlarımla Çalış",
    mistakesShort: "Yanlışlar",
    scopeInsufficient:
      "Bu aralık için yeterli soru üretilemedi. Ezber aralığını genişletmeyi deneyin.",
  },
  exam: {
    title: "Sınav Modu",
    introTitle: "Gerçekçi Sınav Deneyimi",
    introDesc:
      "Tüm modlardan rastgele {{count}} soru, {{minutes}} dakika süre. Süre dolduğunda sınav otomatik biter.",
    questionsLabel: "{{count}} soru",
    timeLabel: "{{minutes}} dk",
    passLabel: "%{{pct}} başarı",
    startBtn: "Sınava Başla",
    resultTitle: "Sınav Sonucu",
    passed: "BAŞARILI",
    failed: "DAHA İYİSİ MÜMKÜN",
    passLineOk: "Geçer not %70 üzerinde",
    passLineFail: "Geçer not için %70 gerekli",
    retryBtn: "Yeni Sınav Başlat",
    liveTitle: "Sınav",
    finishBtn: "Sınavı Bitir",
    resultSub: "{{correct}} doğru · {{wrong}} yanlış · {{unanswered}} boş",
    preparing: "Hazırlanıyor...",
  },
  settings: {
    title: "Ayarlar",
    eyebrow: "TERCİHLER",
    subtitle: "Uygulamayı kendi tarzına göre kişiselleştir.",

    themeTitle: "Tema",
    themeSystem: "Sistem",
    themeLight: "Açık",
    themeDark: "Koyu",

    difficultyTitle: "Zorluk Seviyesi",
    difficultyEasy: "Kolay",
    difficultyMedium: "Orta",
    difficultyHard: "Zor",

    fontTitle: "Yazı Boyutu",
    fontSmall: "Küçük",
    fontNormal: "Normal",
    fontLarge: "Büyük",
    fontXL: "Çok Büyük",

    soundTitle: "Ses Efektleri",
    soundDesc: "Doğru/yanlış cevaplarda haptik ve ses bildirimi.",

    resetTitle: "Veri Yönetimi",
    resetDesc:
      "Tüm istatistikler, hata defteri ve oturum geçmişin silinir. Geri alınamaz.",
    resetBtn: "Tüm İlerlemeyi Sıfırla",
    resetConfirmTitle: "Emin misin?",
    resetConfirmText:
      "Tüm istatistikler, oturumlar ve hata defterin kalıcı olarak silinecek.",
    resetDoneTitle: "Sıfırlandı",
    resetDoneText: "Tüm ilerleme verilerin başarıyla silindi.",
    resetConfirmBtn: "Evet, Sıfırla",

    aboutTitle: "Hakkında",
    aboutVersion: "Hafızlık Sınav Hazırlık · v1.0.0",
    aboutDesc:
      "Tam Kuran-ı Kerim veritabanı (114 sure, 30 cüz, 604 sayfa) ile geliştirilmiştir.",

    // ---- Memorization Range ----
    memorizationRange: {
      title: "Ezber Aralığı",
      short: "Aralık",
      description:
        "Sorular yalnızca seçtiğin bölümden üretilir. Klasik Türk hifz metoduna uygundur.",
      openBtn: "Ezber Aralığını Ayarla",

      // Section headers
      generalHeader: "Genel Aralıklar",
      juzHeader: "Cüz Bazlı",
      ileGitHeader: "Dönüş Modu",
      ileGitFooter:
        "20 Dönüş × 30 Cüz üzerinden ilerlemeni organize et. Kararı sen verirsin — uygulama otomatik ilerlemez.",
      donusModuTitle: "Dönüş Modu",
      donusModuSubtitle: "Çalışma dönüş yöntemini seç.",
      donusModuRowTitle: "Dönüş Modu",
      donusModuNotSelected: "Henüz seçilmedi",
      donusModuActive: "{{label}}",

      // Kinds
      kindAll: "Tüm Kuran",
      kindAllDesc: "Tüm Kuran-ı Kerim",
      kindSingleJuz: "Tek Cüz",
      kindSingleJuzDesc: "Sadece belirli bir cüz",
      kindMultipleJuz: "Çoklu Cüz (Aralık)",
      kindMultipleJuzDesc: "Örn. 5–8. cüz arası",
      kindIndividualSurahs: "Belirli Sureler",
      kindIndividualSurahsDesc: "İstediğin sureleri seç",
      kindIleGit1: "1 ile git",
      kindIleGit1Desc: "Her cüzün son 1 sayfası",
      kindIleGit2: "2 ile git",
      kindIleGit2Desc: "Her cüzün son 2 sayfası",
      kindIleGit3: "3 ile git",
      kindIleGit3Desc: "Her cüzün son 3 sayfası",
      kindIleGit5: "5 ile git",
      kindIleGit5Desc: "Her cüzün son 5 sayfası",
      kindIleGit10: "10 ile git",
      kindIleGit10Desc: "Her cüzün son 10 sayfası",

      // Section titles used inside the Dönüş Modu screen
      donusModuLevelSectionTitle: "Dönüş Yöntemi",
      donusModuGridSectionTitle: "İlerleme",
      donusModuActiveJuzHint: "Aktif Cüz: {{juz}}. Cüz — bu cüzün son sayfaları soru için kullanılır.",
      donusModuTapHint: "Herhangi bir cüze dokunarak tamamlandı olarak işaretle. Tekrar dokunarak iptal et.",

      // Kind-specific labels
      singleJuzLabel: "Cüz seç",
      singleJuzHelp: "Sadece bu cüzden soru üretilir.",
      multipleJuzLabel: "Cüz aralığı",
      juzStartLabel: "Başlangıç cüzü",
      juzEndLabel: "Bitiş cüzü",
      surahsLabel: "Sureleri seç",
      surahsSelected: "{{count}} sure seçildi",
      surahsNone: "Henüz sure seçilmedi",
      surahsSelectBtn: "Sure Seç",
      surahsPickerTitle: "Sureleri Seç",
      surahsSearchPlaceholder: "Sure ara…",
      surahsSelectAll: "Tümünü Seç",
      surahsClear: "Temizle",

      // Revision cycle (ile git only) — passive organiser, no auto-advance
      cycleTitle: "Dönüşler",
      cycleSubtitle:
        "20 Dönüş × 30 Cüz. İstediğin cüzü seç, çalış ve tamamlandığında işaretle. Uygulama otomatik olarak ilerlemez.",
      totalCompletedGlobal: "Toplam: {{done}} / {{max}} tamamlandı",
      cycleActive: "Dönüş {{cycle}} / {{total}}",
      cycleProgress: "Bu dönüşte: {{done}} / 30",
      cyclePrev: "Önceki dönüş",
      cycleNext: "Sonraki dönüş",
      juzGridTitle: "Cüzler",
      juzGridHelp: "Bir cüze dokun, aktif olsun. Alt kısımdaki anahtarla tamamlandı olarak işaretle.",
      activeJuzLabel: "Aktif Cüz",
      activeJuzValue: "Dönüş {{cycle}} · {{juz}}. Cüz",
      markCompletedSwitch: "Bu cüzü tamamlandı olarak işaretle",
      resetCycleBtn: "Tüm İlerlemeyi Sıfırla",
      resetCycleConfirmTitle: "İlerlemeyi sıfırla",
      resetCycleConfirmText:
        "Tüm 20 Dönüşteki tamamlanma işaretleri silinecek. Bu işlem geri alınamaz.",

      // Live summary + generic
      activeSummary: "Aktif: {{label}}",
      scopeSize: "{{count}} ayet · {{pages}} sayfa · {{juzs}} cüz",
      tooSmallWarning:
        "Bu aralık çok dar. Bazı modlar için yeterli soru üretilemeyebilir.",

      strictModeTitle: "Şık Kaynağı",
      strictModeOnDesc:
        "Açık: Yanlış şıklar aralık dışından da gelebilir (daha kolay).",
      strictModeOffDesc:
        "Kapalı: Tüm şıklar yalnızca seçili aralıktan gelir (daha zor).",

      applyBtn: "Uygula",
      inProgressWarningTitle: "Aktif quiz iptal edilecek",
      inProgressWarningText:
        "Kayıtlı yarım bir quiz var. Ezber aralığı değiştiğinde bu quiz iptal edilir. Devam etmek istiyor musun?",
      inProgressCancel: "Vazgeç",
      inProgressContinue: "Devam et",
    },
  },
  stats: {
    title: "İstatistikler",
    eyebrow: "İLERLEME",
    subtitle: "Hafızlık çalışmandaki tutarlılığını izle.",
    weekly: "Haftalık",
    monthly: "Aylık",
    correctLabel: "Toplam Doğru",
    wrongLabel: "Toplam Yanlış",
    accuracyLabel: "İsabet Oranı",
    streakLabel: "Seri",
    daysUnit: "gün",
    todayLabel: "Bugün",
    empty: "Henüz istatistik yok. İlk quizini çöz!",
    totalQuestionsShort: "TOPLAM SORU",
    accuracyShort: "İSABET %",
    correctShort: "DOĞRU",
    wrongShort: "YANLIŞ",
    dailyStreakShort: "GÜNLÜK SERİ",
    streakGoal: "30 günlük hedef",
    chartTitle: "İlerleme Grafiği",
    rangeWeek: "Hafta",
    rangeMonth: "Ay",
    rangeAll: "Tüm",
    periodQuestions: "Soru",
    periodCorrect: "Doğru",
    periodAccuracy: "İsabet",
  },
  mistakes: {
    title: "Hata Defteri",
    eyebrow: "YANLIŞLARIN",
    subtitle: "Yanlış cevapladığın soruları burada tekrar çalışabilirsin.",
    empty: "Henüz hata yok. İlk quizini çöz!",
    practiceBtn: "Yanlışlarımla Çalış",
    countLabel: "{{count}} soru",
  },
  tabs: {
    home: "Ana Sayfa",
    stats: "İstatistik",
    mistakes: "Hata Defteri",
    settings: "Ayarlar",
  },
  modes: {
    page_start: {
      title: "Sayfa Başı Bulma",
      short: "Sayfa Başı",
      desc: "Sayfanın ilk ayetini tespit et",
    },
    page_end: {
      title: "Sayfa Sonu Bulma",
      short: "Sayfa Sonu",
      desc: "Sayfanın son ayetini tespit et",
    },
    surah: {
      title: "Sure Bulma",
      short: "Sure",
      desc: "Ayetin suresini bul",
    },
    juz: {
      title: "Cüz Bulma",
      short: "Cüz",
      desc: "Ayetin cüzünü belirle",
    },
    continue: {
      title: "Ayet Devam Ettirme",
      short: "Ayet Devamı",
      desc: "Ayetin devamını seç",
    },
    previous: {
      title: "Önceki Ayet",
      short: "Önceki Ayet",
      desc: "Ayetin öncesini bul",
    },
    next: {
      title: "Sonraki Ayet",
      short: "Sonraki Ayet",
      desc: "Ayetin devamını bul",
    },
  },
} as const;
