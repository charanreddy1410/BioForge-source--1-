import { useGetDashboard, getGetDashboardQueryKey, useGetProfile } from "@workspace/api-client-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { Flame, Zap, Trophy, Apple, Dumbbell } from "lucide-react";

function CalorieRing({ consumed, target }: { consumed: number; target: number }) {
  const pct = Math.min(consumed / target, 1);
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dashoffset = circ * (1 - pct);
  const color = pct > 0.95 ? "#ef4444" : pct > 0.75 ? "#f59e0b" : "#39FF14";

  return (
    <div className="relative w-36 h-36 flex items-center justify-center">
      <svg width="144" height="144" className="rotate-[-90deg]">
        <circle cx="72" cy="72" r={r} fill="none" stroke="hsl(0 0% 14%)" strokeWidth="10" />
        <circle
          cx="72" cy="72" r={r} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={circ}
          strokeDashoffset={dashoffset}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black text-foreground font-mono">{Math.round(consumed)}</span>
        <span className="text-xs text-muted-foreground font-mono">/ {target}</span>
        <span className="text-xs text-muted-foreground mt-0.5">kcal</span>
      </div>
    </div>
  );
}

function MacroBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? Math.min((value / total) * 100, 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground font-medium">{label}</span>
        <span className="text-foreground font-mono font-semibold">{Math.round(value)}g</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color, boxShadow: `0 0 6px ${color}50` }}
        />
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 text-xs shadow-lg">
        <p className="text-muted-foreground mb-1 font-mono">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="font-semibold" style={{ color: p.name === "calories" ? "#39FF14" : "#22d3ee" }}>
            {p.name === "calories" ? `${Math.round(p.value)} kcal` : `${p.value} workouts`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboard({ query: { queryKey: getGetDashboardQueryKey() } });
  const { data: profile } = useGetProfile();

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-40 bg-card rounded-xl border border-border" />)}
        </div>
        <div className="h-64 bg-card rounded-xl border border-border" />
      </div>
    );
  }

  const today = stats?.today;
  const streak = stats?.streak;
  const weekly = stats?.weeklyActivity ?? [];

  const chartData = weekly.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en", { weekday: "short" }),
    calories: d.calories,
    workouts: d.workouts,
  }));

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black tracking-tight">
          Welcome back{profile?.name ? `, ${profile.name}` : ""}
        </h1>
        <p className="text-muted-foreground text-sm mt-1 font-mono">
          {new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Calorie Ring */}
        <div className="bg-card border border-card-border rounded-xl p-5 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 self-start w-full">
            <Flame size={14} className="text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Daily Calories</span>
          </div>
          <CalorieRing consumed={today?.caloriesConsumed ?? 0} target={today?.calorieTarget ?? 2000} />
          <div className="grid grid-cols-2 gap-4 w-full text-center">
            <div>
              <p className="text-xs text-muted-foreground">Consumed</p>
              <p className="text-base font-black text-primary font-mono">{Math.round(today?.caloriesConsumed ?? 0)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Remaining</p>
              <p className="text-base font-black text-foreground font-mono">{Math.round(today?.caloriesRemaining ?? 0)}</p>
            </div>
          </div>
        </div>

        {/* Macros */}
        <div className="bg-card border border-card-border rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Apple size={14} className="text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Macros Today</span>
          </div>
          <div className="space-y-4 pt-2">
            <MacroBar label="Protein" value={today?.protein ?? 0} total={(today?.protein ?? 0) + (today?.carbs ?? 0) + (today?.fats ?? 0) || 100} color="#39FF14" />
            <MacroBar label="Carbs" value={today?.carbs ?? 0} total={(today?.protein ?? 0) + (today?.carbs ?? 0) + (today?.fats ?? 0) || 100} color="#22d3ee" />
            <MacroBar label="Fats" value={today?.fats ?? 0} total={(today?.protein ?? 0) + (today?.carbs ?? 0) + (today?.fats ?? 0) || 100} color="#a78bfa" />
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { label: "P", value: today?.protein ?? 0, color: "#39FF14" },
              { label: "C", value: today?.carbs ?? 0, color: "#22d3ee" },
              { label: "F", value: today?.fats ?? 0, color: "#a78bfa" },
            ].map((m) => (
              <div key={m.label} className="text-center bg-muted rounded-lg py-2">
                <p className="text-xs text-muted-foreground">{m.label}</p>
                <p className="text-sm font-black font-mono" style={{ color: m.color }}>{Math.round(m.value)}g</p>
              </div>
            ))}
          </div>
        </div>

        {/* Streak */}
        <div className="bg-card border border-card-border rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy size={14} className="text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Workout Streak</span>
          </div>
          <div className="flex flex-col items-center justify-center flex-1 py-4 gap-2">
            <div className="text-6xl font-black text-primary neon-text font-mono">{streak?.current ?? 0}</div>
            <p className="text-muted-foreground text-sm">day streak</p>
          </div>
          <div className="flex justify-between items-center bg-muted rounded-lg px-4 py-2.5">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Current</p>
              <p className="text-lg font-black text-primary font-mono">{streak?.current ?? 0}</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Best</p>
              <p className="text-lg font-black text-foreground font-mono">{streak?.longest ?? 0}</p>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Today</p>
              <p className="text-lg font-black text-foreground font-mono">{today?.workoutsLogged ?? 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="bg-card border border-card-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-5">
          <Zap size={14} className="text-primary" />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">7-Day Activity</span>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#39FF14" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#39FF14" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: "hsl(0 0% 55%)", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(0 0% 55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="calories" stroke="#39FF14" strokeWidth={2} fill="url(#calGrad)" dot={{ fill: "#39FF14", r: 3, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Logs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Apple size={14} className="text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent Food</span>
          </div>
          {(stats?.recentFoodLogs ?? []).length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-6">No food logged yet</p>
          ) : (
            <div className="space-y-2">
              {(stats?.recentFoodLogs ?? []).map((log) => (
                <div key={log.id} data-testid={`card-food-${log.id}`} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{log.foodName}</p>
                    <span className="text-xs text-muted-foreground capitalize">{log.mealType}</span>
                  </div>
                  <span className="text-sm font-mono font-bold text-primary">{Math.round(log.calories)} kcal</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card border border-card-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Dumbbell size={14} className="text-primary" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent Workouts</span>
          </div>
          {(stats?.recentWorkouts ?? []).length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-6">No workouts logged yet</p>
          ) : (
            <div className="space-y-2">
              {(stats?.recentWorkouts ?? []).map((w) => (
                <div key={w.id} data-testid={`card-workout-${w.id}`} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{w.exerciseName}</p>
                    <span className="text-xs text-muted-foreground">{w.category} — {w.durationMinutes}min</span>
                  </div>
                  {w.caloriesBurned && (
                    <span className="text-sm font-mono font-bold text-primary">{w.caloriesBurned} kcal</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
