import { useState } from "react";
import { useGetExercises, useGetExerciseCategories, useLogWorkout, getGetExercisesQueryKey, getGetExerciseCategoriesQueryKey, getGetWorkoutLogsQueryKey, getGetDashboardQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Search, Play, X, Dumbbell, Clock, Target, CheckCircle } from "lucide-react";

const difficultyColor: Record<string, string> = {
  beginner: "#39FF14",
  intermediate: "#f59e0b",
  advanced: "#ef4444",
};

export default function Exercises() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedExercise, setSelectedExercise] = useState<{
    id: number; name: string; category: string; difficulty: string; equipment?: string;
    description?: string; videoUrl?: string; thumbnailUrl?: string; duration?: number;
    sets?: number; reps?: string; musclesWorked?: string[];
  } | null>(null);
  const [logDuration, setLogDuration] = useState("30");
  const [logCalories, setLogCalories] = useState("");
  const [logged, setLogged] = useState<number | null>(null);

  const { data: categories } = useGetExerciseCategories({ query: { queryKey: getGetExerciseCategoriesQueryKey() } });
  const { data: exercises, isLoading } = useGetExercises(
    { category: category === "All" ? undefined : category, search: search || undefined },
    { query: { queryKey: getGetExercisesQueryKey({ category: category === "All" ? undefined : category, search: search || undefined }) } }
  );
  const logWorkout = useLogWorkout();

  const allCategories = ["All", ...(categories ?? [])];

  const handleLogWorkout = async () => {
    if (!selectedExercise) return;
    await logWorkout.mutateAsync({
      data: {
        exerciseName: selectedExercise.name,
        category: selectedExercise.category,
        durationMinutes: Number(logDuration),
        caloriesBurned: logCalories ? Number(logCalories) : undefined,
      },
    });
    await queryClient.invalidateQueries({ queryKey: getGetWorkoutLogsQueryKey() });
    await queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
    setLogged(selectedExercise.id);
    setTimeout(() => setLogged(null), 2500);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
          <Dumbbell size={20} className="text-primary" />
          Exercise Library
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Your curated vault of performance movements</p>
      </div>

      {/* Search + Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            data-testid="input-exercise-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises..."
            className="w-full bg-input border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {allCategories.map((cat) => (
            <button
              key={cat}
              data-testid={`button-category-${cat.toLowerCase()}`}
              onClick={() => setCategory(cat)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                category === cat
                  ? "bg-primary text-primary-foreground neon-glow"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 border border-border"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-60 bg-card rounded-xl border border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {(exercises ?? []).map((ex) => (
            <button
              key={ex.id}
              data-testid={`card-exercise-${ex.id}`}
              onClick={() => setSelectedExercise(ex as never)}
              className="bg-card border border-card-border rounded-xl overflow-hidden text-left hover:border-primary/40 transition-all group"
            >
              {/* Thumbnail */}
              <div className="relative w-full aspect-video bg-muted overflow-hidden">
                {ex.thumbnailUrl ? (
                  <img src={ex.thumbnailUrl} alt={ex.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Dumbbell size={32} className="text-muted-foreground" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="w-10 h-10 bg-primary/90 rounded-full flex items-center justify-center">
                    <Play size={16} className="text-primary-foreground ml-0.5" fill="currentColor" />
                  </div>
                </div>
                <span
                  className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-bold capitalize"
                  style={{
                    backgroundColor: `${difficultyColor[ex.difficulty]}20`,
                    color: difficultyColor[ex.difficulty],
                    border: `1px solid ${difficultyColor[ex.difficulty]}40`,
                  }}
                >
                  {ex.difficulty}
                </span>
              </div>

              <div className="p-3 space-y-2">
                <h3 className="font-bold text-sm text-foreground leading-tight">{ex.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-primary font-semibold">{ex.category}</span>
                  {ex.equipment && (
                    <span className="text-xs text-muted-foreground">{ex.equipment}</span>
                  )}
                </div>
                {ex.sets && ex.reps && (
                  <p className="text-xs text-muted-foreground font-mono">{ex.sets} sets × {ex.reps}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Exercise Detail Modal */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setSelectedExercise(null)}>
          <div
            className="bg-card border border-card-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Video */}
            {selectedExercise.videoUrl && (
              <div className="w-full aspect-video bg-black rounded-t-2xl overflow-hidden">
                <iframe
                  src={selectedExercise.videoUrl}
                  title={selectedExercise.name}
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            )}

            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-black text-foreground">{selectedExercise.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-primary font-semibold">{selectedExercise.category}</span>
                    <span className="text-muted-foreground">·</span>
                    <span
                      className="text-xs font-bold capitalize"
                      style={{ color: difficultyColor[selectedExercise.difficulty] }}
                    >
                      {selectedExercise.difficulty}
                    </span>
                  </div>
                </div>
                <button onClick={() => setSelectedExercise(null)} className="text-muted-foreground hover:text-foreground transition">
                  <X size={20} />
                </button>
              </div>

              {selectedExercise.description && (
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedExercise.description}</p>
              )}

              <div className="grid grid-cols-3 gap-3">
                {selectedExercise.duration && (
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <Clock size={14} className="text-primary mx-auto mb-1" />
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="text-sm font-bold font-mono">{selectedExercise.duration}min</p>
                  </div>
                )}
                {selectedExercise.sets && (
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <Target size={14} className="text-primary mx-auto mb-1" />
                    <p className="text-xs text-muted-foreground">Sets</p>
                    <p className="text-sm font-bold font-mono">{selectedExercise.sets}</p>
                  </div>
                )}
                {selectedExercise.reps && (
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <Dumbbell size={14} className="text-primary mx-auto mb-1" />
                    <p className="text-xs text-muted-foreground">Reps</p>
                    <p className="text-sm font-bold font-mono">{selectedExercise.reps}</p>
                  </div>
                )}
              </div>

              {selectedExercise.musclesWorked && selectedExercise.musclesWorked.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Muscles Worked</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedExercise.musclesWorked.map((m) => (
                      <span key={m} className="px-2.5 py-1 bg-primary/10 border border-primary/20 text-primary text-xs rounded-full font-medium">{m}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Log Workout */}
              <div className="border-t border-border pt-5 space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Log This Workout</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Duration (min)</label>
                    <input
                      data-testid="input-duration"
                      type="number"
                      value={logDuration}
                      onChange={(e) => setLogDuration(e.target.value)}
                      className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Calories Burned (optional)</label>
                    <input
                      data-testid="input-calories-burned"
                      type="number"
                      value={logCalories}
                      onChange={(e) => setLogCalories(e.target.value)}
                      placeholder="e.g. 250"
                      className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition"
                    />
                  </div>
                </div>
                <button
                  data-testid="button-log-workout"
                  onClick={handleLogWorkout}
                  disabled={logWorkout.isPending || logged === selectedExercise.id}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition"
                  style={{
                    backgroundColor: logged === selectedExercise.id ? "rgba(57,255,20,0.15)" : "hsl(112 100% 54%)",
                    color: logged === selectedExercise.id ? "#39FF14" : "hsl(0 0% 4%)",
                  }}
                >
                  {logged === selectedExercise.id ? (
                    <><CheckCircle size={16} /> Workout Logged!</>
                  ) : logWorkout.isPending ? (
                    <><div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> Logging...</>
                  ) : (
                    <><CheckCircle size={16} /> Log Workout</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
