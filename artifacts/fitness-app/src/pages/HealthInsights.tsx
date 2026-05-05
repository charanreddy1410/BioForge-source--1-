import { useState, useEffect } from "react";
import { RefreshCw, Lightbulb, TrendingUp } from "lucide-react";

interface HealthFact {
  id: string;
  title: string;
  description: string;
  category: "nutrition" | "fitness" | "yoga" | "meditation" | "wellness";
  source?: string;
}

export default function HealthInsights() {
  const [facts, setFacts] = useState<HealthFact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    loadHealthFacts();
    // Refresh facts every 30 minutes
    const interval = setInterval(loadHealthFacts, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const loadHealthFacts = async () => {
    setLoading(true);
    try {
      // Simulating API call - replace with actual API when available
      const mockFacts: HealthFact[] = [
        {
          id: "1",
          title: "Benefits of Turmeric",
          description: "Turmeric contains curcumin, a powerful anti-inflammatory compound that can help reduce joint pain and improve overall health. Consume 1/2 teaspoon daily with black pepper for better absorption.",
          category: "nutrition",
          source: "Ayurvedic Medicine",
        },
        {
          id: "2",
          title: "The Power of Pranayama",
          description: "Pranayama (breathing exercises) can increase oxygen intake, reduce stress, and improve mental clarity. Try Bhastrika pranayama for 5 minutes daily to boost energy.",
          category: "yoga",
          source: "Traditional Yoga",
        },
        {
          id: "3",
          title: "Indian Superfoods",
          description: "Moringa leaves, fenugreek seeds, and millet are nutrient-dense superfoods native to India. Incorporate them into your diet for better immunity and muscle recovery.",
          category: "nutrition",
          source: "Indian Nutrition Science",
        },
        {
          id: "4",
          title: "Yoga for Weight Loss",
          description: "Surya Namaskar (sun salutation) performed 12 times daily can burn 180-250 calories and improve muscle tone. Best practiced in the morning for maximum benefits.",
          category: "yoga",
          source: "Yoga Science",
        },
        {
          id: "5",
          title: "Meditation Benefits",
          description: "Even 10 minutes of daily meditation can reduce cortisol levels, improve focus, and enhance emotional well-being. Try Vipassana meditation for best results.",
          category: "meditation",
          source: "Neuroscience Research",
        },
        {
          id: "6",
          title: "Protein from Plant Sources",
          description: "Lentils, chickpeas, and peas provide complete proteins. One cup of cooked lentils contains 18g of protein, making them perfect for vegetarian bodybuilding.",
          category: "nutrition",
          source: "Nutritional Science",
        },
        {
          id: "7",
          title: "Yoga for Better Sleep",
          description: "Yoga Nidra (yogic sleep) practiced for 20 minutes before bed can improve sleep quality significantly. It reduces anxiety and promotes deep relaxation.",
          category: "yoga",
          source: "Sleep Research",
        },
        {
          id: "8",
          title: "Hydration & Digestion",
          description: "Drink 3-4 liters of water daily to maintain proper digestion and metabolism. Morning water with lemon and honey improves liver function.",
          category: "wellness",
          source: "Ayurveda",
        },
      ];

      setFacts(mockFacts);
    } catch (error) {
      console.error("Error loading health facts:", error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: "nutrition", label: "Nutrition", color: "bg-orange-100 text-orange-700" },
    { id: "fitness", label: "Fitness", color: "bg-blue-100 text-blue-700" },
    { id: "yoga", label: "Yoga", color: "bg-purple-100 text-purple-700" },
    { id: "meditation", label: "Meditation", color: "bg-green-100 text-green-700" },
    { id: "wellness", label: "Wellness", color: "bg-pink-100 text-pink-700" },
  ];

  const filteredFacts = selectedCategory
    ? facts.filter((f) => f.category === selectedCategory)
    : facts;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border p-6 md:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Lightbulb className="w-8 h-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-black text-foreground">Health Insights</h1>
          </div>
          <p className="text-muted-foreground">Daily health facts, tips, and wellness guidance tailored for you</p>
          <button
            onClick={loadHealthFacts}
            className="mt-4 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition flex items-center gap-2 text-sm font-medium"
          >
            <RefreshCw size={16} />
            Refresh Facts
          </button>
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
              All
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
                <p className="text-muted-foreground">Loading insights...</p>
              </div>
            </div>
          ) : filteredFacts.length === 0 ? (
            <div className="text-center min-h-64 flex items-center justify-center">
              <p className="text-muted-foreground">No facts found for this category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFacts.map((fact) => {
                const category = categories.find((c) => c.id === fact.category);
                return (
                  <div key={fact.id} className="rounded-lg border border-border bg-card hover:border-primary/50 transition p-4 md:p-6 group">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-foreground text-lg flex-1">{fact.title}</h3>
                      {category && (
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2 ${category.color}`}>
                          {category.label}
                        </span>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-3">{fact.description}</p>
                    {fact.source && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground/70">
                        <TrendingUp size={12} />
                        <span>Source: {fact.source}</span>
                      </div>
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
