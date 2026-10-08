import { 
  users, exams, questions, examSessions, incidents, 
  type User, type Exam, type Question, type ExamSession, type Incident,
  type InsertUser, type InsertExam, type InsertQuestion, type InsertExamSession, type InsertIncident
} from "@shared/schema";
import { db, pool } from "./db";
import { eq, desc, and } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Exam operations
  createExam(exam: InsertExam): Promise<Exam>;
  getExam(id: number): Promise<Exam | undefined>;
  getAllExams(): Promise<Exam[]>;
  getExamsByStatus(status: string): Promise<Exam[]>;
  getExamsByCreator(creatorId: number): Promise<Exam[]>;
  updateExam(id: number, exam: Partial<Exam>): Promise<Exam | undefined>;
  deleteExam(id: number): Promise<boolean>;
  
  // Question operations
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestion(id: number): Promise<Question | undefined>;
  getQuestionsByExam(examId: number): Promise<Question[]>;
  updateQuestion(id: number, question: Partial<Question>): Promise<Question | undefined>;
  deleteQuestion(id: number): Promise<boolean>;
  
  // Exam session operations
  createExamSession(session: InsertExamSession): Promise<ExamSession>;
  getExamSession(id: number): Promise<ExamSession | undefined>;
  getExamSessionsByUser(userId: number): Promise<ExamSession[]>;
  getExamSessionsByExam(examId: number): Promise<ExamSession[]>;
  updateExamSession(id: number, session: Partial<ExamSession>): Promise<ExamSession | undefined>;
  
  // Proctoring incidents
  createIncident(incident: InsertIncident): Promise<Incident>;
  getIncident(id: number): Promise<Incident | undefined>;
  getIncidentsByExamSession(sessionId: number): Promise<Incident[]>;
  getIncidentsByUser(userId: number): Promise<Incident[]>;
  updateIncident(id: number, incident: Partial<Incident>): Promise<Incident | undefined>;
  getRecentIncidents(limit: number): Promise<Incident[]>;
  
  // Session store for authentication
  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Exam operations
  async createExam(exam: InsertExam): Promise<Exam> {
    const [createdExam] = await db.insert(exams).values(exam).returning();
    return createdExam;
  }

  async getExam(id: number): Promise<Exam | undefined> {
    const [exam] = await db.select().from(exams).where(eq(exams.id, id));
    return exam;
  }

  async getAllExams(): Promise<Exam[]> {
    return await db.select().from(exams);
  }

  async getExamsByStatus(status: string): Promise<Exam[]> {
    return await db.select().from(exams).where(eq(exams.status, status));
  }

  async getExamsByCreator(creatorId: number): Promise<Exam[]> {
    return await db.select().from(exams).where(eq(exams.createdById, creatorId));
  }

  async updateExam(id: number, examUpdate: Partial<Exam>): Promise<Exam | undefined> {
    const [updatedExam] = await db.update(exams)
      .set(examUpdate)
      .where(eq(exams.id, id))
      .returning();
    return updatedExam;
  }

  async deleteExam(id: number): Promise<boolean> {
    const result = await db.delete(exams).where(eq(exams.id, id));
    return result.count > 0;
  }

  // Question operations
  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [createdQuestion] = await db.insert(questions).values(question).returning();
    return createdQuestion;
  }

  async getQuestion(id: number): Promise<Question | undefined> {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }

  async getQuestionsByExam(examId: number): Promise<Question[]> {
    return await db.select().from(questions).where(eq(questions.examId, examId));
  }

  async updateQuestion(id: number, questionUpdate: Partial<Question>): Promise<Question | undefined> {
    const [updatedQuestion] = await db.update(questions)
      .set(questionUpdate)
      .where(eq(questions.id, id))
      .returning();
    return updatedQuestion;
  }

  async deleteQuestion(id: number): Promise<boolean> {
    const result = await db.delete(questions).where(eq(questions.id, id));
    return result.count > 0;
  }

  // Exam session operations
  async createExamSession(session: InsertExamSession): Promise<ExamSession> {
    const [createdSession] = await db.insert(examSessions).values(session).returning();
    return createdSession;
  }

  async getExamSession(id: number): Promise<ExamSession | undefined> {
    const [session] = await db.select().from(examSessions).where(eq(examSessions.id, id));
    return session;
  }

  async getExamSessionsByUser(userId: number): Promise<ExamSession[]> {
    return await db.select().from(examSessions).where(eq(examSessions.userId, userId));
  }

  async getExamSessionsByExam(examId: number): Promise<ExamSession[]> {
    return await db.select().from(examSessions).where(eq(examSessions.examId, examId));
  }

  async updateExamSession(id: number, sessionUpdate: Partial<ExamSession>): Promise<ExamSession | undefined> {
    const [updatedSession] = await db.update(examSessions)
      .set(sessionUpdate)
      .where(eq(examSessions.id, id))
      .returning();
    return updatedSession;
  }

  // Proctoring incidents
  async createIncident(incident: InsertIncident): Promise<Incident> {
    const [createdIncident] = await db.insert(incidents).values(incident).returning();
    return createdIncident;
  }

  async getIncident(id: number): Promise<Incident | undefined> {
    const [incident] = await db.select().from(incidents).where(eq(incidents.id, id));
    return incident;
  }

  async getIncidentsByExamSession(sessionId: number): Promise<Incident[]> {
    return await db.select().from(incidents)
      .where(eq(incidents.examSessionId, sessionId));
  }

  async getIncidentsByUser(userId: number): Promise<Incident[]> {
    return await db.select().from(incidents)
      .where(eq(incidents.userId, userId));
  }

  async updateIncident(id: number, incidentUpdate: Partial<Incident>): Promise<Incident | undefined> {
    const [updatedIncident] = await db.update(incidents)
      .set(incidentUpdate)
      .where(eq(incidents.id, id))
      .returning();
    return updatedIncident;
  }

  async getRecentIncidents(limit: number): Promise<Incident[]> {
    return await db.select().from(incidents)
      .orderBy(desc(incidents.timestamp))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();