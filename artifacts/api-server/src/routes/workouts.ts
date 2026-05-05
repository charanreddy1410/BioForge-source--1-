import { Router } from "express";
import { db } from "@workspace/db";
import { workoutLogsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { LogWorkoutBody, GetWorkoutLogsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/workouts/logs", async (req, res) => {
  const parsed = GetWorkoutLogsQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 20) : 20;

  try {
    const rows = await db
      .select()
      .from(workoutLogsTable)
      .orderBy(desc(workoutLogsTable.loggedAt))
      .limit(limit);

    res.json(
      rows.map((r) => ({
        id: r.id,
        exerciseName: r.exerciseName,
        category: r.category,
        durationMinutes: r.durationMinutes,
        caloriesBurned: r.caloriesBurned,
        notes: r.notes,
        loggedAt: r.loggedAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/workouts/logs", async (req, res) => {
  const parsed = LogWorkoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const inserted = await db
      .insert(workoutLogsTable)
      .values(parsed.data)
      .returning();
    const r = inserted[0];
    res.status(201).json({
      id: r.id,
      exerciseName: r.exerciseName,
      category: r.category,
      durationMinutes: r.durationMinutes,
      caloriesBurned: r.caloriesBurned,
      notes: r.notes,
      loggedAt: r.loggedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
