import { Router } from "express";
import { db } from "@workspace/db";
import { userProfileTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpsertProfileBody } from "@workspace/api-zod";

const router = Router();

function calculateCalorieTarget(
  age: number,
  weight: number,
  height: number,
  gender: string | null | undefined,
  activityLevel: string,
  fitnessGoal: string
): number {
  const g = gender ?? "male";
  const bmr =
    g === "female"
      ? 10 * weight + 6.25 * height - 5 * age - 161
      : 10 * weight + 6.25 * height - 5 * age + 5;

  const multipliers: Record<string, number> = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    extremely_active: 1.9,
  };

  const tdee = bmr * (multipliers[activityLevel] ?? 1.55);

  const adjustments: Record<string, number> = {
    lose_weight: -500,
    maintain_weight: 0,
    build_muscle: 300,
    improve_endurance: 200,
    general_fitness: 0,
  };

  return Math.round(tdee + (adjustments[fitnessGoal] ?? 0));
}

router.get("/profile", async (req, res) => {
  try {
    const profiles = await db.select().from(userProfileTable).limit(1);
    if (profiles.length === 0) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }
    res.json(profiles[0]);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/profile", async (req, res) => {
  const parsed = UpsertProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const {
    age, weight, height, activityLevel, fitnessGoal, name, gender,
    preExistingConditions, allergies, dietaryRestrictions, medications,
    sleepHoursPerNight, stressLevel, smokingStatus, waterIntakeLiters,
  } = parsed.data;

  const dailyCalorieTarget = calculateCalorieTarget(age, weight, height, gender, activityLevel, fitnessGoal);

  const fields = {
    age, weight, height, activityLevel, fitnessGoal, name, gender,
    dailyCalorieTarget,
    preExistingConditions: preExistingConditions ?? null,
    allergies: allergies ?? null,
    dietaryRestrictions: dietaryRestrictions ?? null,
    medications: medications ?? null,
    sleepHoursPerNight: sleepHoursPerNight ?? null,
    stressLevel: stressLevel ?? null,
    smokingStatus: smokingStatus ?? null,
    waterIntakeLiters: waterIntakeLiters ?? null,
    updatedAt: new Date(),
  };

  try {
    const existing = await db.select().from(userProfileTable).limit(1);
    if (existing.length > 0) {
      const updated = await db
        .update(userProfileTable)
        .set(fields)
        .where(eq(userProfileTable.id, existing[0].id))
        .returning();
      res.json(updated[0]);
    } else {
      const { updatedAt, ...insertFields } = fields;
      const inserted = await db
        .insert(userProfileTable)
        .values(insertFields)
        .returning();
      res.json(inserted[0]);
    }
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
