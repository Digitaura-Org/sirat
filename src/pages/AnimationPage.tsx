import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Clock, Eye, Filter, Volume2, SkipBack, SkipForward, Pause } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { Badge } from "@/components/ui/badge";
import { useContent } from "@/hooks/useContent";

interface VideoItem {
  id: string;
  title: string;
  titleAr?: string;
  category: string;
  categoryAr?: string;
  duration: string;
  views: string;
  thumbnail: string;
  featured?: boolean;
}

const fallbackVideos: VideoItem[] = [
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

const categoryKeys: Record<string, string> = {
  "All": "animation.all",
  "Prophet Stories": "animation.prophetStories",
  "Companions": "animation.companions",
  "Quran Stories": "animation.quranStories",
  "Islamic History": "animation.islamicHistory",
  "Kids Nasheed": "animation.kidsNasheed",
  "Daily Lessons": "animation.dailyLessons",
};

const categories = ["All", "Prophet Stories", "Companions", "Quran Stories", "Islamic History", "Kids Nasheed", "Daily Lessons"];

const AnimationPage = () => {
  const [active, setActive] = useState("All");
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const { data: videos = fallbackVideos } = useContent<VideoItem>("videos", fallbackVideos);
  const filtered = active === "All" ? videos : videos.filter(v => v.category === active);
  const videoTitle = (v: VideoItem) => (isArabic ? v.titleAr || v.title : v.title);

  return (
    <Layout>
      <section className="py-16 bg-secondary islamic-stars-pattern">
        <div className="container mx-auto px-4">
          <IslamicHeader
            title={t("animation.title")}
            subtitle={t("animation.subtitle")}
            arabicText="نَحْنُ نَقُصُّ عَلَيْكَ أَحْسَنَ الْقَصَصِ"
          />
        </div>
      </section>

      <section className="py-12 islamic-geo-pattern">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 mb-8 flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground" />
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActive(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  active === cat
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {t(categoryKeys[cat])}
              </button>
            ))}
          </div>

          <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((video) => (
                <motion.div
                  key={video.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="group cursor-pointer"
                  onClick={() => { setSelectedVideo(video); setIsPlaying(false); setProgress(0); }}
                >
                  <div className="islamic-card overflow-hidden hover-lift transition-shadow hover:shadow-lg">
                    <div className="relative aspect-video overflow-hidden">
                      <img src={video.thumbnail} alt={videoTitle(video)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/30 transition-colors flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all">
                          <Play className="w-5 h-5 text-primary-foreground ml-0.5" />
                        </div>
                      </div>
                      <div className="absolute bottom-2 right-2 bg-foreground/80 text-background text-xs px-2 py-0.5 rounded">{video.duration}</div>
                    </div>
                    <div className="p-4">
                      <Badge variant="secondary" className="mb-2 text-xs">
                        {isArabic && video.categoryAr
                          ? video.categoryAr
                          : t(categoryKeys[video.category] || video.category)}
                      </Badge>
                      <h3 className="font-display font-semibold text-foreground leading-snug line-clamp-2 mb-2">{videoTitle(video)}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{video.views}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{video.duration}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-20">{t("animation.noVideos")}</p>
          )}
        </div>
      </section>

      <Dialog open={!!selectedVideo} onOpenChange={(open) => { if (!open) { setSelectedVideo(null); setIsPlaying(false); } }}>
        <DialogContent className="sm:max-w-3xl p-0 overflow-hidden bg-card border-border gap-0">
          <DialogTitle className="sr-only">{selectedVideo?.title}</DialogTitle>
          {selectedVideo && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <div className="relative aspect-video bg-foreground/5 overflow-hidden">
                <img src={selectedVideo.thumbnail} alt={videoTitle(selectedVideo)} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-foreground/40 flex items-center justify-center">
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => setIsPlaying(!isPlaying)} className="w-20 h-20 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center shadow-lg">
                    {isPlaying ? <Pause className="w-8 h-8 text-primary-foreground" /> : <Play className="w-8 h-8 text-primary-foreground ml-1" />}
                  </motion.button>
                </div>
                <div className="absolute bottom-0 left-0 right-0">
                  <Progress value={progress} className="h-1 rounded-none bg-foreground/20 [&>div]:bg-primary" />
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">{videoTitle(selectedVideo)}</h2>
                  <div className="flex items-center gap-3 mt-1.5 text-sm text-muted-foreground">
                    <Badge variant="secondary">
                      {isArabic && selectedVideo.categoryAr
                        ? selectedVideo.categoryAr
                        : t(categoryKeys[selectedVideo.category] || selectedVideo.category)}
                    </Badge>
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{selectedVideo.views} {t("animation.views")}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{selectedVideo.duration}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button className="text-muted-foreground hover:text-foreground transition-colors"><SkipBack className="w-5 h-5" /></button>
                  <button onClick={() => setIsPlaying(!isPlaying)} className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors">
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <button className="text-muted-foreground hover:text-foreground transition-colors"><SkipForward className="w-5 h-5" /></button>
                  <div className="flex items-center gap-2 ms-auto">
                    <Volume2 className="w-4 h-4 text-muted-foreground" />
                    <Slider defaultValue={[75]} max={100} step={1} className="w-24" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default AnimationPage;
