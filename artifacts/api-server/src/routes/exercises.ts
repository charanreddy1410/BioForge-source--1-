import { Router } from "express";
import { db } from "@workspace/db";
import { exercisesTable } from "@workspace/db";
import { like, eq } from "drizzle-orm";

const router = Router();

// Seed exercises on startup if empty
async function seedExercises() {
  const existing = await db.select().from(exercisesTable).limit(1);
  if (existing.length > 0) return;

  const exercises = [
    // Chest
    { name: "Barbell Bench Press", category: "Chest", difficulty: "intermediate", equipment: "Barbell, Bench", description: "The gold-standard chest pressing movement for building mass and strength.", videoUrl: "https://www.youtube.com/embed/rT7DgCr-3pg", duration: 45, sets: 4, reps: "6-8", musclesWorked: JSON.stringify(["Chest", "Front Deltoids", "Triceps"]) },
    { name: "Incline Dumbbell Press", category: "Chest", difficulty: "intermediate", equipment: "Dumbbells, Incline Bench", description: "Targets the upper chest for a fuller, more defined pec development.", videoUrl: "https://www.youtube.com/embed/8iPEnn-ltC8", duration: 40, sets: 3, reps: "8-12", musclesWorked: JSON.stringify(["Upper Chest", "Front Deltoids", "Triceps"]) },
    { name: "Cable Fly", category: "Chest", difficulty: "beginner", equipment: "Cable Machine", description: "Isolation movement for deep chest stretch and peak contraction.", videoUrl: "https://www.youtube.com/embed/Iwe6AmxVf7o", duration: 30, sets: 3, reps: "12-15", musclesWorked: JSON.stringify(["Chest"]) },
    { name: "Push-ups", category: "Chest", difficulty: "beginner", equipment: "None", description: "Classic bodyweight movement for chest, shoulders, and triceps.", videoUrl: "https://www.youtube.com/embed/_l3ySVKYVJ8", duration: 20, sets: 3, reps: "15-20", musclesWorked: JSON.stringify(["Chest", "Triceps", "Core"]) },
    // Back
    { name: "Pull-ups", category: "Back", difficulty: "intermediate", equipment: "Pull-up Bar", description: "The ultimate back width builder targeting the lats and biceps.", videoUrl: "https://www.youtube.com/embed/eGo4IYlbE5g", duration: 30, sets: 4, reps: "6-10", musclesWorked: JSON.stringify(["Lats", "Biceps", "Rear Deltoids"]) },
    { name: "Barbell Deadlift", category: "Back", difficulty: "advanced", equipment: "Barbell", description: "King of all exercises — builds total posterior chain strength.", videoUrl: "https://www.youtube.com/embed/op9kVnSso6Q", duration: 60, sets: 4, reps: "4-6", musclesWorked: JSON.stringify(["Lower Back", "Glutes", "Hamstrings", "Traps"]) },
    { name: "Seated Cable Row", category: "Back", difficulty: "beginner", equipment: "Cable Machine", description: "Targets mid-back thickness with controlled pulling mechanics.", videoUrl: "https://www.youtube.com/embed/GZbfZ033f74", duration: 35, sets: 3, reps: "10-12", musclesWorked: JSON.stringify(["Mid Back", "Lats", "Biceps"]) },
    { name: "Lat Pulldown", category: "Back", difficulty: "beginner", equipment: "Cable Machine", description: "Builds lat width for that V-taper physique.", videoUrl: "https://www.youtube.com/embed/CAwf7n6Luuc", duration: 35, sets: 3, reps: "10-12", musclesWorked: JSON.stringify(["Lats", "Biceps"]) },
    // Legs
    { name: "Barbell Squat", category: "Legs", difficulty: "advanced", equipment: "Barbell, Squat Rack", description: "The king of leg exercises for total lower body development.", videoUrl: "https://www.youtube.com/embed/ultWZbUMPL8", duration: 60, sets: 5, reps: "5-8", musclesWorked: JSON.stringify(["Quads", "Glutes", "Hamstrings", "Core"]) },
    { name: "Romanian Deadlift", category: "Legs", difficulty: "intermediate", equipment: "Barbell", description: "Premier hamstring and glute builder with hip hinge mechanics.", videoUrl: "https://www.youtube.com/embed/JCXUYuzwNrM", duration: 45, sets: 3, reps: "8-12", musclesWorked: JSON.stringify(["Hamstrings", "Glutes", "Lower Back"]) },
    { name: "Leg Press", category: "Legs", difficulty: "beginner", equipment: "Leg Press Machine", description: "Quad-dominant pressing movement with controlled range.", videoUrl: "https://www.youtube.com/embed/IZxyjW7MPJQ", duration: 40, sets: 4, reps: "10-15", musclesWorked: JSON.stringify(["Quads", "Glutes"]) },
    { name: "Walking Lunges", category: "Legs", difficulty: "beginner", equipment: "Dumbbells (optional)", description: "Unilateral leg training for balance, coordination, and muscular symmetry.", videoUrl: "https://www.youtube.com/embed/L8fvypPrzzs", duration: 30, sets: 3, reps: "12 each", musclesWorked: JSON.stringify(["Quads", "Glutes", "Hamstrings"]) },
    // Shoulders
    { name: "Overhead Press", category: "Shoulders", difficulty: "intermediate", equipment: "Barbell", description: "The premier shoulder mass builder for all-around deltoid development.", videoUrl: "https://www.youtube.com/embed/2yjwXTZQDDI", duration: 45, sets: 4, reps: "6-10", musclesWorked: JSON.stringify(["Front Deltoids", "Side Deltoids", "Triceps"]) },
    { name: "Lateral Raises", category: "Shoulders", difficulty: "beginner", equipment: "Dumbbells", description: "Isolation for side delts to build that boulder shoulder look.", videoUrl: "https://www.youtube.com/embed/3VcKaXpzqRo", duration: 25, sets: 4, reps: "12-15", musclesWorked: JSON.stringify(["Side Deltoids"]) },
    { name: "Face Pulls", category: "Shoulders", difficulty: "beginner", equipment: "Cable Machine", description: "Rear delt and rotator cuff health essential for shoulder longevity.", videoUrl: "https://www.youtube.com/embed/rep-qVOkqgk", duration: 25, sets: 3, reps: "15-20", musclesWorked: JSON.stringify(["Rear Deltoids", "Rotator Cuff"]) },
    // Arms
    { name: "Barbell Curl", category: "Arms", difficulty: "beginner", equipment: "Barbell", description: "Classic bicep builder for peak and mass development.", videoUrl: "https://www.youtube.com/embed/kwG2ipFRgfo", duration: 30, sets: 3, reps: "8-12", musclesWorked: JSON.stringify(["Biceps"]) },
    { name: "Tricep Dips", category: "Arms", difficulty: "intermediate", equipment: "Dip Bars or Bench", description: "Compound tricep movement for size and pushing strength.", videoUrl: "https://www.youtube.com/embed/0326dy_-CzM", duration: 30, sets: 3, reps: "10-15", musclesWorked: JSON.stringify(["Triceps", "Chest"]) },
    { name: "Hammer Curls", category: "Arms", difficulty: "beginner", equipment: "Dumbbells", description: "Hits brachialis and forearms for complete arm development.", videoUrl: "https://www.youtube.com/embed/zC3nLlEvin4", duration: 25, sets: 3, reps: "10-12", musclesWorked: JSON.stringify(["Biceps", "Brachialis", "Forearms"]) },
    // Core
    { name: "Plank", category: "Core", difficulty: "beginner", equipment: "None", description: "Isometric core stability exercise for total abdominal endurance.", videoUrl: "https://www.youtube.com/embed/pSHjTRCQxIw", duration: 20, sets: 3, reps: "60s hold", musclesWorked: JSON.stringify(["Core", "Transverse Abdominis"]) },
    { name: "Cable Crunch", category: "Core", difficulty: "intermediate", equipment: "Cable Machine", description: "Weighted ab exercise for direct rectus abdominis overload.", videoUrl: "https://www.youtube.com/embed/2fbujeH3F0E", duration: 25, sets: 3, reps: "15-20", musclesWorked: JSON.stringify(["Abs"]) },
    { name: "Hanging Leg Raises", category: "Core", difficulty: "advanced", equipment: "Pull-up Bar", description: "Advanced lower ab isolation with full hip flexion range.", videoUrl: "https://www.youtube.com/embed/hdng3Nm1x_E", duration: 25, sets: 3, reps: "10-15", musclesWorked: JSON.stringify(["Lower Abs", "Hip Flexors"]) },
    // Cardio
    { name: "HIIT Sprint Intervals", category: "Cardio", difficulty: "advanced", equipment: "Treadmill or Open Space", description: "High-intensity intervals for maximum calorie burn and cardiovascular conditioning.", videoUrl: "https://www.youtube.com/embed/ml6cT4AZdqI", duration: 25, sets: 8, reps: "30s on / 30s off", musclesWorked: JSON.stringify(["Full Body", "Heart"]) },
    { name: "Jump Rope", category: "Cardio", difficulty: "intermediate", equipment: "Jump Rope", description: "Rhythmic cardio for coordination, agility, and calorie burning.", videoUrl: "https://www.youtube.com/embed/u3zgHI8QnqE", duration: 20, sets: 1, reps: "10-20 min", musclesWorked: JSON.stringify(["Calves", "Shoulders", "Core"]) },
    { name: "Battle Ropes", category: "Cardio", difficulty: "intermediate", equipment: "Battle Ropes", description: "Upper body metabolic conditioning for serious calorie burn.", videoUrl: "https://www.youtube.com/embed/pqRGlJHKKLo", duration: 20, sets: 5, reps: "30s intervals", musclesWorked: JSON.stringify(["Shoulders", "Arms", "Core"]) },
  ];

  await db.insert(exercisesTable).values(
    exercises.map((e) => ({
      ...e,
      thumbnailUrl: `https://img.youtube.com/vi/${e.videoUrl?.split("embed/")[1]}/hqdefault.jpg`,
    }))
  );
}

seedExercises().catch(console.error);

router.get("/exercises", async (req, res) => {
  try {
    const { category, search } = req.query as { category?: string; search?: string };
    let rows = await db.select().from(exercisesTable);

    if (category && category !== "All") {
      rows = rows.filter((r) => r.category === category);
    }
    if (search) {
      const s = search.toLowerCase();
      rows = rows.filter((r) => r.name.toLowerCase().includes(s) || (r.description ?? "").toLowerCase().includes(s));
    }

    res.json(
      rows.map((r) => ({
        id: r.id,
        name: r.name,
        category: r.category,
        difficulty: r.difficulty,
        equipment: r.equipment,
        description: r.description,
        videoUrl: r.videoUrl,
        thumbnailUrl: r.thumbnailUrl,
        duration: r.duration,
        sets: r.sets,
        reps: r.reps,
        musclesWorked: r.musclesWorked ? JSON.parse(r.musclesWorked) : [],
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/exercises/categories", async (_req, res) => {
  try {
    const rows = await db.select({ category: exercisesTable.category }).from(exercisesTable);
    const categories = [...new Set(rows.map((r) => r.category))];
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
