// Sample Quran data from Juz 30 (Cüz Amme)
// Each ayah has Arabic text, Turkish meaning, surah, juz, page, and ayah number.
// Page numbers correspond to Madinah Mushaf standard layout.

export interface Ayah {
  id: string; // surah:ayah
  surahNumber: number;
  surahName: string; // Turkish name
  surahNameArabic: string;
  ayahNumber: number;
  arabic: string;
  turkish: string; // meal (translation)
  juz: number;
  page: number;
}

export interface Surah {
  number: number;
  name: string;
  nameArabic: string;
  totalAyahs: number;
}

// Surahs included in our sample (Juz 30)
export const SURAHS: Surah[] = [
  { number: 78, name: "Nebe", nameArabic: "النبأ", totalAyahs: 40 },
  { number: 79, name: "Naziat", nameArabic: "النازعات", totalAyahs: 46 },
  { number: 93, name: "Duha", nameArabic: "الضحى", totalAyahs: 11 },
  { number: 94, name: "İnşirah", nameArabic: "الشرح", totalAyahs: 8 },
  { number: 97, name: "Kadir", nameArabic: "القدر", totalAyahs: 5 },
  { number: 99, name: "Zilzal", nameArabic: "الزلزلة", totalAyahs: 8 },
  { number: 100, name: "Adiyat", nameArabic: "العاديات", totalAyahs: 11 },
  { number: 103, name: "Asr", nameArabic: "العصر", totalAyahs: 3 },
  { number: 104, name: "Hümeze", nameArabic: "الهمزة", totalAyahs: 9 },
  { number: 105, name: "Fil", nameArabic: "الفيل", totalAyahs: 5 },
  { number: 106, name: "Kureyş", nameArabic: "قريش", totalAyahs: 4 },
  { number: 107, name: "Maun", nameArabic: "الماعون", totalAyahs: 7 },
  { number: 108, name: "Kevser", nameArabic: "الكوثر", totalAyahs: 3 },
  { number: 109, name: "Kafirun", nameArabic: "الكافرون", totalAyahs: 6 },
  { number: 110, name: "Nasr", nameArabic: "النصر", totalAyahs: 3 },
  { number: 111, name: "Tebbet", nameArabic: "المسد", totalAyahs: 5 },
  { number: 112, name: "İhlas", nameArabic: "الإخلاص", totalAyahs: 4 },
  { number: 113, name: "Felak", nameArabic: "الفلق", totalAyahs: 5 },
  { number: 114, name: "Nas", nameArabic: "الناس", totalAyahs: 6 },
];

const a = (
  surahNumber: number,
  surahName: string,
  surahNameArabic: string,
  ayahNumber: number,
  arabic: string,
  turkish: string,
  page: number,
): Ayah => ({
  id: `${surahNumber}:${ayahNumber}`,
  surahNumber,
  surahName,
  surahNameArabic,
  ayahNumber,
  arabic,
  turkish,
  juz: 30,
  page,
});

export const AYAHS: Ayah[] = [
  // Nebe (selected ayahs)
  a(78, "Nebe", "النبأ", 1, "عَمَّ يَتَسَاءَلُونَ", "Birbirlerine neyi soruyorlar?", 582),
  a(78, "Nebe", "النبأ", 2, "عَنِ النَّبَإِ الْعَظِيمِ", "O büyük haberi mi?", 582),
  a(78, "Nebe", "النبأ", 3, "الَّذِي هُمْ فِيهِ مُخْتَلِفُونَ", "Ki onlar onun hakkında anlaşmazlık içindedirler.", 582),
  a(78, "Nebe", "النبأ", 4, "كَلَّا سَيَعْلَمُونَ", "Hayır, ileride bileceklerdir.", 582),
  a(78, "Nebe", "النبأ", 5, "ثُمَّ كَلَّا سَيَعْلَمُونَ", "Sonra hayır, ileride bileceklerdir.", 582),
  a(78, "Nebe", "النبأ", 6, "أَلَمْ نَجْعَلِ الْأَرْضَ مِهَادًا", "Biz yeryüzünü bir döşek yapmadık mı?", 582),
  a(78, "Nebe", "النبأ", 7, "وَالْجِبَالَ أَوْتَادًا", "Dağları da birer kazık.", 582),
  a(78, "Nebe", "النبأ", 8, "وَخَلَقْنَاكُمْ أَزْوَاجًا", "Sizi çift çift yarattık.", 582),
  a(78, "Nebe", "النبأ", 9, "وَجَعَلْنَا نَوْمَكُمْ سُبَاتًا", "Uykunuzu bir dinlenme yaptık.", 582),
  a(78, "Nebe", "النبأ", 10, "وَجَعَلْنَا اللَّيْلَ لِبَاسًا", "Geceyi bir örtü yaptık.", 582),

  // Naziat (first few)
  a(79, "Naziat", "النازعات", 1, "وَالنَّازِعَاتِ غَرْقًا", "Şiddetle çekip çıkaranlara andolsun.", 583),
  a(79, "Naziat", "النازعات", 2, "وَالنَّاشِطَاتِ نَشْطًا", "Yumuşakça çekip alanlara,", 583),
  a(79, "Naziat", "النازعات", 3, "وَالسَّابِحَاتِ سَبْحًا", "Yüzüp gidenlere,", 583),
  a(79, "Naziat", "النازعات", 4, "فَالسَّابِقَاتِ سَبْقًا", "Yarışıp geçenlere,", 583),
  a(79, "Naziat", "النازعات", 5, "فَالْمُدَبِّرَاتِ أَمْرًا", "İşi düzenleyenlere andolsun.", 583),

  // Duha
  a(93, "Duha", "الضحى", 1, "وَالضُّحَىٰ", "Kuşluk vaktine andolsun.", 596),
  a(93, "Duha", "الضحى", 2, "وَاللَّيْلِ إِذَا سَجَىٰ", "Karanlığı çöktüğü vakit geceye andolsun ki,", 596),
  a(93, "Duha", "الضحى", 3, "مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ", "Rabbin seni terk etmedi, sana darılmadı da.", 596),
  a(93, "Duha", "الضحى", 4, "وَلَلْآخِرَةُ خَيْرٌ لَكَ مِنَ الْأُولَىٰ", "Ahiret senin için dünyadan elbette daha hayırlıdır.", 596),
  a(93, "Duha", "الضحى", 5, "وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ", "Rabbin sana verecek, sen de hoşnut olacaksın.", 596),
  a(93, "Duha", "الضحى", 6, "أَلَمْ يَجِدْكَ يَتِيمًا فَآوَىٰ", "O seni yetim bulup da barındırmadı mı?", 596),
  a(93, "Duha", "الضحى", 7, "وَوَجَدَكَ ضَالًّا فَهَدَىٰ", "Seni şaşırmış bulup da yol göstermedi mi?", 596),
  a(93, "Duha", "الضحى", 8, "وَوَجَدَكَ عَائِلًا فَأَغْنَىٰ", "Seni yoksul bulup zengin etmedi mi?", 596),
  a(93, "Duha", "الضحى", 9, "فَأَمَّا الْيَتِيمَ فَلَا تَقْهَرْ", "Öyleyse sakın yetimi ezme.", 596),
  a(93, "Duha", "الضحى", 10, "وَأَمَّا السَّائِلَ فَلَا تَنْهَرْ", "El açıp isteyeni de azarlama.", 596),
  a(93, "Duha", "الضحى", 11, "وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ", "Rabbinin nimetini ise hep söyle.", 596),

  // İnşirah
  a(94, "İnşirah", "الشرح", 1, "أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ", "Senin için göğsünü açıp genişletmedik mi?", 596),
  a(94, "İnşirah", "الشرح", 2, "وَوَضَعْنَا عَنْكَ وِزْرَكَ", "Yükünü senden indirmedik mi?", 596),
  a(94, "İnşirah", "الشرح", 3, "الَّذِي أَنْقَضَ ظَهْرَكَ", "O ki sırtını çatırdatmıştı.", 596),
  a(94, "İnşirah", "الشرح", 4, "وَرَفَعْنَا لَكَ ذِكْرَكَ", "Senin şanını yüceltmedik mi?", 596),
  a(94, "İnşirah", "الشرح", 5, "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", "Şüphesiz güçlükle beraber bir kolaylık vardır.", 596),
  a(94, "İnşirah", "الشرح", 6, "إِنَّ مَعَ الْعُسْرِ يُسْرًا", "Gerçekten, güçlükle beraber bir kolaylık vardır.", 596),
  a(94, "İnşirah", "الشرح", 7, "فَإِذَا فَرَغْتَ فَانْصَبْ", "Boş kaldığın zaman yorulurcasına ibadet et.", 596),
  a(94, "İnşirah", "الشرح", 8, "وَإِلَىٰ رَبِّكَ فَارْغَبْ", "Yalnız Rabbine yönel.", 596),

  // Kadir
  a(97, "Kadir", "القدر", 1, "إِنَّا أَنْزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ", "Biz onu (Kur'an'ı) Kadir gecesinde indirdik.", 598),
  a(97, "Kadir", "القدر", 2, "وَمَا أَدْرَاكَ مَا لَيْلَةُ الْقَدْرِ", "Kadir gecesinin ne olduğunu sen bilir misin?", 598),
  a(97, "Kadir", "القدر", 3, "لَيْلَةُ الْقَدْرِ خَيْرٌ مِنْ أَلْفِ شَهْرٍ", "Kadir gecesi bin aydan hayırlıdır.", 598),
  a(97, "Kadir", "القدر", 4, "تَنَزَّلُ الْمَلَائِكَةُ وَالرُّوحُ فِيهَا بِإِذْنِ رَبِّهِمْ مِنْ كُلِّ أَمْرٍ", "O gecede melekler ve Ruh, Rablerinin izniyle her iş için iner.", 598),
  a(97, "Kadir", "القدر", 5, "سَلَامٌ هِيَ حَتَّىٰ مَطْلَعِ الْفَجْرِ", "O gece, tan yeri ağarıncaya kadar esenliktir.", 598),

  // Zilzal
  a(99, "Zilzal", "الزلزلة", 1, "إِذَا زُلْزِلَتِ الْأَرْضُ زِلْزَالَهَا", "Yer kendine has bir sarsıntıyla sarsıldığı zaman,", 599),
  a(99, "Zilzal", "الزلزلة", 2, "وَأَخْرَجَتِ الْأَرْضُ أَثْقَالَهَا", "Yer ağırlıklarını çıkardığı zaman,", 599),
  a(99, "Zilzal", "الزلزلة", 3, "وَقَالَ الْإِنْسَانُ مَا لَهَا", "İnsan: 'Ne oluyor buna?' dediği zaman,", 599),
  a(99, "Zilzal", "الزلزلة", 4, "يَوْمَئِذٍ تُحَدِّثُ أَخْبَارَهَا", "O gün haberlerini anlatır.", 599),
  a(99, "Zilzal", "الزلزلة", 5, "بِأَنَّ رَبَّكَ أَوْحَىٰ لَهَا", "Çünkü Rabbin ona vahyetmiştir.", 599),
  a(99, "Zilzal", "الزلزلة", 6, "يَوْمَئِذٍ يَصْدُرُ النَّاسُ أَشْتَاتًا لِيُرَوْا أَعْمَالَهُمْ", "O gün insanlar amellerinin kendilerine gösterilmesi için bölük bölük çıkarlar.", 599),
  a(99, "Zilzal", "الزلزلة", 7, "فَمَنْ يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ", "Kim zerre kadar hayır işlerse onu görür.", 599),
  a(99, "Zilzal", "الزلزلة", 8, "وَمَنْ يَعْمَلْ مِثْقَالَ ذَرَّةٍ شَرًّا يَرَهُ", "Kim zerre kadar şer işlerse onu görür.", 599),

  // Adiyat
  a(100, "Adiyat", "العاديات", 1, "وَالْعَادِيَاتِ ضَبْحًا", "Soluya soluya koşanlara andolsun.", 599),
  a(100, "Adiyat", "العاديات", 2, "فَالْمُورِيَاتِ قَدْحًا", "Çakarak ateş çıkaranlara,", 599),
  a(100, "Adiyat", "العاديات", 3, "فَالْمُغِيرَاتِ صُبْحًا", "Sabahleyin baskın yapanlara,", 599),

  // Asr
  a(103, "Asr", "العصر", 1, "وَالْعَصْرِ", "Asra andolsun.", 601),
  a(103, "Asr", "العصر", 2, "إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ", "Şüphesiz insan ziyandadır.", 601),
  a(103, "Asr", "العصر", 3, "إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ", "Ancak inanıp salih amel işleyenler, birbirlerine hakkı ve sabrı tavsiye edenler müstesna.", 601),

  // Hümeze
  a(104, "Hümeze", "الهمزة", 1, "وَيْلٌ لِكُلِّ هُمَزَةٍ لُمَزَةٍ", "Arkadan çekiştirip yüze karşı eğlenen her kişiye yazıklar olsun.", 601),
  a(104, "Hümeze", "الهمزة", 2, "الَّذِي جَمَعَ مَالًا وَعَدَّدَهُ", "O ki, mal toplamış ve onu sayıp durmuştur.", 601),
  a(104, "Hümeze", "الهمزة", 3, "يَحْسَبُ أَنَّ مَالَهُ أَخْلَدَهُ", "Malının kendisini ebedi kılacağını sanır.", 601),

  // Fil
  a(105, "Fil", "الفيل", 1, "أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ", "Rabbinin fil sahiplerine ne yaptığını görmedin mi?", 601),
  a(105, "Fil", "الفيل", 2, "أَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ", "Onların tuzaklarını boşa çıkarmadı mı?", 601),
  a(105, "Fil", "الفيل", 3, "وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ", "Üzerlerine sürü sürü kuşlar gönderdi.", 601),
  a(105, "Fil", "الفيل", 4, "تَرْمِيهِمْ بِحِجَارَةٍ مِنْ سِجِّيلٍ", "Onlara çamurdan pişirilmiş taşlar atıyorlardı.", 601),
  a(105, "Fil", "الفيل", 5, "فَجَعَلَهُمْ كَعَصْفٍ مَأْكُولٍ", "Onları yenmiş ekin yaprağı gibi yaptı.", 601),

  // Kureyş
  a(106, "Kureyş", "قريش", 1, "لِإِيلَافِ قُرَيْشٍ", "Kureyş'in alıştırılması için.", 602),
  a(106, "Kureyş", "قريش", 2, "إِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ", "Onların kış ve yaz yolculuğuna alıştırılmaları için.", 602),
  a(106, "Kureyş", "قريش", 3, "فَلْيَعْبُدُوا رَبَّ هَٰذَا الْبَيْتِ", "Bu Ev'in (Kâbe'nin) Rabbine kulluk etsinler.", 602),
  a(106, "Kureyş", "قريش", 4, "الَّذِي أَطْعَمَهُمْ مِنْ جُوعٍ وَآمَنَهُمْ مِنْ خَوْفٍ", "Onları açlıktan doyuran, korkudan emin kılan Rablerine.", 602),

  // Maun
  a(107, "Maun", "الماعون", 1, "أَرَأَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ", "Dini yalanlayanı gördün mü?", 602),
  a(107, "Maun", "الماعون", 2, "فَذَٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ", "İşte o, yetimi itip kakar.", 602),
  a(107, "Maun", "الماعون", 3, "وَلَا يَحُضُّ عَلَىٰ طَعَامِ الْمِسْكِينِ", "Yoksulu doyurmaya teşvik etmez.", 602),

  // Kevser
  a(108, "Kevser", "الكوثر", 1, "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", "Şüphesiz biz sana Kevser'i verdik.", 602),
  a(108, "Kevser", "الكوثر", 2, "فَصَلِّ لِرَبِّكَ وَانْحَرْ", "Öyleyse Rabbin için namaz kıl ve kurban kes.", 602),
  a(108, "Kevser", "الكوثر", 3, "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ", "Asıl soyu kesik olan, sana buğzedendir.", 602),

  // Kafirun
  a(109, "Kafirun", "الكافرون", 1, "قُلْ يَا أَيُّهَا الْكَافِرُونَ", "De ki: Ey kafirler!", 603),
  a(109, "Kafirun", "الكافرون", 2, "لَا أَعْبُدُ مَا تَعْبُدُونَ", "Ben sizin taptıklarınıza tapmam.", 603),
  a(109, "Kafirun", "الكافرون", 3, "وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ", "Siz de benim taptığıma tapacak değilsiniz.", 603),
  a(109, "Kafirun", "الكافرون", 4, "وَلَا أَنَا عَابِدٌ مَا عَبَدْتُمْ", "Ben de sizin taptıklarınıza tapacak değilim.", 603),
  a(109, "Kafirun", "الكافرون", 5, "وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ", "Siz de benim taptığıma tapacak değilsiniz.", 603),
  a(109, "Kafirun", "الكافرون", 6, "لَكُمْ دِينُكُمْ وَلِيَ دِينِ", "Sizin dininiz size, benim dinim banadır.", 603),

  // Nasr
  a(110, "Nasr", "النصر", 1, "إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ", "Allah'ın yardımı ve fetih geldiğinde,", 603),
  a(110, "Nasr", "النصر", 2, "وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا", "Ve insanların bölük bölük Allah'ın dinine girdiklerini gördüğünde,", 603),
  a(110, "Nasr", "النصر", 3, "فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا", "Rabbini hamd ile tesbih et ve O'ndan bağışlanma dile. Şüphesiz O, tövbeleri çok kabul edendir.", 603),

  // Tebbet
  a(111, "Tebbet", "المسد", 1, "تَبَّتْ يَدَا أَبِي لَهَبٍ وَتَبَّ", "Ebu Leheb'in iki eli kurudu, kendisi de helak oldu.", 603),
  a(111, "Tebbet", "المسد", 2, "مَا أَغْنَىٰ عَنْهُ مَالُهُ وَمَا كَسَبَ", "Malı ve kazandıkları ona fayda vermedi.", 603),
  a(111, "Tebbet", "المسد", 3, "سَيَصْلَىٰ نَارًا ذَاتَ لَهَبٍ", "Alevli bir ateşe girecek.", 603),

  // İhlas
  a(112, "İhlas", "الإخلاص", 1, "قُلْ هُوَ اللَّهُ أَحَدٌ", "De ki: O Allah birdir.", 604),
  a(112, "İhlas", "الإخلاص", 2, "اللَّهُ الصَّمَدُ", "Allah Samed'dir (hiçbir şeye muhtaç değildir).", 604),
  a(112, "İhlas", "الإخلاص", 3, "لَمْ يَلِدْ وَلَمْ يُولَدْ", "Doğurmamış ve doğmamıştır.", 604),
  a(112, "İhlas", "الإخلاص", 4, "وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ", "Hiçbir şey O'na denk değildir.", 604),

  // Felak
  a(113, "Felak", "الفلق", 1, "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", "De ki: Sığınırım sabahın Rabbine,", 604),
  a(113, "Felak", "الفلق", 2, "مِنْ شَرِّ مَا خَلَقَ", "Yarattığı şeylerin şerrinden,", 604),
  a(113, "Felak", "الفلق", 3, "وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ", "Karanlığı çöktüğünde gecenin şerrinden,", 604),
  a(113, "Felak", "الفلق", 4, "وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", "Düğümlere üfleyen büyücülerin şerrinden,", 604),
  a(113, "Felak", "الفلق", 5, "وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ", "Haset ettiğinde hasetçinin şerrinden.", 604),

  // Nas
  a(114, "Nas", "الناس", 1, "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", "De ki: İnsanların Rabbine sığınırım.", 604),
  a(114, "Nas", "الناس", 2, "مَلِكِ النَّاسِ", "İnsanların Melik'ine,", 604),
  a(114, "Nas", "الناس", 3, "إِلَٰهِ النَّاسِ", "İnsanların İlahına,", 604),
  a(114, "Nas", "الناس", 4, "مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", "Sinsi vesvesecinin şerrinden,", 604),
  a(114, "Nas", "الناس", 5, "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", "O ki, insanların göğüslerine vesvese verir,", 604),
  a(114, "Nas", "الناس", 6, "مِنَ الْجِنَّةِ وَالنَّاسِ", "Cinlerden ve insanlardan.", 604),
];

// "Similar verses" pairs that memorizers often confuse (Mütaşabih)
export const SIMILAR_AYAH_IDS: string[][] = [
  ["94:5", "94:6"], // fa-inna ma'al usri yusra vs inna ma'al usri yusra
  ["78:4", "78:5"], // kallā sayaʿlamūn pairs
  ["109:3", "109:5"], // wa lā antum ʿābidūna mā aʿbud (repeated)
  ["55:13", "55:16"], // not in our data but placeholder
];
