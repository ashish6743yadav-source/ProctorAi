import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";
import { 
  insertExamSchema, 
  insertQuestionSchema, 
  insertExamSessionSchema, 
  insertIncidentSchema 
} from "@shared/schema";

// Helper middleware for role-based authorization
const requireRole = (role: string) => (req: Request, res: Response, next: Function) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  if (req.user.role !== role && !(role === 'student' && req.user.role === 'admin')) {
    return res.status(403).json({ message: "Forbidden" });
  }
  
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);

  // Exam routes
  app.get("/api/exams", async (req, res) => {
    try {
      const exams = await storage.getAllExams();
      res.json(exams);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exams" });
    }
  });

  app.get("/api/exams/:id", async (req, res) => {
    try {
      const exam = await storage.getExam(Number(req.params.id));
      if (!exam) {
        return res.status(404).json({ message: "Exam not found" });
      }
      res.json(exam);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exam" });
    }
  });

  app.post("/api/exams", requireRole("admin"), async (req, res) => {
    try {
      const validatedData = insertExamSchema.parse(req.body);
      const exam = await storage.createExam(validatedData);
      res.status(201).json(exam);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create exam" });
    }
  });

  app.put("/api/exams/:id", requireRole("admin"), async (req, res) => {
    try {
      const examId = Number(req.params.id);
      const exam = await storage.getExam(examId);
      
      if (!exam) {
        return res.status(404).json({ message: "Exam not found" });
      }
      
      const updatedExam = await storage.updateExam(examId, req.body);
      res.json(updatedExam);
    } catch (error) {
      res.status(500).json({ message: "Failed to update exam" });
    }
  });

  app.delete("/api/exams/:id", requireRole("admin"), async (req, res) => {
    try {
      const examId = Number(req.params.id);
      const exam = await storage.getExam(examId);
      
      if (!exam) {
        return res.status(404).json({ message: "Exam not found" });
      }
      
      await storage.deleteExam(examId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete exam" });
    }
  });

  // Question routes
  app.get("/api/exams/:examId/questions", async (req, res) => {
    try {
      const examId = Number(req.params.examId);
      const questions = await storage.getQuestionsByExam(examId);
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.post("/api/questions", requireRole("admin"), async (req, res) => {
    try {
      const validatedData = insertQuestionSchema.parse(req.body);
      const question = await storage.createQuestion(validatedData);
      res.status(201).json(question);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create question" });
    }
  });

  // Exam Session routes
  app.post("/api/exam-sessions", requireRole("student"), async (req, res) => {
    try {
      const validatedData = insertExamSessionSchema.parse({
        ...req.body,
        userId: req.user.id,
        startTime: new Date(),
      });
      
      const examSession = await storage.createExamSession(validatedData);
      res.status(201).json(examSession);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create exam session" });
    }
  });

  app.put("/api/exam-sessions/:id", requireRole("student"), async (req, res) => {
    try {
      const sessionId = Number(req.params.id);
      const session = await storage.getExamSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Exam session not found" });
      }
      
      if (session.userId !== req.user.id) {
        return res.status(403).json({ message: "Not authorized to update this session" });
      }
      
      const updatedSession = await storage.updateExamSession(sessionId, req.body);
      res.json(updatedSession);
    } catch (error) {
      res.status(500).json({ message: "Failed to update exam session" });
    }
  });

  // Incident routes
  app.post("/api/incidents", async (req, res) => {
    try {
      const validatedData = insertIncidentSchema.parse({
        ...req.body,
        timestamp: new Date(),
      });
      
      const incident = await storage.createIncident(validatedData);
      res.status(201).json(incident);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create incident" });
    }
  });

  app.get("/api/incidents/recent", requireRole("admin"), async (req, res) => {
    try {
      const limit = Number(req.query.limit) || 10;
      const incidents = await storage.getRecentIncidents(limit);
      res.json(incidents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch incidents" });
    }
  });

  // Dashboard data routes
  app.get("/api/admin/dashboard", requireRole("admin"), async (req, res) => {
    try {
      const activeExams = await storage.getExamsByStatus("active");
      const scheduledExams = await storage.getExamsByStatus("scheduled");
      const completedExams = await storage.getExamsByStatus("completed");
      
      // Get active exam sessions
      const activeSessions = [];
      for (const exam of activeExams) {
        const sessions = await storage.getExamSessionsByExam(exam.id);
        activeSessions.push(...sessions);
      }
      
      // Get recent incidents
      const recentIncidents = await storage.getRecentIncidents(5);
      
      res.json({
        stats: {
          activeExams: activeExams.length,
          scheduledExams: scheduledExams.length,
          completedExams: completedExams.length,
          activeStudents: activeSessions.length,
          flaggedIncidents: recentIncidents.length
        },
        upcomingExams: scheduledExams,
        activeSessions,
        recentIncidents
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  app.get("/api/student/dashboard", requireRole("student"), async (req, res) => {
    try {
      const userId = req.user.id;
      
      // Get upcoming exams (all scheduled exams)
      const upcomingExams = await storage.getExamsByStatus("scheduled");
      
      // Get active exams (where the student has an in-progress session)
      const userSessions = await storage.getExamSessionsByUser(userId);
      const activeSessionIds = userSessions
        .filter(session => session.status === "in_progress")
        .map(session => session.examId);
      
      const activeExams = [];
      for (const examId of activeSessionIds) {
        const exam = await storage.getExam(examId);
        if (exam) activeExams.push(exam);
      }
      
      // Get completed exams
      const completedSessions = userSessions.filter(session => session.status === "completed");
      const completedExams = [];
      for (const session of completedSessions) {
        const exam = await storage.getExam(session.examId);
        if (exam) {
          completedExams.push({
            ...exam,
            score: session.finalScore,
            completed: session.endTime
          });
        }
      }
      
      res.json({
        upcomingExams,
        activeExams,
        completedExams
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
