import { useRef, useState } from "react";
import { useGeneratePlan, useGetProfile } from "@workspace/api-client-react";
import { FileText, Download, Loader2, Zap, Apple, Dumbbell, CheckCircle, AlertTriangle } from "lucide-react";

type DietMeal = { mealType: string; suggestions: string[]; calories: number };
type WorkoutExercise = { name: string; sets: number; reps: string; rest?: string };
type WorkoutDay = { day: string; focus: string; exercises: WorkoutExercise[] };

type GeneratedPlan = {
  profile?: {
    name?: string; age: number; weight: number; height: number;
    fitnessGoal: string; activityLevel: string; dailyCalorieTarget?: number;
    preExistingConditions?: string; allergies?: string; dietaryRestrictions?: string;
    medications?: string; stressLevel?: string; sleepHoursPerNight?: number;
  };
  dietPlan: {
    dailyCalories: number;
    macros: { protein: number; carbs: number; fats: number };
    meals: DietMeal[];
    guidelines: string[];
  };
  workoutPlan: {
    weeklySchedule: WorkoutDay[];
    tips: string[];
  };
  generatedAt: string;
};

const mealColors: Record<string, string> = {
  breakfast: "#f59e0b",
  lunch: "#22d3ee",
  dinner: "#a78bfa",
  snack: "#39FF14",
};

function generatePlanPDF(plan: GeneratedPlan) {
  import("jspdf").then(({ jsPDF }) => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const margin = 15;
    const contentW = W - margin * 2;
    let y = margin;

    const newPage = () => {
      doc.addPage();
      y = margin;
    };

    const checkY = (needed = 10) => {
      if (y + needed > H - margin) newPage();
    };

    // Background
    doc.setFillColor(13, 13, 13);
    doc.rect(0, 0, W, H, "F");

    // Header bar
    doc.setFillColor(57, 255, 20);
    doc.rect(0, 0, W, 18, "F");
    doc.setTextColor(13, 13, 13);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("BIOFORGE", margin, 12);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("Personalized Health & Fitness Plan", margin + 38, 12);

    const dateStr = new Date(plan.generatedAt).toLocaleDateString("en", { dateStyle: "long" });
    doc.setFontSize(8);
    const dateW = doc.getTextWidth(dateStr);
    doc.text(dateStr, W - margin - dateW, 12);
    y = 26;

    const sectionHeader = (title: string, icon = "▸") => {
      checkY(14);
      doc.setFillColor(30, 30, 30);
      doc.rect(margin, y, contentW, 9, "F");
      doc.setFillColor(57, 255, 20);
      doc.rect(margin, y, 2.5, 9, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(57, 255, 20);
      doc.text(`${icon} ${title}`, margin + 6, y + 6);
      y += 13;
    };

    const label = (text: string, color = [160, 160, 160] as [number, number, number]) => {
      checkY(6);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(...color);
      doc.text(text, margin, y);
      y += 5;
    };

    const body = (text: string, indent = 0) => {
      checkY(6);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(220, 220, 220);
      const lines = doc.splitTextToSize(text, contentW - indent);
      doc.text(lines, margin + indent, y);
      y += lines.length * 5;
    };

    const statBox = (x: number, bw: number, label2: string, value: string, color = "#39FF14") => {
      doc.setFillColor(25, 25, 25);
      doc.rect(x, y, bw, 14, "F");
      doc.setFillColor(...hexToRgb(color));
      doc.rect(x, y, bw, 1.5, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(140, 140, 140);
      doc.text(label2, x + bw / 2, y + 6, { align: "center" });
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(...hexToRgb(color));
      doc.text(value, x + bw / 2, y + 12, { align: "center" });
    };

    // ── Profile Summary ──────────────────────────────────────
    if (plan.profile) {
      sectionHeader("PROFILE SUMMARY", "◈");
      const p = plan.profile;
      const boxW = contentW / 4 - 1.5;
      statBox(margin, boxW, "AGE", `${p.age}y`);
      statBox(margin + boxW + 2, boxW, "WEIGHT", `${p.weight}kg`, "#22d3ee");
      statBox(margin + (boxW + 2) * 2, boxW, "HEIGHT", `${p.height}cm`, "#a78bfa");
      statBox(margin + (boxW + 2) * 3, boxW, "TARGET", `${p.dailyCalorieTarget ?? "—"} kcal`, "#f59e0b");
      y += 18;

      if (p.preExistingConditions || p.allergies || p.dietaryRestrictions || p.medications) {
        y += 2;
        doc.setFillColor(40, 20, 10);
        doc.rect(margin, y, contentW, 5, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.setTextColor(255, 180, 50);
        doc.text("⚕ HEALTH NOTES CONSIDERED IN THIS PLAN", margin + 4, y + 3.5);
        y += 8;
        if (p.preExistingConditions) { label("Conditions:", [255, 180, 50]); body(p.preExistingConditions, 2); }
        if (p.allergies) { label("Allergies:", [255, 100, 100]); body(p.allergies, 2); }
        if (p.dietaryRestrictions) { label("Dietary:", [100, 220, 255]); body(p.dietaryRestrictions, 2); }
        if (p.medications) { label("Medications:", [200, 180, 255]); body(p.medications, 2); }
      }
      y += 4;
    }

    // ── Diet Plan ──────────────────────────────────────────
    sectionHeader("DIET PROTOCOL", "◈");

    const mboxW = contentW / 4 - 1.5;
    statBox(margin, mboxW, "DAILY CALORIES", `${plan.dietPlan.dailyCalories}`);
    statBox(margin + mboxW + 2, mboxW, "PROTEIN", `${plan.dietPlan.macros.protein}g`, "#39FF14");
    statBox(margin + (mboxW + 2) * 2, mboxW, "CARBS", `${plan.dietPlan.macros.carbs}g`, "#22d3ee");
    statBox(margin + (mboxW + 2) * 3, mboxW, "FATS", `${plan.dietPlan.macros.fats}g`, "#a78bfa");
    y += 20;

    // Meals
    for (const meal of plan.dietPlan.meals) {
      checkY(22);
      const mColor = mealColors[meal.mealType] ?? "#39FF14";
      doc.setFillColor(20, 20, 20);
      doc.rect(margin, y, contentW, 5, "F");
      doc.setFillColor(...hexToRgb(mColor));
      doc.rect(margin, y, 2, 5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(...hexToRgb(mColor));
      doc.text(meal.mealType.toUpperCase(), margin + 5, y + 3.5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(140, 140, 140);
      doc.text(`${meal.calories} kcal`, W - margin, y + 3.5, { align: "right" });
      y += 7;
      for (const s of meal.suggestions) {
        checkY(5);
        doc.setFillColor(57, 255, 20);
        doc.circle(margin + 2, y - 0.5, 0.8, "F");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(200, 200, 200);
        const lines = doc.splitTextToSize(s, contentW - 8);
        doc.text(lines, margin + 6, y);
        y += lines.length * 4.5;
      }
      y += 3;
    }

    // Guidelines
    if (plan.dietPlan.guidelines.length > 0) {
      checkY(10);
      label("NUTRITION GUIDELINES", [100, 200, 100]);
      for (const g of plan.dietPlan.guidelines) {
        checkY(5);
        doc.setFillColor(57, 255, 20);
        doc.rect(margin, y - 2.5, 1.5, 1.5, "F");
        body(g, 4);
      }
      y += 4;
    }

    // ── Workout Plan ──────────────────────────────────────────
    sectionHeader("TRAINING PROTOCOL", "◈");

    for (const day of plan.workoutPlan.weeklySchedule) {
      checkY(18);
      doc.setFillColor(20, 25, 20);
      doc.rect(margin, y, contentW, 7, "F");
      doc.setFillColor(57, 255, 20);
      doc.rect(margin, y, 2, 7, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(230, 230, 230);
      doc.text(day.day.toUpperCase(), margin + 6, y + 5);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(7.5);
      doc.setTextColor(57, 255, 20);
      const focusW = doc.getTextWidth(day.focus);
      doc.text(day.focus, W - margin - focusW, y + 5);
      y += 9;

      if (day.exercises.length === 0) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text("Rest day — active recovery recommended", margin + 4, y);
        y += 6;
      } else {
        for (const ex of day.exercises) {
          checkY(6);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          doc.setTextColor(200, 200, 200);
          doc.text(`• ${ex.name}`, margin + 4, y);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(7.5);
          doc.setTextColor(57, 255, 20);
          const exInfo = `${ex.sets}×${ex.reps}${ex.rest ? ` | ${ex.rest}` : ""}`;
          doc.text(exInfo, W - margin, y, { align: "right" });
          y += 5;
        }
      }
      y += 2;
    }

    // Tips
    if (plan.workoutPlan.tips.length > 0) {
      checkY(10);
      label("TRAINING TIPS", [100, 200, 100]);
      for (const t of plan.workoutPlan.tips) {
        checkY(5);
        doc.setFillColor(57, 255, 20);
        doc.circle(margin + 2, y - 0.5, 0.8, "F");
        body(t, 6);
      }
    }

    // Footer on each page
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFillColor(57, 255, 20);
      doc.rect(0, H - 8, W, 8, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(13, 13, 13);
      doc.text("BIOFORGE — Personalized Fitness Protocol", margin, H - 3);
      doc.text(`Page ${i} of ${pageCount}`, W - margin, H - 3, { align: "right" });
    }

    doc.save("BioForge-Plan.pdf");
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

export default function Plan() {
  const [plan, setPlan] = useState<GeneratedPlan | null>(null);
  const [downloading, setDownloading] = useState(false);
  const generatePlan = useGeneratePlan();
  const { data: profile } = useGetProfile();

  const handleGenerate = async () => {
    const result = await generatePlan.mutateAsync({ data: undefined as never });
    setPlan(result as GeneratedPlan);
  };

  const handleDownloadPDF = () => {
    if (!plan) return;
    setDownloading(true);
    try {
      generatePlanPDF(plan);
    } finally {
      setTimeout(() => setDownloading(false), 1500);
    }
  };

  const hasHealthData = profile?.preExistingConditions || profile?.allergies || profile?.dietaryRestrictions || profile?.medications;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <FileText size={20} className="text-primary" />
            My Fitness Plan
          </h1>
          <p className="text-muted-foreground text-sm mt-1">AI-generated diet and workout routine personalized for you</p>
        </div>
        <div className="flex gap-3">
          {plan && (
            <button
              data-testid="button-download-pdf"
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-muted border border-border text-foreground hover:border-primary/40 transition"
            >
              {downloading ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
              {downloading ? "Generating PDF..." : "Download PDF"}
            </button>
          )}
          <button
            data-testid="button-generate-plan"
            onClick={handleGenerate}
            disabled={generatePlan.isPending}
            className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition neon-glow"
          >
            {generatePlan.isPending ? (
              <><Loader2 size={15} className="animate-spin" /> Generating...</>
            ) : (
              <><Zap size={15} /> Generate Plan</>
            )}
          </button>
        </div>
      </div>

      {/* Health context banner */}
      {hasHealthData && (
        <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-3">
          <AlertTriangle size={15} className="text-amber-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-400">Health-aware plan</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Your plan will account for: {[
                profile?.preExistingConditions && `conditions (${profile.preExistingConditions})`,
                profile?.allergies && `allergies (${profile.allergies})`,
                profile?.dietaryRestrictions && `diet (${profile.dietaryRestrictions})`,
                profile?.medications && `medications`,
              ].filter(Boolean).join(", ")}
            </p>
          </div>
        </div>
      )}

      {!plan && !generatePlan.isPending && (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Zap size={28} className="text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Your personalized plan awaits</h2>
            <p className="text-muted-foreground text-sm mt-1">
              BioForge AI analyzes your profile{hasHealthData ? ", health conditions," : ""} and goals to generate an optimized protocol.
            </p>
          </div>
          <button
            data-testid="button-generate-plan-cta"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg text-sm font-bold bg-primary text-primary-foreground hover:opacity-90 transition neon-glow"
          >
            <Zap size={16} fill="currentColor" />
            Generate My Plan
          </button>
        </div>
      )}

      {generatePlan.isPending && (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center space-y-4">
          <div className="w-12 h-12 mx-auto border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground font-mono text-sm">AI is calibrating your optimal protocol...</p>
          <p className="text-xs text-muted-foreground">This takes 15–30 seconds</p>
        </div>
      )}

      {plan && (
        <div className="space-y-6">
          {/* Profile summary */}
          {plan.profile && (
            <div className="bg-card border border-card-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Zap size={14} className="text-primary" />
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Profile Summary</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Age", value: `${plan.profile.age}y` },
                  { label: "Weight", value: `${plan.profile.weight}kg` },
                  { label: "Height", value: `${plan.profile.height}cm` },
                  { label: "Target", value: `${plan.profile.dailyCalorieTarget ?? "—"} kcal` },
                ].map((s) => (
                  <div key={s.label} className="bg-muted rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="text-base font-black font-mono text-primary">{s.value}</p>
                  </div>
                ))}
              </div>
              {/* Health flags */}
              {(plan.profile.preExistingConditions || plan.profile.allergies || plan.profile.dietaryRestrictions) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {plan.profile.preExistingConditions?.split(",").map(c => c.trim()).filter(Boolean).map((c) => (
                    <span key={c} className="px-2 py-0.5 text-xs rounded-full bg-red-500/15 border border-red-500/30 text-red-400">{c}</span>
                  ))}
                  {plan.profile.allergies?.split(",").map(a => a.trim()).filter(Boolean).map((a) => (
                    <span key={a} className="px-2 py-0.5 text-xs rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400">No {a}</span>
                  ))}
                  {plan.profile.dietaryRestrictions?.split(",").map(d => d.trim()).filter(Boolean).map((d) => (
                    <span key={d} className="px-2 py-0.5 text-xs rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">{d}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Diet Plan */}
          <div className="bg-card border border-card-border rounded-xl p-5 space-y-5">
            <div className="flex items-center gap-2">
              <Apple size={14} className="text-primary" />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Diet Protocol</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-muted rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">Daily Calories</p>
                <p className="text-xl font-black font-mono text-primary">{plan.dietPlan.dailyCalories}</p>
              </div>
              {[
                { label: "Protein", value: plan.dietPlan.macros.protein, color: "#39FF14" },
                { label: "Carbs", value: plan.dietPlan.macros.carbs, color: "#22d3ee" },
                { label: "Fats", value: plan.dietPlan.macros.fats, color: "#a78bfa" },
              ].map((m) => (
                <div key={m.label} className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="text-xl font-black font-mono" style={{ color: m.color }}>{m.value}g</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {plan.dietPlan.meals.map((meal) => (
                <div key={meal.mealType} className="bg-muted/50 border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="text-xs font-bold capitalize px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${mealColors[meal.mealType] ?? "#39FF14"}20`,
                        color: mealColors[meal.mealType] ?? "#39FF14",
                      }}
                    >
                      {meal.mealType}
                    </span>
                    <span className="text-xs font-mono text-muted-foreground">{meal.calories} kcal</span>
                  </div>
                  <ul className="space-y-1">
                    {meal.suggestions.map((s, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <span className="text-primary mt-0.5">·</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {plan.dietPlan.guidelines.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Nutrition Guidelines</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {plan.dietPlan.guidelines.map((g, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <CheckCircle size={12} className="text-primary mt-0.5 flex-shrink-0" />
                      {g}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Workout Plan */}
          <div className="bg-card border border-card-border rounded-xl p-5 space-y-5">
            <div className="flex items-center gap-2">
              <Dumbbell size={14} className="text-primary" />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Training Protocol</span>
            </div>

            <div className="space-y-3">
              {plan.workoutPlan.weeklySchedule.map((day) => (
                <div key={day.day} className="bg-muted/50 border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-foreground text-sm">{day.day}</span>
                    <span className="text-xs text-primary font-semibold">{day.focus}</span>
                  </div>
                  {day.exercises.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic">Rest day — recovery is training</p>
                  ) : (
                    <div className="space-y-1.5">
                      {day.exercises.map((ex, i) => (
                        <div key={i} className="flex items-center justify-between text-xs">
                          <span className="text-foreground font-medium">{ex.name}</span>
                          <span className="text-muted-foreground font-mono">
                            {ex.sets}×{ex.reps}{ex.rest ? ` · ${ex.rest}` : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {plan.workoutPlan.tips.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Training Tips</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {plan.workoutPlan.tips.map((t, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <Zap size={11} className="text-primary mt-0.5 flex-shrink-0" />
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground text-center font-mono">
            Generated {new Date(plan.generatedAt).toLocaleDateString("en", { dateStyle: "long" })}
          </p>
        </div>
      )}
    </div>
  );
}
