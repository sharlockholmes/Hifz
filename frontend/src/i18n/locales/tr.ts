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
        "Sorular yalnızca seçtiğin sayfa veya cüz aralığından üretilir.",
      openBtn: "Ezber Aralığını Ayarla",

      kindLabel: "Aralık türü",
      kindAll: "Tüm Kuran",
      kindAllDesc: "Tüm Kuran-ı Kerim",
      kindCurrentJuz: "Bulunduğum cüz",
      kindCurrentJuzDesc: "Sadece belirlediğin cüz",
      kindLast5: "Son 5 sayfa",
      kindLast5Desc: "Şu anki sayfa dahil son 5 sayfa",
      kindLast10: "Son 10 sayfa",
      kindLast10Desc: "Şu anki sayfa dahil son 10 sayfa",
      kindCustomPages: "Özel sayfa aralığı",
      kindCustomPagesDesc: "Örn. 598–602",
      kindCustomJuz: "Özel cüz aralığı",
      kindCustomJuzDesc: "Örn. 25–28",

      currentPageLabel: "Şu anki sayfa",
      currentPageHelp: "1 ile 604 arasında bir sayfa gir.",
      currentJuzLabel: "Şu anki cüz",
      currentJuzHelp: "1 ile 30 arasında bir cüz gir.",
      pageRangeLabel: "Sayfa aralığı",
      pageStartLabel: "Başlangıç sayfası",
      pageEndLabel: "Bitiş sayfası",
      juzRangeLabel: "Cüz aralığı",
      juzStartLabel: "Başlangıç cüzü",
      juzEndLabel: "Bitiş cüzü",

      activeSummary: "Aktif: {{label}}",
      scopeSize: "{{count}} ayet · {{pages}} sayfa · {{juzs}} cüz",
      tooSmallWarning:
        "Bu aralık çok dar. Bazı modlar için yeterli soru üretilemeyebilir.",
      pickerHint:
        "Bir sayfa numarası gir. Uygulama son çalıştığın 5 veya 10 sayfayı buradan hesaplar.",

      strictModeTitle: "Katı Mod",
      strictModeDesc:
        "Açık: Yanlış seçenekler de sadece bu aralıktan gelir (daha zor). Kapalı: Yanlış seçenekler tüm Kurandan gelir.",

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
