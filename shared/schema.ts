import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User Model
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("student"), // 'admin' or 'student'
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  fullName: true,
  role: true,
});

// Exam Model
export const exams = pgTable("exams", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  courseCode: text("course_code"),
  duration: integer("duration").notNull(), // in minutes
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  createdById: integer("created_by_id").notNull(), // admin ID
  status: text("status").notNull().default("draft"), // 'draft', 'scheduled', 'active', 'completed'
  proctored: boolean("proctored").notNull().default(true),
  passingScore: integer("passing_score"),
});

export const insertExamSchema = createInsertSchema(exams).omit({
  id: true,
});

// Question Model
export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull(),
  questionText: text("question_text").notNull(),
  questionType: text("question_type").notNull(), // 'multiple_choice', 'single_choice', 'short_answer'
  options: json("options"), // Array of options for MCQ
  correctAnswer: text("correct_answer"), // For auto-grading
  points: integer("points").notNull().default(1),
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
});

// Exam Session Model (for tracking student exam attempts)
export const examSessions = pgTable("exam_sessions", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull(),
  userId: integer("user_id").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  status: text("status").notNull().default("in_progress"), // 'in_progress', 'completed', 'abandoned'
  finalScore: integer("final_score"),
});

export const insertExamSessionSchema = createInsertSchema(examSessions).omit({
  id: true,
  endTime: true,
  finalScore: true,
});

// Proctoring Incidents
export const incidents = pgTable("incidents", {
  id: serial("id").primaryKey(),
  examSessionId: integer("exam_session_id").notNull(),
  userId: integer("user_id").notNull(),
  timestamp: timestamp("timestamp").notNull(),
  incidentType: text("incident_type").notNull(), // 'multiple_faces', 'no_face', 'looking_away', 'phone_detected'
  screenshotUrl: text("screenshot_url"),
  resolved: boolean("resolved").notNull().default(false),
});

export const insertIncidentSchema = createInsertSchema(incidents).omit({
  id: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertExam = z.infer<typeof insertExamSchema>;
export type Exam = typeof exams.$inferSelect;

export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questions.$inferSelect;

export type InsertExamSession = z.infer<typeof insertExamSessionSchema>;
export type ExamSession = typeof examSessions.$inferSelect;

export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type Incident = typeof incidents.$inferSelect;
