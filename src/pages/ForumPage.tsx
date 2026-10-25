import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, ThumbsUp, Clock, Tag, Search, Plus, ChevronDown, ChevronUp, Send, User, Filter } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useContent } from "@/hooks/useContent";

interface ForumAnswer {
  id: string;
  body: string;
  bodyAr?: string;
  author: string;
  authorAr?: string;
  date: string;
  upvotes: number;
  upvotedBy?: string[];
}

interface ForumPost {
  id: string;
  title: string;
  titleAr?: string;
  body: string;
  bodyAr?: string;
  category: string;
  tags: string[];
  author: string;
  authorAr?: string;
  date: string;
  upvotes: number;
  upvotedBy?: string[];
  answers: ForumAnswer[];
}

interface ApiForumPost {
  id: string;
  title: string;
  titleAr?: string;
  body: string;
  bodyAr?: string;
  category: string;
  tags?: string[];
  author?: string;
  authorAr?: string;
  date?: string;
  upvotes?: number;
  answers?: ForumAnswer[];
}

const CATEGORY_IDS = ["fiqh", "aqeedah", "tafsir", "hadith", "seerah", "general"] as const;
const CURRENT_USER = "Guest_User";
const CUSTOM_KEY = "forum-custom-posts";
const VOTES_KEY = "forum-votes";
const EXTRA_ANSWERS_KEY = "forum-extra-answers";

interface VoteState {
  posts: Record<string, { upvotes: number; upvotedBy: string[] }>;
  answers: Record<string, { upvotes: number; upvotedBy: string[] }>;
}

const ForumPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const i18nFallback = useMemo(() => {
    const raw = t("forumPage.samplePosts", { returnObjects: true });
    if (!Array.isArray(raw)) return [] as ForumPost[];
    return (raw as ForumPost[]).map((p) => ({
      ...p,
      upvotedBy: p.upvotedBy || [],
      answers: (p.answers || []).map((a) => ({ ...a, upvotedBy: a.upvotedBy || [] })),
    }));
  }, [t, i18n.language]);

  const { data: apiPosts = [] } = useContent<ApiForumPost>("forumPosts", []);

  const cmsPosts = useMemo(() => {
    const source = apiPosts.length ? apiPosts : i18nFallback;
    return source.map((p) => ({
      id: p.id,
      title: isArabic ? p.titleAr || p.title : p.title,
      titleAr: p.titleAr,
      body: isArabic ? p.bodyAr || p.body : p.body,
      bodyAr: p.bodyAr,
      category: p.category,
      tags: p.tags || [],
      author: isArabic ? p.authorAr || p.author || "" : p.author || "",
      authorAr: p.authorAr,
      date: p.date || "",
      upvotes: p.upvotes || 0,
      upvotedBy: [],
      answers: (p.answers || []).map((a) => ({
        ...a,
        body: isArabic ? a.bodyAr || a.body : a.body,
        author: isArabic ? a.authorAr || a.author : a.author,
        upvotedBy: a.upvotedBy || [],
      })),
    })) as ForumPost[];
  }, [apiPosts, i18nFallback, isArabic]);

  const [customPosts, setCustomPosts] = useState<ForumPost[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [votes, setVotes] = useState<VoteState>(() => {
    try {
      const saved = localStorage.getItem(VOTES_KEY);
      return saved ? JSON.parse(saved) : { posts: {}, answers: {} };
    } catch {
      return { posts: {}, answers: {} };
    }
  });

  const [extraAnswers, setExtraAnswers] = useState<Record<string, ForumAnswer[]>>(() => {
    try {
      const saved = localStorage.getItem(EXTRA_ANSWERS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"recent" | "popular">("recent");
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [newAnswerText, setNewAnswerText] = useState<Record<string, string>>({});
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPost, setNewPost] = useState({ title: "", body: "", category: "general", tags: "" });

  useEffect(() => {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(customPosts));
  }, [customPosts]);

  useEffect(() => {
    localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
  }, [votes]);

  useEffect(() => {
    localStorage.setItem(EXTRA_ANSWERS_KEY, JSON.stringify(extraAnswers));
  }, [extraAnswers]);

  const posts = useMemo(() => {
    const applyVotes = (list: ForumPost[]) =>
      list.map((p) => {
        const postVote = votes.posts[p.id];
        const mergedAnswers = [...p.answers, ...(extraAnswers[p.id] || [])];
        return {
          ...p,
          upvotes: postVote?.upvotes ?? p.upvotes,
          upvotedBy: postVote?.upvotedBy ?? p.upvotedBy ?? [],
          answers: mergedAnswers.map((a) => {
            const answerVote = votes.answers[a.id];
            return {
              ...a,
              upvotes: answerVote?.upvotes ?? a.upvotes,
              upvotedBy: answerVote?.upvotedBy ?? a.upvotedBy ?? [],
            };
          }),
        };
      });

    return applyVotes([...customPosts, ...cmsPosts]);
  }, [customPosts, cmsPosts, votes, extraAnswers]);

  const filteredPosts = useMemo(() => {
    let result = posts.filter((p) => {
      const matchesSearch =
        !search ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.body.toLowerCase().includes(search.toLowerCase()) ||
        p.tags.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
    if (sortBy === "popular") result = [...result].sort((a, b) => b.upvotes - a.upvotes);
    else result = [...result].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return result;
  }, [posts, search, categoryFilter, sortBy]);

  const handleUpvotePost = (postId: string) => {
    setVotes((prev) => {
      const current = prev.posts[postId] || {
        upvotes: posts.find((p) => p.id === postId)?.upvotes || 0,
        upvotedBy: posts.find((p) => p.id === postId)?.upvotedBy || [],
      };
      const already = current.upvotedBy.includes(CURRENT_USER);
      return {
        ...prev,
        posts: {
          ...prev.posts,
          [postId]: {
            upvotes: already ? current.upvotes - 1 : current.upvotes + 1,
            upvotedBy: already
              ? current.upvotedBy.filter((u) => u !== CURRENT_USER)
              : [...current.upvotedBy, CURRENT_USER],
          },
        },
      };
    });
  };

  const handleUpvoteAnswer = (answerId: string, fallbackUpvotes: number, fallbackBy: string[]) => {
    setVotes((prev) => {
      const current = prev.answers[answerId] || { upvotes: fallbackUpvotes, upvotedBy: fallbackBy };
      const already = current.upvotedBy.includes(CURRENT_USER);
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [answerId]: {
            upvotes: already ? current.upvotes - 1 : current.upvotes + 1,
            upvotedBy: already
              ? current.upvotedBy.filter((u) => u !== CURRENT_USER)
              : [...current.upvotedBy, CURRENT_USER],
          },
        },
      };
    });
  };

  const handleAddAnswer = (postId: string) => {
    const text = newAnswerText[postId]?.trim();
    if (!text) return;
    const answer: ForumAnswer = {
      id: `u-${Date.now()}`,
      body: text,
      author: CURRENT_USER,
      date: new Date().toISOString().split("T")[0],
      upvotes: 0,
      upvotedBy: [],
    };

    const isCustom = customPosts.some((p) => p.id === postId);
    if (isCustom) {
      setCustomPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, answers: [...p.answers, answer] } : p))
      );
    } else {
      setExtraAnswers((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), answer],
      }));
    }
    setNewAnswerText((prev) => ({ ...prev, [postId]: "" }));
  };

  const handleCreatePost = () => {
    if (!newPost.title.trim() || !newPost.body.trim()) return;
    const post: ForumPost = {
      id: `u-${Date.now()}`,
      title: newPost.title.trim(),
      body: newPost.body.trim(),
      category: newPost.category,
      tags: newPost.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      author: CURRENT_USER,
      date: new Date().toISOString().split("T")[0],
      upvotes: 0,
      upvotedBy: [],
      answers: [],
    };
    setCustomPosts((prev) => [post, ...prev]);
    setNewPost({ title: "", body: "", category: "general", tags: "" });
    setShowNewPost(false);
  };

  const getCategoryLabel = (id: string) => t(`forumPage.categories.${id}`, { defaultValue: id });

  return (
    <Layout>
      <section className="py-10 md:py-16 islamic-pattern">
        <div className="container mx-auto px-4">
          <IslamicHeader
            title={t("forumPage.title")}
            subtitle={t("forumPage.subtitle")}
            arabicText={isArabic ? t("forumPage.arabicVerse") : undefined}
            className="mb-10"
          />

          <div className="flex flex-col md:flex-row gap-3 mb-8">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={t("forumPage.searchPlaceholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ps-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 me-2" />
                <SelectValue placeholder={t("forumPage.allCategories")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("forumPage.allCategories")}</SelectItem>
                {CATEGORY_IDS.map((id) => (
                  <SelectItem key={id} value={id}>
                    {getCategoryLabel(id)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as "recent" | "popular")}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">{t("forumPage.mostRecent")}</SelectItem>
                <SelectItem value="popular">{t("forumPage.mostPopular")}</SelectItem>
              </SelectContent>
            </Select>
            <Dialog open={showNewPost} onOpenChange={setShowNewPost}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" /> {t("forumPage.askQuestion")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>{t("forumPage.askNewQuestion")}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <Input
                    placeholder={t("forumPage.questionTitle")}
                    value={newPost.title}
                    onChange={(e) => setNewPost((p) => ({ ...p, title: e.target.value }))}
                  />
                  <Textarea
                    placeholder={t("forumPage.questionPlaceholder")}
                    rows={4}
                    value={newPost.body}
                    onChange={(e) => setNewPost((p) => ({ ...p, body: e.target.value }))}
                  />
                  <Select
                    value={newPost.category}
                    onValueChange={(v) => setNewPost((p) => ({ ...p, category: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORY_IDS.map((id) => (
                        <SelectItem key={id} value={id}>
                          {getCategoryLabel(id)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder={t("forumPage.tagsPlaceholder")}
                    value={newPost.tags}
                    onChange={(e) => setNewPost((p) => ({ ...p, tags: e.target.value }))}
                  />
                  <Button onClick={handleCreatePost} className="w-full">
                    {t("forumPage.postQuestion")}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setCategoryFilter("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                categoryFilter === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {t("forumPage.all")}
            </button>
            {CATEGORY_IDS.map((id) => (
              <button
                key={id}
                onClick={() => setCategoryFilter(id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  categoryFilter === id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
              >
                {getCategoryLabel(id)}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredPosts.map((post) => (
                <motion.div
                  key={post.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="islamic-card overflow-hidden"
                >
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="flex flex-col items-center gap-1 pt-1">
                        <button
                          onClick={() => handleUpvotePost(post.id)}
                          className={`p-1.5 rounded-md transition-colors ${
                            post.upvotedBy?.includes(CURRENT_USER)
                              ? "text-primary bg-primary/10"
                              : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-semibold text-foreground">{post.upvotes}</span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                            {getCategoryLabel(post.category)}
                          </Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {post.date}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {post.author}
                          </span>
                        </div>

                        <button
                          onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                          className="text-start w-full group"
                        >
                          <h3 className="font-display text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                            {post.title}
                          </h3>
                        </button>

                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          {post.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="text-xs cursor-pointer"
                              onClick={() => setSearch(tag)}
                            >
                              <Tag className="w-3 h-3 me-1" />
                              {tag}
                            </Badge>
                          ))}
                          <span className="text-xs text-muted-foreground flex items-center gap-1 ms-auto">
                            <MessageSquare className="w-3.5 h-3.5" />
                            {post.answers.length}{" "}
                            {post.answers.length === 1 ? t("forumPage.answer") : t("forumPage.answers")}
                          </span>
                          <button
                            onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                          >
                            {expandedPost === post.id ? (
                              <ChevronUp className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-muted-foreground" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <AnimatePresence>
                      {expandedPost === post.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 pt-4 border-t border-border">
                            <p className="text-sm text-muted-foreground leading-relaxed mb-6">{post.body}</p>

                            {post.answers.length > 0 && (
                              <div className="space-y-3 mb-4">
                                <h4 className="text-sm font-semibold text-foreground">
                                  {post.answers.length}{" "}
                                  {post.answers.length === 1 ? t("forumPage.answer") : t("forumPage.answers")}
                                </h4>
                                {post.answers.map((answer) => (
                                  <div
                                    key={answer.id}
                                    className="bg-muted/50 rounded-lg p-4 border-s-2 border-primary/30"
                                  >
                                    <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                                      <User className="w-3 h-3" />
                                      {answer.author}
                                      <Clock className="w-3 h-3 ms-2" />
                                      {answer.date}
                                      <button
                                        onClick={() =>
                                          handleUpvoteAnswer(
                                            answer.id,
                                            answer.upvotes,
                                            answer.upvotedBy || []
                                          )
                                        }
                                        className={`ms-auto flex items-center gap-1 px-2 py-0.5 rounded transition-colors ${
                                          answer.upvotedBy?.includes(CURRENT_USER)
                                            ? "text-primary bg-primary/10"
                                            : "hover:text-primary"
                                        }`}
                                      >
                                        <ThumbsUp className="w-3 h-3" />
                                        {answer.upvotes}
                                      </button>
                                    </div>
                                    <p className="text-sm text-foreground leading-relaxed">{answer.body}</p>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="flex gap-2">
                              <Textarea
                                placeholder={t("forumPage.writeAnswer")}
                                rows={2}
                                value={newAnswerText[post.id] || ""}
                                onChange={(e) =>
                                  setNewAnswerText((prev) => ({ ...prev, [post.id]: e.target.value }))
                                }
                                className="flex-1"
                              />
                              <Button
                                size="icon"
                                onClick={() => handleAddAnswer(post.id)}
                                className="self-end shrink-0"
                              >
                                <Send className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredPosts.length === 0 && (
              <div className="text-center py-16">
                <MessageSquare className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground">{t("forumPage.noQuestions")}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ForumPage;
