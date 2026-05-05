import { Router } from "express";
import { db } from "@workspace/db";
import { foodLogsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { AddFoodLogBody, AnalyzeFoodBody, DeleteFoodLogParams, GetFoodLogsQueryParams } from "@workspace/api-zod";
import { ai } from "@workspace/integrations-gemini-ai";

const router = Router();

router.post("/food/analyze", async (req, res) => {
  const parsed = AnalyzeFoodBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { description, imageBase64 } = parsed.data;

  try {
    const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: imageBase64,
        },
      });
    }

    parts.push({
      text: `Analyze this food item: "${description}". 
      Return ONLY a valid JSON object with these exact fields:
      {
        "foodName": "name of the food",
        "calories": number (total calories),
        "protein": number (grams),
        "carbs": number (grams),
        "fats": number (grams),
        "fiber": number (grams),
        "servingSize": "description of serving size",
        "confidence": "high" | "medium" | "low",
        "notes": "any relevant nutritional notes"
      }
      Be as accurate as possible based on standard nutritional data.`,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts }],
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 8192,
      },
    });

    const text = response.text ?? "{}";
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const analysis = JSON.parse(cleaned);

    res.json({
      foodName: analysis.foodName ?? description,
      calories: Number(analysis.calories) || 0,
      protein: Number(analysis.protein) || 0,
      carbs: Number(analysis.carbs) || 0,
      fats: Number(analysis.fats) || 0,
      fiber: Number(analysis.fiber) || 0,
      servingSize: analysis.servingSize ?? "1 serving",
      confidence: analysis.confidence ?? "medium",
      notes: analysis.notes ?? "",
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to analyze food" });
  }
});

router.get("/food/logs", async (req, res) => {
  const parsed = GetFoodLogsQueryParams.safeParse(req.query);
  const dateStr = parsed.success ? parsed.data.date : undefined;

  try {
    let rows;
    if (dateStr) {
      const startOfDay = new Date(dateStr + "T00:00:00.000Z");
      const endOfDay = new Date(dateStr + "T23:59:59.999Z");
      rows = await db
        .select()
        .from(foodLogsTable)
        .where(
          // Use raw SQL for date range
          // We'll filter in JS for simplicity
          undefined as never
        );
      rows = await db.select().from(foodLogsTable);
      rows = rows.filter((r) => {
        const d = new Date(r.loggedAt);
        return d >= startOfDay && d <= endOfDay;
      });
    } else {
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
      const all = await db.select().from(foodLogsTable);
      rows = all.filter((r) => {
        const d = new Date(r.loggedAt);
        return d >= startOfDay && d < endOfDay;
      });
    }

    res.json(
      rows.map((r) => ({
        id: r.id,
        foodName: r.foodName,
        calories: r.calories,
        protein: r.protein,
        carbs: r.carbs,
        fats: r.fats,
        mealType: r.mealType,
        servingSize: r.servingSize,
        loggedAt: r.loggedAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/food/logs", async (req, res) => {
  const parsed = AddFoodLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const inserted = await db
      .insert(foodLogsTable)
      .values(parsed.data)
      .returning();
    const r = inserted[0];
    res.status(201).json({
      id: r.id,
      foodName: r.foodName,
      calories: r.calories,
      protein: r.protein,
      carbs: r.carbs,
      fats: r.fats,
      mealType: r.mealType,
      servingSize: r.servingSize,
      loggedAt: r.loggedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/food/logs/:id", async (req, res) => {
  const parsed = DeleteFoodLogParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(foodLogsTable).where(eq(foodLogsTable.id, parsed.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
