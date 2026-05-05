import { Router } from "express";
import { db } from "@workspace/db";
import { userProfileTable } from "@workspace/db";
import { ai } from "@workspace/integrations-gemini-ai";

const router = Router();

router.post("/plan/generate", async (req, res) => {
  try {
    const profiles = await db.select().from(userProfileTable).limit(1);
    if (profiles.length === 0) {
      res.status(400).json({ error: "Please complete your profile first" });
      return;
    }
    const p = profiles[0];

    const healthContext = [
      p.preExistingConditions ? `Pre-existing conditions: ${p.preExistingConditions}` : null,
      p.allergies ? `Food allergies: ${p.allergies}` : null,
      p.dietaryRestrictions ? `Dietary restrictions: ${p.dietaryRestrictions}` : null,
      p.medications ? `Current medications: ${p.medications}` : null,
      p.sleepHoursPerNight ? `Sleep: ${p.sleepHoursPerNight} hours/night` : null,
      p.stressLevel ? `Stress level: ${p.stressLevel}` : null,
      p.smokingStatus ? `Smoking status: ${p.smokingStatus}` : null,
      p.waterIntakeLiters ? `Water intake: ${p.waterIntakeLiters}L/day` : null,
    ].filter(Boolean).join("\n");

    const prompt = `Generate a detailed, personalized fitness and diet plan for this person. Consider ALL health factors carefully when making recommendations.

PROFILE:
- Name: ${p.name ?? "User"}
- Age: ${p.age} years
- Weight: ${p.weight} kg
- Height: ${p.height} cm
- Gender: ${p.gender ?? "not specified"}
- Activity Level: ${p.activityLevel}
- Fitness Goal: ${p.fitnessGoal}
- Daily Calorie Target: ${p.dailyCalorieTarget} calories

HEALTH INFORMATION:
${healthContext || "No additional health conditions specified"}

IMPORTANT GUIDELINES:
- If there are pre-existing conditions (diabetes, hypertension, heart disease, etc.), tailor the diet and exercises accordingly with medical safety in mind
- If there are food allergies or dietary restrictions, strictly exclude those foods from all meal suggestions
- If medications are listed, consider potential nutrient interactions
- Adjust exercise intensity based on health conditions and stress level
- Include condition-specific nutrition notes in guidelines

Return ONLY a valid JSON object with this exact structure:
{
  "dietPlan": {
    "dailyCalories": number,
    "macros": {
      "protein": number,
      "carbs": number,
      "fats": number
    },
    "meals": [
      {
        "mealType": "breakfast" | "lunch" | "dinner" | "snack",
        "suggestions": ["safe meal option 1", "safe meal option 2", "safe meal option 3"],
        "calories": number
      }
    ],
    "guidelines": ["specific guideline considering health conditions", ...]
  },
  "workoutPlan": {
    "weeklySchedule": [
      {
        "day": "Monday",
        "focus": "muscle group or rest",
        "exercises": [
          {
            "name": "exercise name",
            "sets": number,
            "reps": "rep range or time",
            "rest": "rest time"
          }
        ]
      }
    ],
    "tips": ["personalized tip 1", ...]
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 8192,
      },
    });

    const text = response.text ?? "{}";
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const plan = JSON.parse(cleaned);

    res.json({
      profile: {
        id: p.id,
        age: p.age,
        weight: p.weight,
        height: p.height,
        activityLevel: p.activityLevel,
        fitnessGoal: p.fitnessGoal,
        name: p.name,
        gender: p.gender,
        dailyCalorieTarget: p.dailyCalorieTarget,
        preExistingConditions: p.preExistingConditions,
        allergies: p.allergies,
        dietaryRestrictions: p.dietaryRestrictions,
        medications: p.medications,
        sleepHoursPerNight: p.sleepHoursPerNight,
        stressLevel: p.stressLevel,
        smokingStatus: p.smokingStatus,
        waterIntakeLiters: p.waterIntakeLiters,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      },
      dietPlan: plan.dietPlan,
      workoutPlan: plan.workoutPlan,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to generate plan" });
  }
});

export default router;
