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
  walkthrough: {
    skip: "Atla", next: "Devam", finish: "Başla",
    stepLabel: "{{current}} / {{total}}. adım",
    rangeTitle: "Ezber Aralığını Seç",
    rangeBody: "Soruların hangi cüz veya surelerden geleceğini belirle.",
    modeTitle: "Çalışma Modunu Seç",
    modeBody: "7 farklı çalışma moduyla hafızanı pekiştir.",
    progressTitle: "İlerlemeni Takip Et",
    progressBody: "İstatistiklerini ve yanlışlarını Hata Defteri'nden takip et.",
  },

  greeting: {
    eyebrow: "HIFZ",
    hello: "Esselamü Aleyküm",
    subtitle: "Şimdi hafızanı pekiştirme zamanı.",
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

    themeTitle: "Görünüm",
    themeSystem: "Sistem",
    themeLight: "Açık",
    themeDark: "Koyu",
    darkThemeStyleTitle: "Koyu Tema Stili",
    darkThemeStyleDescription: "Koyu görünüm için tercih ettiğiniz renk stilini seçin.",
    darkThemeHifzGreen: "Hıfz Yeşili",
    darkThemeObsidian: "Obsidyen",
    darkThemeMidnight: "Gece Laciverti",

    fontTitle: "Yazı Boyutu",
    fontSmall: "Küçük",
    fontNormal: "Normal",
    fontLarge: "Büyük",
    fontXL: "Çok Büyük",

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
    aboutVersion: "Hıfz · v1.1.0",
    appTitle: "Uygulama",
    walkthroughTitle: "Uygulamayı Tanı",
    walkthroughSubtitle: "Kısa tanıtımı yeniden görüntüle.",
    reviewTitle: "HIFZ'i Değerlendir",
    reviewSubtitle: "Görüşlerinle HIFZ'in gelişmesine destek ol.",
    supportTitle: "Destek ve Geri Bildirim",
    websiteTitle: "GÜL STUDIOS Web Sitesi",
    emailTitle: "E-posta ile destek al",
    linkError: "Bağlantı açılamadı. Lütfen daha sonra tekrar dene.",
    aboutDesc:
      "Tam Kuran-ı Kerim veritabanı (114 sure, 30 cüz, 604 sayfa) ile geliştirilmiştir.",

    // ---- Reminder / Tekrarı Hatırlat ----
    reminder: {
      sectionTitle: "HATIRLATMA",
      title: "Tekrarı Hatırlat",
      subtitle: "Seçtiğin gün ve saatte\ntekrarını hatırlatalım.",
      enableLabel: "Bildirimleri Aç",
      daysTitle: "Günler",
      everyDay: "Her Gün",
      noDaysWarning: "Hatırlatma için en az bir gün seç.",
      noDaysHint: "Henüz gün seçilmedi",
      dayShort: {
        mon: "Pzt",
        tue: "Sal",
        wed: "Çar",
        thu: "Per",
        fri: "Cum",
        sat: "Cmt",
        sun: "Paz",
      },
      timeTitle: "Saat",
      timeModalTitle: "Saat Seç",
      timeModalCancel: "İptal",
      hourLabel: "Saat",
      minuteLabel: "Dakika",
      selectHour: "Saati seç",
      selectMinute: "Dakikayı seç",
      permissionTitle: "Bildirim İzni Gerekli",
      permissionText:
        "Tekrar hatırlatmalarını göndermek için bildirim iznine ihtiyacımız var.",
      permissionCta: "İzin İste",
      permissionBlockedText:
        "Bildirim izni engellenmiş. Cihaz ayarlarından bu uygulamaya izin verebilirsin.",
      permissionSettingsCta: "Ayarları Aç",
      previewTitle: "Örnek Bildirim Mesajı",
      previewNote:
        "Her hatırlatma bu mesajlardan birini rastgele seçer — böylece her seferinde taze bir teşvik gelir.",
      countHint: "{{count}} bildirim planlandı",
    },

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
        "Klasik hafızlık usulü. Yöntemi ve çalıştığın cüzü seç; sorular o cüzün son sayfalarından üretilir.",
      donusModuTitle: "Dönüş Modu",
      donusModuSubtitle:
        "Bir yöntem seç ve gridden çalıştığın cüzü işaretle, sonra Uygula'ya bas.",
      donusModuRowTitle: "Dönüş Modu",
      donusModuNotSelected: "Henüz seçilmedi",
      donusModuActiveDetail:
        "Aktif: {{label}} · Dönüş {{cycle}} · {{juz}}. Cüz",

      // Kinds (Ezber Aralığı hub) + İle Git level titles/descs
      kindAll: "Tüm Kuran",
      kindAllDesc: "Tüm Kuran-ı Kerim",
      kindSingleJuz: "Tek Cüz",
      kindSingleJuzDesc: "Sadece belirli bir cüz",
      kindMultipleJuz: "Çoklu Cüz (Aralık)",
      kindMultipleJuzDesc: "Örn. 5–8. cüz arası",
      kindIndividualSurahs: "Belirli Sureler",
      kindIndividualSurahsDesc: "İstediğin sureleri seç",
      kindIleGit1: "1 ile git",
      kindIleGit1Desc: "Aktif cüzün son 1 sayfası",
      kindIleGit2: "2 ile git",
      kindIleGit2Desc: "Aktif cüzün son 2 sayfası",
      kindIleGit3: "3 ile git",
      kindIleGit3Desc: "Aktif cüzün son 3 sayfası",
      kindIleGit5: "5 ile git",
      kindIleGit5Desc: "Aktif cüzün son 5 sayfası",
      kindIleGit10: "10 ile git",
      kindIleGit10Desc: "Aktif cüzün son 10 sayfası",

      // Dönüş Modu screen sections
      donusModuLevelSectionTitle: "Dönüş Yöntemi",
      donusModuGridSectionTitle: "Çalıştığın Cüz",
      donusModuTapHint:
        "Bir cüze dokun: aktif cüz olur ve tamamlandı olarak işaretlenir. Tekrar dokun, işareti kaldırır.",
      donusModuActiveJuzHint:
        "Aktif Cüz: {{juz}}. Cüz — bu cüzün son {{n}} sayfası sorularda kullanılır.",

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
      totalCompletedGlobal: "Toplam: {{done}} / {{max}} tamamlandı",
      cycleActive: "Dönüş {{cycle}} / {{total}}",
      cycleProgress: "Bu dönüşte: {{done}} / 30",
      resetCycleBtn: "Tüm İlerlemeyi Sıfırla",
      resetCycleConfirmTitle: "İlerlemeyi sıfırla",
      resetCycleConfirmText:
        "Tüm 20 Dönüşteki tamamlanma işaretleri silinecek. Bu işlem geri alınamaz.",

      // Live summary + generic
      activeSummary: "Aktif: {{label}}",
      scopeSize: "{{count}} ayet · {{pages}} sayfa · {{juzs}} cüz",

      strictModeTitle: "Şık Kaynağı",
      strictModeOnDesc:
        "Açık: Yanlış şıklar aralık dışından da gelebilir (daha kolay).",
      strictModeOffDesc:
        "Kapalı: Tüm şıklar yalnızca seçili aralıktan gelir (daha zor).",

      applyBtn: "Uygula",
      inProgressWarningTitle: "Aktif çalışma iptal edilecek",
      inProgressWarningText:
        "Kayıtlı yarım bir çalışma var. Ezber aralığı değiştiğinde bu çalışma iptal edilir. Devam etmek istiyor musun?",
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
    empty: "Henüz istatistik yok. İlk sorunu çöz!",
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
    empty: "Henüz hata yok. İlk sorunu çöz!",
    practiceBtn: "Yanlışlarımla Çalış",
    countLabel: "{{count}} soru",
  },
  tabs: {
    home: "Ana Sayfa",
    stats: "İstatistik",
    mistakes: "Hata Defteri",
    page: "Sayfa",
    pageAccessibility: "Sayfa Başları ve Sonları",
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
      title: "Ayet Tamamlama",
      short: "Ayet Devamı",
      desc: "Ayetin devamını seç",
    },
    previous: {
      title: "Önceki Ayeti Bulma",
      short: "Önceki Ayet",
      desc: "Ayetin öncesini bul",
    },
    next: {
      title: "Sonraki Ayeti Bulma",
      short: "Sonraki Ayet",
      desc: "Ayetin devamını bul",
    },
  },
} as const;
