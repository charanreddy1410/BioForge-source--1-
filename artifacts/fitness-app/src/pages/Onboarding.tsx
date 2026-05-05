import { useState } from "react";
import { useLocation } from "wouter";
import { useUpsertProfile } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetProfileQueryKey } from "@workspace/api-client-react";
import { Zap, ChevronRight, ChevronLeft, User, Activity, Target, Heart } from "lucide-react";

const activityOptions = [
  { value: "sedentary", label: "Sedentary", desc: "Little or no exercise" },
  { value: "lightly_active", label: "Lightly Active", desc: "1-3 days/week" },
  { value: "moderately_active", label: "Moderately Active", desc: "3-5 days/week" },
  { value: "very_active", label: "Very Active", desc: "6-7 days/week" },
  { value: "extremely_active", label: "Extremely Active", desc: "Twice daily" },
];

const goalOptions = [
  { value: "lose_weight", label: "Lose Weight", desc: "Burn fat, reduce body mass" },
  { value: "maintain_weight", label: "Maintain Weight", desc: "Stay at current level" },
  { value: "build_muscle", label: "Build Muscle", desc: "Increase lean mass" },
  { value: "improve_endurance", label: "Improve Endurance", desc: "Cardiovascular fitness" },
  { value: "general_fitness", label: "General Fitness", desc: "Overall health" },
];

const commonConditions = [
  "Diabetes (Type 1)", "Diabetes (Type 2)", "Hypertension", "Heart Disease",
  "Asthma", "Arthritis", "Osteoporosis", "Thyroid Disorder",
  "Kidney Disease", "PCOS", "High Cholesterol", "Obesity",
];

const dietaryOptions = [
  "Vegetarian", "Vegan", "Gluten-Free", "Lactose-Free",
  "Keto", "Paleo", "Halal", "Kosher", "Low-Sodium", "Low-FODMAP",
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const upsertProfile = useUpsertProfile();

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "male",
    weight: "",
    height: "",
    activityLevel: "moderately_active",
    fitnessGoal: "general_fitness",
    selectedConditions: [] as string[],
    customConditions: "",
    allergies: "",
    selectedDietary: [] as string[],
    medications: "",
    sleepHours: "7",
    stressLevel: "moderate",
    smokingStatus: "never",
    waterIntake: "2",
  });

  const steps = [
    { label: "Identity", icon: User },
    { label: "Body", icon: Activity },
    { label: "Goals", icon: Target },
    { label: "Health", icon: Heart },
  ];

  const toggleCondition = (c: string) => {
    setForm(prev => ({
      ...prev,
      selectedConditions: prev.selectedConditions.includes(c)
        ? prev.selectedConditions.filter(x => x !== c)
        : [...prev.selectedConditions, c],
    }));
  };

  const toggleDietary = (d: string) => {
    setForm(prev => ({
      ...prev,
      selectedDietary: prev.selectedDietary.includes(d)
        ? prev.selectedDietary.filter(x => x !== d)
        : [...prev.selectedDietary, d],
    }));
  };

  const buildConditionsString = () => {
    const all = [...form.selectedConditions];
    if (form.customConditions.trim()) all.push(form.customConditions.trim());
    return all.join(", ") || undefined;
  };

  const handleSubmit = async () => {
    await upsertProfile.mutateAsync({
      data: {
        name: form.name || undefined,
        age: Number(form.age),
        weight: Number(form.weight),
        height: Number(form.height),
        gender: form.gender as "male" | "female" | "other",
        activityLevel: form.activityLevel as never,
        fitnessGoal: form.fitnessGoal as never,
        preExistingConditions: buildConditionsString(),
        allergies: form.allergies.trim() || undefined,
        dietaryRestrictions: form.selectedDietary.join(", ") || undefined,
        medications: form.medications.trim() || undefined,
        sleepHoursPerNight: form.sleepHours ? Number(form.sleepHours) : undefined,
        stressLevel: form.stressLevel as never,
        smokingStatus: form.smokingStatus as never,
        waterIntakeLiters: form.waterIntake ? Number(form.waterIntake) : undefined,
      },
    });
    await queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
    setLocation("/dashboard");
  };

  const canProceed = () => {
    if (step === 0) return !!form.age;
    if (step === 1) return !!form.weight && !!form.height;
    return true;
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center neon-glow">
              <Zap size={20} className="text-primary-foreground" fill="currentColor" />
            </div>
            <span className="font-black text-2xl tracking-tight">BioForge</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Build your profile</h1>
          <p className="text-muted-foreground text-sm mt-1">Calibrate your optimization parameters</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-1 mb-8 flex-wrap">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="flex items-center gap-1">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  i === step
                    ? "bg-primary text-primary-foreground neon-glow"
                    : i < step
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "bg-muted text-muted-foreground"
                }`}>
                  <Icon size={12} />
                  {s.label}
                </div>
                {i < steps.length - 1 && (
                  <div className={`w-4 h-px ${i < step ? "bg-primary" : "bg-border"}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Card */}
        <div className="bg-card border border-card-border rounded-xl p-6 shadow-lg">

          {/* Step 0: Identity */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold mb-5">Who are you?</h2>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Name (optional)</label>
                <input
                  data-testid="input-name"
                  type="text"
                  className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Age *</label>
                <input
                  data-testid="input-age"
                  type="number"
                  className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition"
                  placeholder="e.g. 28"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Gender</label>
                <div className="grid grid-cols-3 gap-2">
                  {["male", "female", "other"].map((g) => (
                    <button
                      key={g}
                      data-testid={`button-gender-${g}`}
                      onClick={() => setForm({ ...form, gender: g })}
                      className={`py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                        form.gender === g
                          ? "bg-primary/15 border border-primary/50 text-primary"
                          : "bg-muted border border-border text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Body Metrics */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold mb-5">Body metrics</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Weight (kg) *</label>
                  <input
                    data-testid="input-weight"
                    type="number"
                    step="0.1"
                    className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition"
                    placeholder="75.0"
                    value={form.weight}
                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Height (cm) *</label>
                  <input
                    data-testid="input-height"
                    type="number"
                    className="w-full bg-input border border-border rounded-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition"
                    placeholder="175"
                    value={form.height}
                    onChange={(e) => setForm({ ...form, height: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Activity Level</label>
                <div className="space-y-2">
                  {activityOptions.map((opt) => (
                    <button
                      key={opt.value}
                      data-testid={`button-activity-${opt.value}`}
                      onClick={() => setForm({ ...form, activityLevel: opt.value })}
                      className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm transition-all ${
                        form.activityLevel === opt.value
                          ? "bg-primary/15 border border-primary/50 text-primary"
                          : "bg-muted border border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                      }`}
                    >
                      <span className="font-medium">{opt.label}</span>
                      <span className="text-xs opacity-70">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Goals */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold mb-5">Your primary goal</h2>
              <div className="space-y-2">
                {goalOptions.map((opt) => (
                  <button
                    key={opt.value}
                    data-testid={`button-goal-${opt.value}`}
                    onClick={() => setForm({ ...form, fitnessGoal: opt.value })}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm transition-all ${
                      form.fitnessGoal === opt.value
                        ? "bg-primary/15 border border-primary/50 text-primary neon-glow"
                        : "bg-muted border border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                    }`}
                  >
                    <span className="font-semibold">{opt.label}</span>
                    <span className="text-xs opacity-70">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Health Info */}
          {step === 3 && (
            <div className="space-y-5 max-h-[440px] overflow-y-auto pr-1">
              <div>
                <h2 className="text-lg font-semibold">Health information</h2>
                <p className="text-xs text-muted-foreground mt-1">This personalizes your AI-generated plan. All fields optional.</p>
              </div>

              {/* Pre-existing conditions */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Pre-existing Conditions</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {commonConditions.map((c) => (
                    <button
                      key={c}
                      onClick={() => toggleCondition(c)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                        form.selectedConditions.includes(c)
                          ? "bg-primary/20 border border-primary/50 text-primary"
                          : "bg-muted border border-border text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition"
                  placeholder="Other conditions (e.g. Fibromyalgia, Celiac)..."
                  value={form.customConditions}
                  onChange={(e) => setForm({ ...form, customConditions: e.target.value })}
                />
              </div>

              {/* Allergies */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Food Allergies</label>
                <input
                  type="text"
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition"
                  placeholder="e.g. Peanuts, Shellfish, Tree nuts, Eggs..."
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                />
              </div>

              {/* Dietary restrictions */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Dietary Restrictions</label>
                <div className="flex flex-wrap gap-1.5">
                  {dietaryOptions.map((d) => (
                    <button
                      key={d}
                      onClick={() => toggleDietary(d)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                        form.selectedDietary.includes(d)
                          ? "bg-primary/20 border border-primary/50 text-primary"
                          : "bg-muted border border-border text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Medications */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Current Medications</label>
                <input
                  type="text"
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition"
                  placeholder="e.g. Metformin, Lisinopril, Statins..."
                  value={form.medications}
                  onChange={(e) => setForm({ ...form, medications: e.target.value })}
                />
              </div>

              {/* Lifestyle */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Sleep (hrs/night)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="3"
                    max="12"
                    className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition"
                    value={form.sleepHours}
                    onChange={(e) => setForm({ ...form, sleepHours: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Water (L/day)</label>
                  <input
                    type="number"
                    step="0.25"
                    min="0"
                    max="10"
                    className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition"
                    value={form.waterIntake}
                    onChange={(e) => setForm({ ...form, waterIntake: e.target.value })}
                  />
                </div>
              </div>

              {/* Stress level */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Stress Level</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { value: "low", label: "Low", color: "#39FF14" },
                    { value: "moderate", label: "Moderate", color: "#f59e0b" },
                    { value: "high", label: "High", color: "#f97316" },
                    { value: "very_high", label: "Very High", color: "#ef4444" },
                  ].map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setForm({ ...form, stressLevel: s.value })}
                      className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                        form.stressLevel === s.value
                          ? "border"
                          : "bg-muted border border-border text-muted-foreground hover:border-primary/30"
                      }`}
                      style={form.stressLevel === s.value ? {
                        backgroundColor: `${s.color}20`,
                        borderColor: `${s.color}60`,
                        color: s.color,
                      } : {}}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Smoking */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Smoking Status</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "never", label: "Never" },
                    { value: "former", label: "Former" },
                    { value: "current", label: "Current" },
                  ].map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setForm({ ...form, smokingStatus: s.value })}
                      className={`py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
                        form.smokingStatus === s.value
                          ? "bg-primary/15 border border-primary/50 text-primary"
                          : "bg-muted border border-border text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-6 pt-4 border-t border-border">
            <button
              data-testid="button-back"
              onClick={() => setStep(step - 1)}
              disabled={step === 0}
              className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground disabled:opacity-30 transition"
            >
              <ChevronLeft size={16} />
              Back
            </button>
            <button
              data-testid="button-next"
              onClick={() => {
                if (step < steps.length - 1) {
                  setStep(step + 1);
                } else {
                  handleSubmit();
                }
              }}
              disabled={upsertProfile.isPending || !canProceed()}
              className="flex items-center gap-1 px-6 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition neon-glow"
            >
              {step === steps.length - 1
                ? (upsertProfile.isPending ? "Saving..." : "Launch BioForge")
                : "Continue"}
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Skip health step hint */}
        {step === 3 && (
          <p className="text-center text-xs text-muted-foreground mt-3">
            All health fields are optional — you can skip and still get a great plan
          </p>
        )}
      </div>
    </div>
  );
}
