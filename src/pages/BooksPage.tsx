import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { Book, Search, Bookmark, BookmarkCheck, Share2, ExternalLink, Download, Eye, Filter } from "lucide-react";
import Layout from "@/components/Layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useContent } from "@/hooks/useContent";

interface IslamicBook {
  id: string;
  title: string;
  titleAr: string;
  author: string;
  authorAr: string;
  category: string;
  categoryAr: string;
  description: string;
  descriptionAr: string;
  pages: number;
  language: string;
  pdfUrl: string;
  coverColor: string;
}

const BOOKS: IslamicBook[] = [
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

const CATEGORIES = ["All", "Quran", "Hadith", "Seerah", "Tafsir", "Du'a & Dhikr", "Spirituality"];
const CATEGORIES_AR = ["الكل", "القرآن", "الحديث", "السيرة", "التفسير", "الدعاء والذكر", "الروحانيات"];

const BooksPage = () => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const { data: books = BOOKS } = useContent<IslamicBook>("books", BOOKS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [savedBooks, setSavedBooks] = useState<string[]>(() => {
    const saved = localStorage.getItem("sirat-saved-books");
    return saved ? JSON.parse(saved) : [];
  });
  const [viewingBook, setViewingBook] = useState<IslamicBook | null>(null);

  useEffect(() => {
    localStorage.setItem("sirat-saved-books", JSON.stringify(savedBooks));
  }, [savedBooks]);

  const toggleSave = (bookId: string) => {
    setSavedBooks((prev) => {
      if (prev.includes(bookId)) {
        toast.success(isAr ? "تمت إزالة الكتاب من المحفوظات" : "Book removed from saved");
        return prev.filter((id) => id !== bookId);
      }
      toast.success(isAr ? "تم حفظ الكتاب" : "Book saved successfully");
      return [...prev, bookId];
    });
  };

  const shareBook = async (book: IslamicBook) => {
    const shareData = {
      title: isAr ? book.titleAr : book.title,
      text: isAr ? book.descriptionAr : book.description,
      url: book.pdfUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // user cancelled
      }
    } else {
      await navigator.clipboard.writeText(book.pdfUrl);
      toast.success(isAr ? "تم نسخ الرابط" : "Link copied to clipboard");
    }
  };

  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      searchQuery === "" ||
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.titleAr.includes(searchQuery) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.authorAr.includes(searchQuery);
    const matchesCategory =
      selectedCategory === "All" || book.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const savedFilteredBooks = filteredBooks.filter((b) => savedBooks.includes(b.id));

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-10 md:py-16 lg:py-24 overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-90" />
        <div className="absolute inset-0 islamic-pattern opacity-10" />
        <div className="container mx-auto px-3 md:px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-3 md:mb-4 bg-accent/20 text-accent-foreground border-accent/30 text-xs md:text-sm">
              <Book className="w-3 h-3 md:w-3.5 md:h-3.5 mr-1 md:mr-1.5" />
              {isAr ? "المكتبة الإسلامية" : "Islamic Library"}
            </Badge>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-primary-foreground mb-3 md:mb-4">
              {isAr ? "مكتبة الكتب الإسلامية" : "Islamic Books Library"}
            </h1>
            <p className="text-sm md:text-lg text-primary-foreground/80 max-w-2xl mx-auto px-2">
              {isAr
                ? "اكتشف واقرأ مجموعة من أهم الكتب الإسلامية — القرآن والحديث والسيرة والتفسير والمزيد."
                : "Discover and read a curated collection of essential Islamic books — Quran, Hadith, Seerah, Tafsir, and more."}
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-3 md:px-4 py-6 md:py-10">
        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={isAr ? "ابحث عن كتاب أو مؤلف..." : "Search books or authors..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              dir={isAr ? "rtl" : "ltr"}
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full md:w-[200px]">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((cat, i) => (
                <SelectItem key={cat} value={cat}>
                  {isAr ? CATEGORIES_AR[i] : cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Saved Books */}
        {savedFilteredBooks.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-display font-bold text-foreground mb-4 flex items-center gap-2">
              <BookmarkCheck className="w-5 h-5 text-primary" />
              {isAr ? "الكتب المحفوظة" : "Saved Books"}
              <Badge variant="secondary">{savedFilteredBooks.length}</Badge>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {savedFilteredBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  isAr={isAr}
                  isSaved={true}
                  onToggleSave={toggleSave}
                  onShare={shareBook}
                  onView={setViewingBook}
                />
              ))}
            </div>
          </div>
        )}

        {/* All Books */}
        <h2 className="text-xl font-display font-bold text-foreground mb-4 flex items-center gap-2">
          <Book className="w-5 h-5 text-primary" />
          {isAr ? "جميع الكتب" : "All Books"}
          <Badge variant="secondary">{filteredBooks.length}</Badge>
        </h2>

        {filteredBooks.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Book className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>{isAr ? "لم يتم العثور على كتب" : "No books found"}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredBooks.map((book, i) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <BookCard
                  book={book}
                  isAr={isAr}
                  isSaved={savedBooks.includes(book.id)}
                  onToggleSave={toggleSave}
                  onShare={shareBook}
                  onView={setViewingBook}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* PDF Viewer Dialog */}
      <Dialog open={!!viewingBook} onOpenChange={() => setViewingBook(null)}>
        <DialogContent className="max-w-5xl w-[95vw] h-[85vh] md:h-[90vh] flex flex-col p-0">
          <DialogHeader className="px-3 md:px-6 pt-3 md:pt-5 pb-2 md:pb-3 border-b">
            <DialogTitle className="text-sm md:text-lg font-display truncate pr-8">
              {viewingBook && (isAr ? viewingBook.titleAr : viewingBook.title)}
            </DialogTitle>
            <div className="flex items-center gap-1.5 md:gap-2 mt-2">
              {viewingBook && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(viewingBook.pdfUrl, "_blank")}
                    className="text-xs md:text-sm h-7 md:h-8 px-2 md:px-3"
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-1" />
                    <span className="hidden sm:inline">{isAr ? "فتح خارجياً" : "Open External"}</span>
                    <span className="sm:hidden">{isAr ? "فتح" : "Open"}</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs md:text-sm h-7 md:h-8 px-2 md:px-3"
                    asChild
                  >
                    <a href={viewingBook.pdfUrl} download target="_blank" rel="noopener noreferrer">
                      <Download className="w-3.5 h-3.5 mr-1" />
                      {isAr ? "تحميل" : "Download"}
                    </a>
                  </Button>
                </>
              )}
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            {viewingBook && (
              <iframe
                src={`https://docs.google.com/gview?url=${encodeURIComponent(viewingBook.pdfUrl)}&embedded=true`}
                className="w-full h-full border-0"
                title={viewingBook.title}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

interface BookCardProps {
  book: IslamicBook;
  isAr: boolean;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onShare: (book: IslamicBook) => void;
  onView: (book: IslamicBook) => void;
}

const BookCard = ({ book, isAr, isSaved, onToggleSave, onShare, onView }: BookCardProps) => (
  <div className="group rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg transition-all duration-300">
    {/* Cover */}
    <div
      className={`relative h-36 md:h-44 bg-gradient-to-br ${book.coverColor} flex items-center justify-center p-4 md:p-6 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
      role="button"
      tabIndex={0}
      aria-label={isAr ? book.titleAr : book.title}
      onClick={() => onView(book)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onView(book);
        }
      }}
    >
      <div className="text-center">
        <Book className="w-8 h-8 md:w-10 md:h-10 text-white/80 mx-auto mb-1.5 md:mb-2" />
        <h3 className="text-white font-display font-bold text-xs md:text-sm leading-tight line-clamp-2">
          {isAr ? book.titleAr : book.title}
        </h3>
        <p className="text-white/70 text-[10px] md:text-xs mt-0.5 md:mt-1">{isAr ? book.authorAr : book.author}</p>
      </div>
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
        <Eye className="w-7 h-7 md:w-8 md:h-8 text-white" />
      </div>
    </div>

    {/* Info */}
    <div className="p-3 md:p-4">
      <div className="flex items-center gap-1.5 md:gap-2 mb-1.5 md:mb-2">
        <Badge variant="secondary" className="text-[10px] md:text-xs">
          {isAr ? book.categoryAr : book.category}
        </Badge>
        <span className="text-[10px] md:text-xs text-muted-foreground">{book.pages} {isAr ? "صفحة" : "pages"}</span>
      </div>
      <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 mb-2 md:mb-3" dir={isAr ? "rtl" : "ltr"}>
        {isAr ? book.descriptionAr : book.description}
      </p>
      <div className="flex items-center gap-1 md:gap-1.5">
        <Button size="sm" className="flex-1 h-7 md:h-8 text-xs md:text-sm" onClick={() => onView(book)}>
          <Eye className="w-3 h-3 md:w-3.5 md:h-3.5 mr-1" />
          {isAr ? "قراءة" : "Read"}
        </Button>
        <Button
          size="icon"
          variant={isSaved ? "default" : "outline"}
          className="h-7 w-7 md:h-8 md:w-8"
          onClick={() => onToggleSave(book.id)}
        >
          {isSaved ? <BookmarkCheck className="w-3 h-3 md:w-3.5 md:h-3.5" /> : <Bookmark className="w-3 h-3 md:w-3.5 md:h-3.5" />}
        </Button>
        <Button
          size="icon"
          variant="outline"
          className="h-7 w-7 md:h-8 md:w-8"
          onClick={() => onShare(book)}
        >
          <Share2 className="w-3 h-3 md:w-3.5 md:h-3.5" />
        </Button>
      </div>
    </div>
  </div>
);

export default BooksPage;
