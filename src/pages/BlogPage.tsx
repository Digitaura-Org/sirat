import { useMemo } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { useContent } from "@/hooks/useContent";

interface BlogPost {
  id: string;
  title: string;
  titleAr?: string;
  excerpt: string;
  excerptAr?: string;
  category: string;
  categoryAr?: string;
  date: string;
  readTime: string;
}

const BlogPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const i18nPosts = useMemo(() => {
    const posts = t("blogPage.posts", { returnObjects: true });
    return Array.isArray(posts) ? (posts as BlogPost[]) : [];
  }, [t, i18n.language]);

  const { data: apiPosts = [] } = useContent<BlogPost>("blogPosts", i18nPosts);

  const posts = useMemo(() => {
    const byId = Object.fromEntries(i18nPosts.map((p) => [p.id, p]));
    const source = apiPosts.length ? apiPosts : i18nPosts;
    return source.map((post) => {
      const localized = byId[post.id];
      const base = localized
        ? {
            ...post,
            title: localized.title,
            excerpt: localized.excerpt,
            category: localized.category,
            date: localized.date || post.date,
            readTime: localized.readTime || post.readTime,
          }
        : post;
      return {
        ...base,
        title: isArabic ? base.titleAr || base.title : base.title,
        excerpt: isArabic ? base.excerptAr || base.excerpt : base.excerpt,
        category: isArabic ? base.categoryAr || base.category : base.category,
      };
    });
  }, [apiPosts, i18nPosts, isArabic]);

  return (
    <Layout>
      <section className="py-10 md:py-16 islamic-pattern">
        <div className="container mx-auto px-3 md:px-4">
          <IslamicHeader
            title={t("blogPage.title")}
            subtitle={t("blogPage.subtitle")}
            arabicText={isArabic ? t("blogPage.headerVerse") : undefined}
            className="mb-10 md:mb-16"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {posts.map((post, i) => (
              <motion.div
                key={post.id || post.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <article className="islamic-card p-4 md:p-6 hover-lift h-full flex flex-col group cursor-pointer">
                  <span className="inline-block self-start px-2.5 md:px-3 py-0.5 md:py-1 rounded-full bg-primary/10 text-primary text-[11px] md:text-xs font-semibold mb-3 md:mb-4">
                    {post.category}
                  </span>
                  <h3 className="font-display text-base md:text-xl font-bold text-foreground mb-1.5 md:mb-2 group-hover:text-primary transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mb-3 md:mb-4 flex-1">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-[10px] md:text-xs text-muted-foreground">
                    <div className="flex items-center gap-2 md:gap-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 md:w-3.5 md:h-3.5" />
                        {post.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" />
                        {post.readTime}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity rtl:rotate-180" />
                  </div>
                </article>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default BlogPage;
