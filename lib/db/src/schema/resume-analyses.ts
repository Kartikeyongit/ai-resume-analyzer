import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rewriteSuggestionSchema = z.object({
  section: z.string(),
  issue: z.string(),
  suggestion: z.string(),
});

export type RewriteSuggestion = z.infer<typeof rewriteSuggestionSchema>;

export const resumeAnalysesTable = pgTable("resume_analyses", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  resumeText: text("resume_text").notNull(),
  jobDescription: text("job_description").notNull(),
  jobTitle: text("job_title"),
  matchScore: integer("match_score").notNull(),
  missingKeywords: text("missing_keywords").array().notNull().default([]),
  matchedKeywords: text("matched_keywords").array().notNull().default([]),
  suggestions: jsonb("suggestions").notNull().$type<RewriteSuggestion[]>().default([]),
  summary: text("summary").notNull().default(""),
  strengths: text("strengths").array().notNull().default([]),
  weaknesses: text("weaknesses").array().notNull().default([]),
});

export const insertResumeAnalysisSchema = createInsertSchema(resumeAnalysesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertResumeAnalysis = z.infer<typeof insertResumeAnalysisSchema>;
export type ResumeAnalysis = typeof resumeAnalysesTable.$inferSelect;
