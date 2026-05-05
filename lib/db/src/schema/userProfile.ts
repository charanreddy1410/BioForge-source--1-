import { pgTable, serial, integer, real, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userProfileTable = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  name: text("name"),
  age: integer("age").notNull(),
  weight: real("weight").notNull(),
  height: real("height").notNull(),
  activityLevel: text("activity_level").notNull(),
  fitnessGoal: text("fitness_goal").notNull(),
  gender: text("gender"),
  dailyCalorieTarget: integer("daily_calorie_target"),
  // Extended health fields
  preExistingConditions: text("pre_existing_conditions"),
  allergies: text("allergies"),
  dietaryRestrictions: text("dietary_restrictions"),
  medications: text("medications"),
  sleepHoursPerNight: real("sleep_hours_per_night"),
  stressLevel: text("stress_level"),
  smokingStatus: text("smoking_status"),
  waterIntakeLiters: real("water_intake_liters"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserProfileSchema = createInsertSchema(userProfileTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfileTable.$inferSelect;
