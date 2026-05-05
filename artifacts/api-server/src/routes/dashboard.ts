import { Router } from "express";
import { db } from "@workspace/db";
import { foodLogsTable, workoutLogsTable, userProfileTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

router.get("/dashboard", async (req, res) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    const allFoodLogs = await db.select().from(foodLogsTable);
    const allWorkoutLogs = await db.select().from(workoutLogsTable).orderBy(desc(workoutLogsTable.loggedAt));
    const profiles = await db.select().from(userProfileTable).limit(1);
    const profile = profiles[0];

    // Today's food logs
    const todayFood = allFoodLogs.filter((r) => {
      const d = new Date(r.loggedAt);
      return d >= startOfDay && d < endOfDay;
    });

    const todayWorkouts = allWorkoutLogs.filter((r) => {
      const d = new Date(r.loggedAt);
      return d >= startOfDay && d < endOfDay;
    });

    const caloriesConsumed = todayFood.reduce((sum, r) => sum + r.calories, 0);
    const protein = todayFood.reduce((sum, r) => sum + r.protein, 0);
    const carbs = todayFood.reduce((sum, r) => sum + r.carbs, 0);
    const fats = todayFood.reduce((sum, r) => sum + r.fats, 0);
    const calorieTarget = profile?.dailyCalorieTarget ?? 2000;

    // Workout streak calculation
    const workoutDays = new Set(
      allWorkoutLogs.map((r) => {
        const d = new Date(r.loggedAt);
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      })
    );

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    const checkDate = new Date(startOfDay);

    for (let i = 0; i < 365; i++) {
      const key = `${checkDate.getFullYear()}-${checkDate.getMonth()}-${checkDate.getDate()}`;
      if (workoutDays.has(key)) {
        tempStreak++;
        if (i === 0 || i === 1) currentStreak = tempStreak;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        if (i <= 1) currentStreak = 0;
        tempStreak = 0;
      }
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Weekly activity (last 7 days)
    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
      const dayFood = allFoodLogs.filter((r) => {
        const d = new Date(r.loggedAt);
        return d >= day && d < nextDay;
      });
      const dayWorkouts = allWorkoutLogs.filter((r) => {
        const d = new Date(r.loggedAt);
        return d >= day && d < nextDay;
      });
      weeklyActivity.push({
        date: day.toISOString().split("T")[0],
        calories: dayFood.reduce((sum, r) => sum + r.calories, 0),
        workouts: dayWorkouts.length,
      });
    }

    res.json({
      today: {
        caloriesConsumed,
        calorieTarget,
        caloriesRemaining: Math.max(0, calorieTarget - caloriesConsumed),
        protein,
        carbs,
        fats,
        workoutsLogged: todayWorkouts.length,
      },
      streak: {
        current: currentStreak,
        longest: longestStreak,
      },
      weeklyActivity,
      recentFoodLogs: allFoodLogs
        .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime())
        .slice(0, 5)
        .map((r) => ({
          id: r.id,
          foodName: r.foodName,
          calories: r.calories,
          protein: r.protein,
          carbs: r.carbs,
          fats: r.fats,
          mealType: r.mealType,
          servingSize: r.servingSize,
          loggedAt: r.loggedAt.toISOString(),
        })),
      recentWorkouts: allWorkoutLogs.slice(0, 5).map((r) => ({
        id: r.id,
        exerciseName: r.exerciseName,
        category: r.category,
        durationMinutes: r.durationMinutes,
        caloriesBurned: r.caloriesBurned,
        notes: r.notes,
        loggedAt: r.loggedAt.toISOString(),
      })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
