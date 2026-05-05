import { useState, useEffect } from "react";
import { RefreshCw, Newspaper, ExternalLink, Calendar } from "lucide-react";

interface HealthNews {
  id: string;
  title: string;
  description: string;
  source: string;
  date: string;
  category: "research" | "fitness" | "nutrition" | "wellness";
  link?: string;
}

export default function HealthNews() {
  const [news, setNews] = useState<HealthNews[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    loadHealthNews();
    // Refresh news every 2 hours
    const interval = setInterval(loadHealthNews, 2 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const loadHealthNews = async () => {
    setLoading(true);
    try {
      // Simulating API call - replace with actual API when available
      // In production, this would fetch from a news API or health news source
      const mockNews: HealthNews[] = [
        {
          id: "1",
          title: "New Study Shows Yoga Reduces Anxiety by 40%",
          description: "Recent research from Indian Institute of Yoga demonstrates that regular yoga practice can significantly reduce anxiety levels in adults. The study involved 500 participants over 12 weeks.",
          source: "Indian Journal of Health Sciences",
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          category: "research",
          link: "https://example.com/yoga-anxiety-study",
        },
        {
          id: "2",
          title: "Millets: India's Ancient Superfood Making a Comeback",
          description: "Health experts are promoting traditional Indian millets as the solution to modern nutritional deficiencies. Rich in fiber and nutrients, millets are gaining popularity among fitness enthusiasts.",
          source: "Health & Wellness Today",
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          category: "nutrition",
          link: "https://example.com/millets-superfood",
        },
        {
          id: "3",
          title: "Intermittent Fasting: Science Separates Fact from Fiction",
          description: "A comprehensive meta-analysis of 50 studies reveals that intermittent fasting can be effective for weight loss, but works best when combined with regular exercise and proper nutrition.",
          source: "International Journal of Obesity",
          date: new Date().toLocaleDateString(),
          category: "research",
          link: "https://example.com/fasting-study",
        },
        {
          id: "4",
          title: "Meditation Apps Show Promise in Mental Health Treatment",
          description: "Clinical trials demonstrate that guided meditation and mindfulness apps can complement traditional therapy for managing stress and depression. Accessibility and affordability make them ideal for India.",
          source: "Mental Health Quarterly",
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          category: "wellness",
          link: "https://example.com/meditation-mental-health",
        },
        {
          id: "5",
          title: "Strength Training Benefits Beyond Muscle Building",
          description: "New research shows that resistance training can improve bone density, cardiovascular health, and metabolic rate. Experts recommend 2-3 sessions per week for optimal health.",
          source: "Sports Medicine Review",
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          category: "fitness",
          link: "https://example.com/strength-training",
        },
        {
          id: "6",
          title: "Turmeric and Ginger: Ancient Remedies Validated by Science",
          description: "Multiple clinical studies confirm the anti-inflammatory and antioxidant properties of turmeric and ginger. These traditional Indian spices are now recommended by modern medical practitioners.",
          source: "Phytomedicine Journal",
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          category: "nutrition",
          link: "https://example.com/turmeric-ginger",
        },
        {
          id: "7",
          title: "Ayurvedic Approach to Seasonal Health Management",
          description: "Health authorities recommend following Ayurvedic principles to stay healthy throughout different seasons. Seasonal diet and lifestyle adjustments can boost immunity naturally.",
          source: "Traditional Medicine Institute",
          date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          category: "wellness",
          link: "https://example.com/ayurveda-seasons",
        },
        {
          id: "8",
          title: "Plant-Based Proteins: Complete Guide for Indian Athletes",
          description: "Athletes don't need meat to build muscle. Lentils, chickpeas, and tofu provide complete amino acid profiles. New guides help Indian vegetarian athletes optimize their diet.",
          source: "Sports Nutrition Magazine",
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString(),
          category: "nutrition",
          link: "https://example.com/plant-based-proteins",
        },
      ];

      setNews(mockNews);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Error loading health news:", error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: "research", label: "Research", color: "bg-blue-100 text-blue-700" },
    { id: "fitness", label: "Fitness", color: "bg-green-100 text-green-700" },
    { id: "nutrition", label: "Nutrition", color: "bg-orange-100 text-orange-700" },
    { id: "wellness", label: "Wellness", color: "bg-purple-100 text-purple-700" },
  ];

  const filteredNews = selectedCategory
    ? news.filter((n) => n.category === selectedCategory)
    : news;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border p-6 md:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Newspaper className="w-8 h-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-black text-foreground">Health News & Studies</h1>
          </div>
          <p className="text-muted-foreground">Latest health research, fitness trends, and wellness updates curated for you</p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              onClick={loadHealthNews}
              className="px-4 py-2 rounded-lg bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition flex items-center gap-2 text-sm font-medium"
            >
              <RefreshCw size={16} />
              Refresh News
            </button>
            {lastUpdated && (
              <p className="text-xs text-muted-foreground">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="border-b border-border p-6 md:p-8 bg-sidebar/50">
        <div className="max-w-6xl mx-auto">
          <p className="text-sm font-semibold text-muted-foreground mb-3">Filter by Category</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                selectedCategory === null
                  ? "bg-primary text-primary-foreground"
                  : "bg-sidebar border border-border text-foreground hover:bg-sidebar-accent"
              }`}
            >
              All News
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  selectedCategory === cat.id
                    ? "bg-primary text-primary-foreground"
                    : `${cat.color} hover:opacity-80`
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 md:p-8">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center min-h-64">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-muted-foreground">Loading news...</p>
              </div>
            </div>
          ) : filteredNews.length === 0 ? (
            <div className="text-center min-h-64 flex items-center justify-center">
              <p className="text-muted-foreground">No news found for this category</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNews.map((article) => {
                const category = categories.find((c) => c.id === article.category);
                return (
                  <div
                    key={article.id}
                    className="rounded-lg border border-border bg-card hover:border-primary/50 transition p-4 md:p-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-foreground text-lg leading-tight mb-2">
                          {article.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-3">
                          <span className="flex items-center gap-1">
                            <Calendar size={14} />
                            {article.date}
                          </span>
                          {category && (
                            <span className={`px-2 py-1 rounded-full font-semibold ${category.color}`}>
                              {category.label}
                            </span>
                          )}
                          <span className="text-muted-foreground/70">{article.source}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                      {article.description}
                    </p>

                    {article.link && (
                      <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium"
                      >
                        Read Full Article
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
