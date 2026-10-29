import bcrypt from "bcryptjs";
import {
  clearCollection,
  closePool,
  createItem,
  updateSettings,
  upsertAdmin,
} from "./db.js";
import "./config.js";

const scholars = [
  {
    id: "abu-hanifa",
    name: "Imam Abu Hanifa",
    era: "699–767 CE",
    eraAr: "٦٩٩–٧٦٧ م",
    title: "The Great Imam",
    titleAr: "الإمام الأعظم",
    arabic: "أبو حنيفة النعمان",
    bio: "Founder of the Hanafi school of Islamic jurisprudence, known for his use of reason and analogy in Fiqh.",
    bioAr: "مؤسس المذهب الحنفي في الفقه الإسلامي، عُرف باعتماده على الرأي والقياس في الفقه.",
    contributions: ["Hanafi Fiqh", "Systematic jurisprudence", "Rational legal theory"],
    contributionsAr: ["الفقه الحنفي", "تأصيل الفقه المنهجي", "النظرية القانونية العقلية"],
  },
  {
    id: "malik",
    name: "Imam Malik ibn Anas",
    era: "711–795 CE",
    eraAr: "٧١١–٧٩٥ م",
    title: "Imam of Madinah",
    titleAr: "إمام دار الهجرة",
    arabic: "مالك بن أنس",
    bio: "Compiled Al-Muwatta, one of the earliest hadith collections, and founded the Maliki school.",
    bioAr: "جمع الموطأ، أحد أقدم كتب الحديث، وأسس المذهب المالكي.",
    contributions: ["Al-Muwatta", "Maliki Fiqh", "Practice of Madinah as legal source"],
    contributionsAr: ["الموطأ", "الفقه المالكي", "عمل أهل المدينة كمصدر فقهي"],
  },
  {
    id: "shafii",
    name: "Imam ash-Shafi'i",
    era: "767–820 CE",
    eraAr: "٧٦٧–٨٢٠ م",
    title: "Father of Usul al-Fiqh",
    titleAr: "أبو أصول الفقه",
    arabic: "محمد بن إدريس الشافعي",
    bio: "Systematized Islamic legal methodology and founded the Shafi'i school of thought.",
    bioAr: "أسّس منهجية أصول الفقه الإسلامي وأسس المذهب الشافعي.",
    contributions: ["Ar-Risala", "Usul al-Fiqh methodology", "Shafi'i Fiqh"],
    contributionsAr: ["الرسالة", "منهج أصول الفقه", "الفقه الشافعي"],
  },
  {
    id: "ahmad",
    name: "Imam Ahmad ibn Hanbal",
    era: "780–855 CE",
    eraAr: "٧٨٠–٨٥٥ م",
    title: "Imam of Ahl al-Hadith",
    titleAr: "إمام أهل الحديث",
    arabic: "أحمد بن حنبل",
    bio: "Compiled the Musnad, one of the largest hadith collections, and founded the Hanbali school.",
    bioAr: "جمع المسند، أحد أكبر كتب الحديث، وأسس المذهب الحنبلي.",
    contributions: ["Musnad Ahmad", "Hanbali Fiqh", "Stood firm during the Mihna"],
    contributionsAr: ["مسند أحمد", "الفقه الحنبلي", "الثبات في المحنة"],
  },
  {
    id: "bukhari",
    name: "Imam al-Bukhari",
    era: "810–870 CE",
    eraAr: "٨١٠–٨٧٠ م",
    title: "Amir al-Mu'minin fil-Hadith",
    titleAr: "أمير المؤمنين في الحديث",
    arabic: "محمد بن إسماعيل البخاري",
    bio: "Compiled Sahih al-Bukhari, universally regarded as the most authentic hadith collection.",
    bioAr: "جمع صحيح البخاري، أصح كتاب بعد كتاب الله في الحديث النبوي.",
    contributions: ["Sahih al-Bukhari", "Hadith criticism methodology"],
    contributionsAr: ["صحيح البخاري", "منهج نقد الحديث"],
  },
  {
    id: "ibn-taymiyyah",
    name: "Ibn Taymiyyah",
    era: "1263–1328 CE",
    eraAr: "١٢٦٣–١٣٢٨ م",
    title: "Shaykh al-Islam",
    titleAr: "شيخ الإسلام",
    arabic: "ابن تيمية",
    bio: "Prolific scholar known for his extensive writings on theology, jurisprudence, and refutations.",
    bioAr: "عالم غزير التأليف في العقيدة والفقه والردود، ومن أبرز أعلام الإصلاح العلمي.",
    contributions: ["Majmu' al-Fatawa", "Revival of Salafi thought", "Theological works"],
    contributionsAr: ["مجموع الفتاوى", "إحياء المنهج السلفي", "المؤلفات العقدية"],
  },
];

const blogPosts = [
  {
    id: "golden-age",
    title: "The Golden Age of Islamic Science",
    excerpt: "How Muslim scholars preserved and advanced human knowledge during the medieval period.",
    category: "History",
    date: "Mar 5, 2026",
    readTime: "8 min",
    body: "Muslim scholars preserved and advanced human knowledge across mathematics, medicine, astronomy, and philosophy during the medieval period.",
  },
  {
    id: "five-pillars",
    title: "Understanding the Five Pillars",
    excerpt: "A comprehensive guide to the foundational obligations every Muslim should know.",
    category: "Basics",
    date: "Mar 3, 2026",
    readTime: "5 min",
    body: "The Five Pillars of Islam form the foundation of a Muslim's faith and practice.",
  },
  {
    id: "women-scholars",
    title: "Women Scholars in Islamic History",
    excerpt: "Celebrating the often-overlooked female scholars who shaped Islamic knowledge.",
    category: "Scholars",
    date: "Feb 28, 2026",
    readTime: "7 min",
    body: "Throughout Islamic history, women scholars played vital roles in transmitting knowledge.",
  },
  {
    id: "architecture",
    title: "Islamic Architecture: A Visual Journey",
    excerpt: "From the Dome of the Rock to the Alhambra — exploring Islamic architectural heritage.",
    category: "Culture",
    date: "Feb 25, 2026",
    readTime: "6 min",
    body: "Islamic architecture reflects centuries of spiritual and artistic excellence.",
  },
  {
    id: "teaching-children",
    title: "Teaching Islam to Children Effectively",
    excerpt: "Practical tips for parents and educators to make Islamic learning engaging for kids.",
    category: "Education",
    date: "Feb 20, 2026",
    readTime: "4 min",
    body: "Engaging children with stories, games, and age-appropriate lessons builds lasting faith.",
  },
  {
    id: "trade-ethics",
    title: "The Ethics of Trade in Islam",
    excerpt: "Exploring Islamic principles of fairness, honesty and ethics in commerce.",
    category: "Ethics",
    date: "Feb 18, 2026",
    readTime: "5 min",
    body: "Islam emphasizes honesty, fairness, and justice in all commercial dealings.",
  },
];

const books = [
  {
    id: "quran-english",
    title: "The Noble Quran (English Translation)",
    titleAr: "القرآن الكريم (ترجمة إنجليزية)",
    author: "Sahih International",
    authorAr: "صحيح إنترناشيونال",
    category: "Quran",
    categoryAr: "القرآن",
    description: "Complete English translation of the Holy Quran with clear and accurate rendering of the meanings.",
    descriptionAr: "ترجمة إنجليزية كاملة للقرآن الكريم مع تقديم واضح ودقيق للمعاني.",
    pages: 604,
    language: "English / Arabic",
    pdfUrl: "https://archive.org/download/TheNobleQuran-English/Quran-English.pdf",
    coverColor: "from-emerald-600 to-emerald-800",
  },
  {
    id: "riyadh-saliheen",
    title: "Riyad as-Salihin",
    titleAr: "رياض الصالحين",
    author: "Imam An-Nawawi",
    authorAr: "الإمام النووي",
    category: "Hadith",
    categoryAr: "الحديث",
    description: "A compilation of verses from the Quran and hadith by Imam An-Nawawi covering all aspects of Islamic ethics and conduct.",
    descriptionAr: "مجموعة من آيات القرآن والأحاديث النبوية للإمام النووي تغطي جميع جوانب الأخلاق والسلوك الإسلامي.",
    pages: 800,
    language: "Arabic / English",
    pdfUrl: "https://archive.org/download/RiyadUs-saliheen/Riyad-us-Saliheen.pdf",
    coverColor: "from-amber-600 to-amber-800",
  },
  {
    id: "sahih-bukhari",
    title: "Sahih Al-Bukhari",
    titleAr: "صحيح البخاري",
    author: "Imam Al-Bukhari",
    authorAr: "الإمام البخاري",
    category: "Hadith",
    categoryAr: "الحديث",
    description: "The most authentic collection of Hadith, compiled by Imam Muhammad ibn Ismail al-Bukhari.",
    descriptionAr: "أصح مجموعة أحاديث نبوية، جمعها الإمام محمد بن إسماعيل البخاري.",
    pages: 1500,
    language: "Arabic / English",
    pdfUrl: "https://archive.org/download/SahihAlBukhariVol.317732702702/Sahih%20Al-Bukhari%20Vol.%201%20-%201-875.pdf",
    coverColor: "from-blue-600 to-blue-800",
  },
  {
    id: "fortress-muslim",
    title: "Fortress of the Muslim",
    titleAr: "حصن المسلم",
    author: "Sa'id bin Ali Al-Qahtani",
    authorAr: "سعيد بن علي القحطاني",
    category: "Du'a & Dhikr",
    categoryAr: "الدعاء والذكر",
    description: "Invocations from the Quran and Sunnah — the essential daily supplications for every Muslim.",
    descriptionAr: "أدعية من القرآن والسنة — الأدعية اليومية الأساسية لكل مسلم.",
    pages: 160,
    language: "Arabic / English",
    pdfUrl: "https://archive.org/download/HisnulMuslimFortressOfTheMuslim/Hisnul%20Muslim%20-%20Fortress%20of%20the%20Muslim.pdf",
    coverColor: "from-teal-600 to-teal-800",
  },
  {
    id: "sealed-nectar",
    title: "The Sealed Nectar (Ar-Raheeq Al-Makhtum)",
    titleAr: "الرحيق المختوم",
    author: "Safi-ur-Rahman al-Mubarakpuri",
    authorAr: "صفي الرحمن المباركفوري",
    category: "Seerah",
    categoryAr: "السيرة",
    description: "Award-winning biography of Prophet Muhammad ﷺ, widely regarded as one of the best Seerah books.",
    descriptionAr: "سيرة حائزة على جوائز للنبي محمد ﷺ، تُعتبر من أفضل كتب السيرة النبوية.",
    pages: 500,
    language: "English",
    pdfUrl: "https://archive.org/download/TheSealedNectar-Ar-raheequl-makhtum/TheSealedNectar-Ar-RaheequlMakhtum.pdf",
    coverColor: "from-purple-600 to-purple-800",
  },
  {
    id: "forty-nawawi",
    title: "An-Nawawi's Forty Hadith",
    titleAr: "الأربعون النووية",
    author: "Imam An-Nawawi",
    authorAr: "الإمام النووي",
    category: "Hadith",
    categoryAr: "الحديث",
    description: "A collection of 42 important hadiths covering the fundamentals of Islam, faith, worship, and conduct.",
    descriptionAr: "مجموعة من ٤٢ حديثاً مهماً تغطي أساسيات الإسلام والإيمان والعبادة والسلوك.",
    pages: 120,
    language: "Arabic / English",
    pdfUrl: "https://archive.org/download/AnNawawiFortyHadiths/An-Nawawi%20Forty%20Hadiths.pdf",
    coverColor: "from-rose-600 to-rose-800",
  },
  {
    id: "tafsir-ibn-kathir",
    title: "Tafsir Ibn Kathir (Abridged)",
    titleAr: "تفسير ابن كثير (مختصر)",
    author: "Ibn Kathir",
    authorAr: "ابن كثير",
    category: "Tafsir",
    categoryAr: "التفسير",
    description: "One of the most respected and widely used Tafsir works, explaining the Quran using hadith and statements of the Sahabah.",
    descriptionAr: "أحد أكثر كتب التفسير احتراماً واستخداماً، يشرح القرآن بالأحاديث وأقوال الصحابة.",
    pages: 2000,
    language: "English",
    pdfUrl: "https://archive.org/download/TafsirIbnKathirenglish114SurahsPdf/TafsirIbnKathir.pdf",
    coverColor: "from-indigo-600 to-indigo-800",
  },
  {
    id: "purification-heart",
    title: "Purification of the Heart",
    titleAr: "تزكية القلوب",
    author: "Hamza Yusuf",
    authorAr: "حمزة يوسف",
    category: "Spirituality",
    categoryAr: "الروحانيات",
    description: "Signs, symptoms, and cures of the spiritual diseases of the heart based on Islamic scholarship.",
    descriptionAr: "علامات وأعراض وعلاج الأمراض الروحية للقلب بناءً على العلم الإسلامي.",
    pages: 240,
    language: "English",
    pdfUrl: "https://archive.org/download/PurificationOfTheHeart/Purification%20of%20the%20Heart.pdf",
    coverColor: "from-cyan-600 to-cyan-800",
  },
];

const videos = [
  { id: "v1", title: "The Story of Prophet Adam (AS)", category: "Prophet Stories", duration: "12:34", views: "245K", thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=640&h=360&fit=crop", featured: true },
  { id: "v2", title: "Abu Bakr As-Siddiq – The Truthful", category: "Companions", duration: "18:20", views: "180K", thumbnail: "https://images.unsplash.com/photo-1585036156171-384164a8c141?w=640&h=360&fit=crop" },
  { id: "v3", title: "The Story of Surah Al-Kahf", category: "Quran Stories", duration: "22:15", views: "312K", thumbnail: "https://images.unsplash.com/photo-1542816417-0983c9c7ad02?w=640&h=360&fit=crop" },
  { id: "v4", title: "Prophet Nuh (AS) and the Great Flood", category: "Prophet Stories", duration: "15:45", views: "198K", thumbnail: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=640&h=360&fit=crop" },
  { id: "v5", title: "The Rise of Islamic Civilization", category: "Islamic History", duration: "28:10", views: "156K", thumbnail: "https://images.unsplash.com/photo-1564769625392-651b89c75a77?w=640&h=360&fit=crop" },
  { id: "v6", title: "Tala'al Badru Alayna – Animated", category: "Kids Nasheed", duration: "4:30", views: "520K", thumbnail: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=640&h=360&fit=crop" },
  { id: "v7", title: "Prophet Ibrahim (AS) – Friend of Allah", category: "Prophet Stories", duration: "20:00", views: "275K", thumbnail: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=640&h=360&fit=crop" },
  { id: "v8", title: "Umar Ibn Al-Khattab – The Just", category: "Companions", duration: "24:50", views: "210K", thumbnail: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=640&h=360&fit=crop" },
  { id: "v9", title: "How to Perform Wudu – For Kids", category: "Daily Lessons", duration: "6:15", views: "430K", thumbnail: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=640&h=360&fit=crop" },
  { id: "v10", title: "The Story of Prophet Yusuf (AS)", category: "Quran Stories", duration: "25:30", views: "340K", thumbnail: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=640&h=360&fit=crop" },
  { id: "v11", title: "The Battle of Badr", category: "Islamic History", duration: "30:00", views: "190K", thumbnail: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=640&h=360&fit=crop" },
  { id: "v12", title: "Morning & Evening Adhkar – Animated", category: "Daily Lessons", duration: "8:45", views: "380K", thumbnail: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=640&h=360&fit=crop" },
];

const adhkar = [
  { id: "m1", category: "morning", arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ", transliteration: "Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la shareeka lah", translation: "We have entered the morning and the dominion belongs to Allah. Praise is to Allah. None has the right to be worshipped but Allah alone, with no partner.", repeat: 1, reference: "Muslim 2723" },
  { id: "m2", category: "morning", arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ", transliteration: "Allahumma bika asbahna wa bika amsayna wa bika nahya wa bika namutu wa ilaykan-nushur", translation: "O Allah, by You we enter the morning, by You we enter the evening, by You we live, by You we die, and to You is the resurrection.", repeat: 1, reference: "At-Tirmidhi 3391" },
  { id: "m3", category: "morning", arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", transliteration: "SubhanAllahi wa bihamdihi", translation: "Glory is to Allah and praise is to Him.", repeat: 100, reference: "Muslim 2692" },
  { id: "m4", category: "morning", arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ", transliteration: "La ilaha illallahu wahdahu la shareeka lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadeer", translation: "None has the right to be worshipped but Allah alone, with no partner. His is the dominion and His is the praise, and He is Able to do all things.", repeat: 10, reference: "Bukhari 6403" },
  { id: "m5", category: "morning", arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", transliteration: "A'udhu bikalimatillahit-tammati min sharri ma khalaq", translation: "I seek refuge in the perfect words of Allah from the evil of what He has created.", repeat: 3, reference: "Muslim 2708" },
  { id: "m6", category: "morning", arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", transliteration: "Bismillahil-ladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa huwas-Sami'ul-'Alim", translation: "In the name of Allah, with whose name nothing can harm on earth or in heaven, and He is the All-Hearing, the All-Knowing.", repeat: 3, reference: "Abu Dawud 5088" },
  { id: "m7", category: "morning", arabic: "اللَّهُمَّ عَافِنِي فِي بَدَنِي اللَّهُمَّ عَافِنِي فِي سَمْعِي اللَّهُمَّ عَافِنِي فِي بَصَرِي", transliteration: "Allahumma 'afini fi badani, Allahumma 'afini fi sam'i, Allahumma 'afini fi basari", translation: "O Allah, grant me health in my body. O Allah, grant me health in my hearing. O Allah, grant me health in my sight.", repeat: 3, reference: "Abu Dawud 5090" },
  { id: "m8", category: "morning", arabic: "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ", transliteration: "Hasbiyallahu la ilaha illa huwa, 'alayhi tawakkaltu, wa huwa Rabbul-'Arshil-'Adheem", translation: "Allah is sufficient for me. There is no god but He. I have placed my trust in Him, and He is Lord of the Majestic Throne.", repeat: 7, reference: "Abu Dawud 5081" },
  { id: "e1", category: "evening", arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ", transliteration: "Amsayna wa amsal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la shareeka lah", translation: "We have entered the evening and the dominion belongs to Allah. Praise is to Allah. None has the right to be worshipped but Allah alone.", repeat: 1, reference: "Muslim 2723" },
  { id: "e2", category: "evening", arabic: "اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ", transliteration: "Allahumma bika amsayna wa bika asbahna wa bika nahya wa bika namutu wa ilaykal-maseer", translation: "O Allah, by You we enter the evening, by You we enter the morning, by You we live, by You we die, and to You is the return.", repeat: 1, reference: "At-Tirmidhi 3391" },
  { id: "e3", category: "evening", arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", transliteration: "SubhanAllahi wa bihamdihi", translation: "Glory is to Allah and praise is to Him.", repeat: 100, reference: "Muslim 2692" },
  { id: "e4", category: "evening", arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", transliteration: "A'udhu bikalimatillahit-tammati min sharri ma khalaq", translation: "I seek refuge in the perfect words of Allah from the evil of what He has created.", repeat: 3, reference: "Muslim 2708" },
  { id: "e5", category: "evening", arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", transliteration: "Bismillahil-ladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa huwas-Sami'ul-'Alim", translation: "In the name of Allah, with whose name nothing can harm on earth or in heaven, and He is the All-Hearing, the All-Knowing.", repeat: 3, reference: "Abu Dawud 5088" },
  { id: "e6", category: "evening", arabic: "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ", transliteration: "Hasbiyallahu la ilaha illa huwa, 'alayhi tawakkaltu, wa huwa Rabbul-'Arshil-'Adheem", translation: "Allah is sufficient for me. There is no god but He. I have placed my trust in Him, and He is Lord of the Majestic Throne.", repeat: 7, reference: "Abu Dawud 5081" },
  { id: "s1", category: "situational", arabic: "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", transliteration: "Bismillahi tawakkaltu 'alallahi wa la hawla wa la quwwata illa billah", translation: "In the name of Allah, I place my trust in Allah, and there is no might nor power except with Allah.", repeat: 1, reference: "Abu Dawud 5095" },
  { id: "s2", category: "situational", arabic: "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ", transliteration: "Rabbighfir li wa tub 'alayya innaka antat-Tawwabur-Raheem", translation: "My Lord, forgive me and accept my repentance. You are the Acceptor of Repentance, the Most Merciful.", repeat: 1, reference: "At-Tirmidhi 3434" },
  { id: "s3", category: "situational", arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ", transliteration: "Allahumma inni a'udhu bika minal-hammi wal-hazan", translation: "O Allah, I seek refuge in You from worry and grief.", repeat: 1, reference: "Bukhari 6369" },
  { id: "s4", category: "situational", arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", transliteration: "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina 'adhaban-nar", translation: "Our Lord, give us good in this world and in the Hereafter, and protect us from the punishment of the Fire.", repeat: 1, reference: "Quran 2:201" },
  { id: "s5", category: "situational", arabic: "اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي", transliteration: "Allahummahdini wa saddidni", translation: "O Allah, guide me and keep me on the right path.", repeat: 1, reference: "Muslim 2725" },
  { id: "s6", category: "situational", arabic: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ", transliteration: "Subhanal-ladhi sakh-khara lana hadha wa ma kunna lahu muqrinin", translation: "Glory to Him who has subjected this to us, and we could never have it by our efforts.", repeat: 1, reference: "Quran 43:13 — Dua for travel" },
];

const dailyKnowledge = [
  { id: "dk1", category: "Hadith", text: '"The best among you are those who learn the Quran and teach it."', arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", source: "Sahih al-Bukhari" },
  { id: "dk2", category: "Du'a", text: "My Lord, increase me in knowledge.", arabic: "رَبِّ زِدْنِي عِلْمًا", source: "Quran 20:114" },
  { id: "dk3", category: "Reminder", text: "Seeking knowledge is an obligation upon every Muslim.", arabic: "طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ", source: "Ibn Majah" },
];

const islamicEvents = [
  { id: "ev1", month: 1, day: 1, name: "Islamic New Year", nameAr: "رأس السنة الهجرية", description: "The first day of the Islamic calendar.", color: "bg-primary" },
  { id: "ev2", month: 1, day: 10, name: "Day of Ashura", nameAr: "يوم عاشوراء", description: "Fasting recommended. Commemorates the day Allah saved Musa.", color: "bg-primary" },
  { id: "ev3", month: 3, day: 12, name: "Mawlid al-Nabi ﷺ", nameAr: "المولد النبوي الشريف", description: "Birth of Prophet Muhammad ﷺ.", color: "bg-accent" },
  { id: "ev4", month: 7, day: 27, name: "Isra & Mi'raj", nameAr: "الإسراء والمعراج", description: "Night Journey and Ascension of Prophet Muhammad ﷺ.", color: "bg-accent" },
  { id: "ev5", month: 8, day: 15, name: "Shab-e-Barat", nameAr: "ليلة النصف من شعبان", description: "Night of Forgiveness.", color: "bg-primary" },
  { id: "ev6", month: 9, day: 1, name: "Start of Ramadan", nameAr: "بداية رمضان", description: "The blessed month of fasting begins.", color: "bg-accent" },
  { id: "ev7", month: 9, day: 27, name: "Laylat al-Qadr", nameAr: "ليلة القدر", description: "The Night of Power — better than a thousand months.", color: "bg-accent" },
  { id: "ev8", month: 10, day: 1, name: "Eid al-Fitr", nameAr: "عيد الفطر", description: "Festival of breaking the fast.", color: "bg-accent" },
  { id: "ev9", month: 12, day: 8, name: "Day of Tarwiyah", nameAr: "يوم التروية", description: "Start of Hajj rituals.", color: "bg-primary" },
  { id: "ev10", month: 12, day: 9, name: "Day of Arafah", nameAr: "يوم عرفة", description: "Standing at Arafah — fasting highly recommended.", color: "bg-accent" },
  { id: "ev11", month: 12, day: 10, name: "Eid al-Adha", nameAr: "عيد الأضحى", description: "Festival of Sacrifice.", color: "bg-accent" },
];

const tasbihPresets = [
  { id: "subhanallah", arabic: "سُبْحَانَ اللَّهِ", transliteration: "SubhanAllah", translation: "Glory be to Allah", defaultTarget: 33 },
  { id: "alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ", transliteration: "Alhamdulillah", translation: "All praise is due to Allah", defaultTarget: 33 },
  { id: "allahuakbar", arabic: "اللَّهُ أَكْبَرُ", transliteration: "Allahu Akbar", translation: "Allah is the Greatest", defaultTarget: 34 },
  { id: "lailaha", arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ", transliteration: "La ilaha illallah", translation: "There is no god but Allah", defaultTarget: 100 },
  { id: "astaghfirullah", arabic: "أَسْتَغْفِرُ اللَّهَ", transliteration: "Astaghfirullah", translation: "I seek forgiveness from Allah", defaultTarget: 100 },
  { id: "subhanallahwabihamdihi", arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", transliteration: "SubhanAllahi wa bihamdihi", translation: "Glory and praise be to Allah", defaultTarget: 100 },
  { id: "hawqala", arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", transliteration: "La hawla wa la quwwata illa billah", translation: "There is no power nor strength except with Allah", defaultTarget: 33 },
  { id: "salawat", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّد", transliteration: "Allahumma salli 'ala Muhammad", translation: "O Allah, send blessings upon Muhammad", defaultTarget: 100 },
];

const forumPosts = [
  {
    id: "1",
    title: "What is the ruling on combining prayers while traveling?",
    titleAr: "ما حكم الجمع بين الصلوات في السفر؟",
    body: "I frequently travel for work and want to know the conditions under which combining prayers (Jam') is permissible according to the four schools of thought.",
    bodyAr: "أسافر كثيراً للعمل وأريد معرفة شروط جواز الجمع بين الصلوات عند المذاهب الأربعة.",
    category: "fiqh",
    tags: ["prayer", "travel", "madhab"],
    author: "SeekingKnowledge",
    authorAr: "طالب_علم",
    date: "2026-03-07",
    upvotes: 12,
    answers: [
      {
        id: "a1",
        body: "According to the Hanafi school, combining prayers is generally not permitted except at Arafah and Muzdalifah during Hajj. However, the Shafi'i, Maliki, and Hanbali schools allow combining Dhuhr with Asr, and Maghrib with Isha while traveling a distance that qualifies as safar (approximately 80km+).",
        bodyAr: "عند الحنفية لا يُجمع إلا في عرفة ومزدلفة، بينما يجيز الشافعية والمالكية والحنابلة الجمع في السفر مسافة القصر (نحو ٨٠ كم فأكثر) بين الظهر والعصر وبين المغرب والعشاء.",
        author: "FiqhStudent",
        authorAr: "طالب_فقه",
        date: "2026-03-07",
        upvotes: 8,
      },
      {
        id: "a2",
        body: "It's important to note that the concession of combining prayers is meant to ease hardship. The traveler should still try to pray each prayer in its time when possible.",
        bodyAr: "رخصة الجمع شُرعت لرفع الحرج، فالأولى أداء كل صلاة في وقتها إن أمكن.",
        author: "IslamicScholar",
        authorAr: "عالم",
        date: "2026-03-08",
        upvotes: 5,
      },
    ],
  },
  {
    id: "2",
    title: "Understanding the concept of Tawakkul (trust in Allah)",
    titleAr: "فهم معنى التوكل على الله",
    body: "How do we balance tawakkul with taking practical steps in our daily lives? Can someone explain the correct understanding?",
    bodyAr: "كيف نوازن بين التوكل واتخاذ الأسباب في حياتنا اليومية؟",
    category: "aqeedah",
    tags: ["tawakkul", "iman", "daily-life"],
    author: "HeartSeeker",
    authorAr: "باحث_قلب",
    date: "2026-03-06",
    upvotes: 18,
    answers: [
      {
        id: "a3",
        body: "The Prophet ﷺ said: 'Tie your camel, then put your trust in Allah.' This hadith beautifully illustrates the balance — we take the means (asbab) while our hearts rely fully on Allah for the outcome.",
        bodyAr: "قال النبي ﷺ: «اعقلها وتوكّل». نأخذ بالأسباب وقلوبنا تعتمد على الله في النتائج.",
        author: "HadithLover",
        authorAr: "محب_الحديث",
        date: "2026-03-06",
        upvotes: 15,
      },
    ],
  },
  {
    id: "3",
    title: "Best approach to memorize Quran as an adult?",
    titleAr: "أفضل طريقة لحفظ القرآن للكبار؟",
    body: "I'm 35 and want to start memorizing the Quran. What methods and schedules do scholars recommend for adults?",
    bodyAr: "عمري ٣٥ وأريد البدء بحفظ القرآن. ما الطرق والجداول التي يوصي بها العلماء للكبار؟",
    category: "general",
    tags: ["quran", "memorization", "hifz"],
    author: "NewBeginnings",
    authorAr: "بداية_جديدة",
    date: "2026-03-05",
    upvotes: 25,
    answers: [],
  },
];

async function seedCollection(name, items) {
  await clearCollection(name);
  for (let i = 0; i < items.length; i++) {
    await createItem(name, { ...items[i], sortOrder: i });
  }
  console.log(`  ✓ ${name}: ${items.length}`);
}

async function seed() {
  console.log("Seeding MySQL database…");

  await seedCollection("scholars", scholars);
  await seedCollection("blogPosts", blogPosts);
  await seedCollection("books", books);
  await seedCollection("videos", videos);
  await seedCollection("adhkar", adhkar);
  await seedCollection("dailyKnowledge", dailyKnowledge);
  await seedCollection("islamicEvents", islamicEvents);
  await seedCollection("tasbihPresets", tasbihPresets);
  await seedCollection("forumPosts", forumPosts);

  await updateSettings({
    brandName: "Sirat",
    brandTagline: "Path of Knowledge",
    hero: {
      badge: "Islamic Education Platform",
      title: "Walk the Path of",
      titleHighlight: "Knowledge",
      arabicVerse: "اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ",
      subtitle:
        "Explore authentic Islamic knowledge from the dawn of Islam to today. Interactive learning for every age, every heart.",
    },
    footer: {
      description:
        "An Islamic education platform dedicated to spreading authentic knowledge.",
      arabicVerse: "وَقُل رَّبِّ زِدْنِي عِلْمًا",
    },
    moduleImages: {},
  });
  console.log("  ✓ site_settings");

  const passwordHash = await bcrypt.hash("admin123", 10);
  await upsertAdmin("admin", passwordHash);
  console.log("  ✓ admin user");

  await closePool();
  console.log("\nDatabase seeded successfully.");
  console.log("Admin login → username: admin | password: admin123");
}

seed().catch(async (err) => {
  console.error("Seed failed:", err.message);
  console.error("Run `npm run migrate` first and check MySQL credentials in .env");
  await closePool().catch(() => {});
  process.exit(1);
});
