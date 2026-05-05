import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const foodLogsTable = pgTable("food_logs", {
  id: serial("id").primaryKey(),
  foodName: text("food_name").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fats: real("fats").notNull(),
  fiber: real("fiber"),
  mealType: text("meal_type").notNull(),
  servingSize: text("serving_size"),
  loggedAt: timestamp("logged_at").defaultNow().notNull(),
});

export const insertFoodLogSchema = createInsertSchema(foodLogsTable).omit({ id: true, loggedAt: true });
export type InsertFoodLog = z.infer<typeof insertFoodLogSchema>;
export type FoodLog = typeof foodLogsTable.$inferSelect;
