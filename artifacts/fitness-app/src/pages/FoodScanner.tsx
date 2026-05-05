import { useState, useRef } from "react";
import { useAnalyzeFood, useAddFoodLog, useGetFoodLogs, useDeleteFoodLog, getGetFoodLogsQueryKey, getGetDashboardQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Scan, Upload, X, Plus, Trash2, ImageIcon } from "lucide-react";

const mealTypes = ["breakfast", "lunch", "dinner", "snack"] as const;

const mealColors: Record<string, string> = {
  breakfast: "#f59e0b",
  lunch: "#22d3ee",
  dinner: "#a78bfa",
  snack: "#39FF14",
};

export default function FoodScanner() {
  const queryClient = useQueryClient();
  const [description, setDescription] = useState("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<{
    foodName: string; calories: number; protein: number; carbs: number;
    fats: number; fiber?: number; servingSize?: string; confidence?: string; notes?: string;
  } | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<typeof mealTypes[number]>("lunch");
  const fileRef = useRef<HTMLInputElement>(null);

  const analyzeFood = useAnalyzeFood();
  const addFoodLog = useAddFoodLog();
  const deleteFoodLog = useDeleteFoodLog();
  const { data: foodLogs } = useGetFoodLogs({ query: { queryKey: getGetFoodLogsQueryKey() } });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setImagePreview(result);
      const base64 = result.split(",")[1];
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!description.trim()) return;
    const result = await analyzeFood.mutateAsync({
      data: {
        description: description.trim(),
        imageBase64: imageBase64 ?? undefined,
      },
    });
    setAnalysis(result);
  };

  const handleLog = async () => {
    if (!analysis) return;
    await addFoodLog.mutateAsync({
      data: {
        foodName: analysis.foodName,
        calories: analysis.calories,
        protein: analysis.protein,
        carbs: analysis.carbs,
        fats: analysis.fats,
        mealType: selectedMeal,
        servingSize: analysis.servingSize,
      },
    });
    await queryClient.invalidateQueries({ queryKey: getGetFoodLogsQueryKey() });
    await queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
    setAnalysis(null);
    setDescription("");
    setImageBase64(null);
    setImagePreview(null);
  };

  const handleDelete = async (id: number) => {
    await deleteFoodLog.mutateAsync({ id });
    await queryClient.invalidateQueries({ queryKey: getGetFoodLogsQueryKey() });
    await queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
  };

  const totalCalories = (foodLogs ?? []).reduce((sum, l) => sum + l.calories, 0);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
          <Scan size={20} className="text-primary" />
          AI Food Scanner
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Describe or upload any food for instant nutritional analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Card */}
        <div className="bg-card border border-card-border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Analyze Food</h2>

          {/* Image upload */}
          <div
            data-testid="upload-food-image"
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition group"
          >
            {imagePreview ? (
              <div className="relative">
                <img src={imagePreview} alt="Food preview" className="max-h-32 mx-auto rounded-md object-contain" />
                <button
                  onClick={(e) => { e.stopPropagation(); setImageBase64(null); setImagePreview(null); }}
                  className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-2">
                <ImageIcon size={24} className="text-muted-foreground group-hover:text-primary transition" />
                <p className="text-xs text-muted-foreground">Upload food photo (optional)</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />

          {/* Text input */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Food Description</label>
            <textarea
              data-testid="input-food-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition resize-none"
              placeholder="e.g. grilled chicken breast with rice and broccoli, large portion..."
            />
          </div>

          <button
            data-testid="button-analyze-food"
            onClick={handleAnalyze}
            disabled={analyzeFood.isPending || !description.trim()}
            className="w-full py-2.5 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40 transition neon-glow flex items-center justify-center gap-2"
          >
            {analyzeFood.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <Scan size={16} />
                Analyze Food
              </>
            )}
          </button>
        </div>

        {/* Analysis Result */}
        <div className="bg-card border border-card-border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Nutritional Breakdown</h2>

          {!analysis ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
              <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                <Scan size={24} className="text-muted-foreground" />
              </div>
              <p className="text-muted-foreground text-sm">Analysis results appear here</p>
            </div>
          ) : (
            <>
              <div className="bg-muted rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-foreground text-base">{analysis.foodName}</h3>
                    {analysis.servingSize && <p className="text-xs text-muted-foreground">{analysis.servingSize}</p>}
                  </div>
                  {analysis.confidence && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      analysis.confidence === "high" ? "bg-primary/20 text-primary" :
                      analysis.confidence === "medium" ? "bg-yellow-500/20 text-yellow-400" :
                      "bg-red-500/20 text-red-400"
                    }`}>
                      {analysis.confidence} confidence
                    </span>
                  )}
                </div>

                <div className="text-center mb-4">
                  <span className="text-4xl font-black text-primary font-mono neon-text">{Math.round(analysis.calories)}</span>
                  <span className="text-muted-foreground text-sm ml-1">kcal</span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Protein", value: analysis.protein, color: "#39FF14" },
                    { label: "Carbs", value: analysis.carbs, color: "#22d3ee" },
                    { label: "Fats", value: analysis.fats, color: "#a78bfa" },
                  ].map((m) => (
                    <div key={m.label} className="bg-card rounded-lg p-2.5 text-center">
                      <p className="text-xs text-muted-foreground mb-1">{m.label}</p>
                      <p className="text-lg font-black font-mono" style={{ color: m.color }}>{Math.round(m.value)}g</p>
                    </div>
                  ))}
                </div>

                {analysis.fiber && analysis.fiber > 0 && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">Fiber: {Math.round(analysis.fiber)}g</p>
                )}
                {analysis.notes && (
                  <p className="text-xs text-muted-foreground mt-2 italic">{analysis.notes}</p>
                )}
              </div>

              {/* Log it */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Log as</label>
                  <div className="grid grid-cols-4 gap-2">
                    {mealTypes.map((m) => (
                      <button
                        key={m}
                        data-testid={`button-meal-${m}`}
                        onClick={() => setSelectedMeal(m)}
                        className={`py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                          selectedMeal === m
                            ? "text-background font-bold"
                            : "bg-muted text-muted-foreground hover:text-foreground"
                        }`}
                        style={selectedMeal === m ? { backgroundColor: mealColors[m] } : {}}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  data-testid="button-log-food"
                  onClick={handleLog}
                  disabled={addFoodLog.isPending}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold bg-primary/15 border border-primary/40 text-primary hover:bg-primary/20 disabled:opacity-40 transition flex items-center justify-center gap-2"
                >
                  <Plus size={16} />
                  {addFoodLog.isPending ? "Logging..." : "Add to Food Log"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Today's Food Log */}
      <div className="bg-card border border-card-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Today's Log</h2>
          <span className="text-xs font-mono font-bold text-primary">{Math.round(totalCalories)} kcal total</span>
        </div>

        {(foodLogs ?? []).length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-6">No food logged today</p>
        ) : (
          <div className="space-y-2">
            {(foodLogs ?? []).map((log) => (
              <div key={log.id} data-testid={`row-foodlog-${log.id}`} className="flex items-center justify-between py-2.5 px-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: mealColors[log.mealType] }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{log.foodName}</p>
                    <p className="text-xs text-muted-foreground capitalize">{log.mealType} {log.servingSize ? `· ${log.servingSize}` : ""}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-muted-foreground font-mono">P:{Math.round(log.protein)}g C:{Math.round(log.carbs)}g F:{Math.round(log.fats)}g</p>
                  </div>
                  <span className="text-sm font-black font-mono text-primary">{Math.round(log.calories)}</span>
                  <button
                    data-testid={`button-delete-foodlog-${log.id}`}
                    onClick={() => handleDelete(log.id)}
                    className="text-muted-foreground hover:text-destructive transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
