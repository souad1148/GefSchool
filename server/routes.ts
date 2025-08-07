import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { insertUserSchema, insertScheduleSchema, insertConflictSchema } from "@shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Middleware for authentication
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'Utilisateur non trouvé' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token invalide' });
  }
};

// Role-based authorization
const authorizeRoles = (...roles: string[]) => {
  return (req: any, res: any, next: any) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé' });
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time notifications
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Map<string, WebSocket>();

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const token = url.searchParams.get('token');
    
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        clients.set(decoded.userId, ws);
        
        ws.on('close', () => {
          clients.delete(decoded.userId);
        });
      } catch (error) {
        ws.close();
      }
    } else {
      ws.close();
    }
  });

  // Broadcast notification to specific user
  const notifyUser = (userId: string, notification: any) => {
    const client = clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(notification));
    }
  };

  // Auth routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.validateUser(email, password);
      
      if (!user) {
        return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
      
      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
      
      res.status(201).json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role
        }
      });
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  app.get('/api/auth/me', authenticateToken, (req: any, res) => {
    res.json({
      user: {
        id: req.user.id,
        username: req.user.username,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        role: req.user.role
      }
    });
  });

  // Departments routes
  app.get('/api/departments', authenticateToken, async (req, res) => {
    try {
      const departments = await storage.getDepartments();
      res.json(departments);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/departments', authenticateToken, authorizeRoles('admin', 'dean'), async (req, res) => {
    try {
      const department = await storage.createDepartment(req.body);
      res.status(201).json(department);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  // Programs routes
  app.get('/api/programs', authenticateToken, async (req, res) => {
    try {
      const { departmentId } = req.query;
      const programs = await storage.getPrograms(departmentId as string);
      res.json(programs);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/programs', authenticateToken, authorizeRoles('admin', 'dean', 'department_head'), async (req, res) => {
    try {
      const program = await storage.createProgram(req.body);
      res.status(201).json(program);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  // Groups routes
  app.get('/api/groups', authenticateToken, async (req, res) => {
    try {
      const { programId } = req.query;
      const groups = await storage.getGroups(programId as string);
      res.json(groups);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/groups', authenticateToken, authorizeRoles('admin', 'dean', 'department_head', 'program_head'), async (req, res) => {
    try {
      const group = await storage.createGroup(req.body);
      res.status(201).json(group);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  // Subjects routes
  app.get('/api/subjects', authenticateToken, async (req, res) => {
    try {
      const { departmentId } = req.query;
      const subjects = await storage.getSubjects(departmentId as string);
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/subjects', authenticateToken, authorizeRoles('admin', 'dean', 'department_head'), async (req, res) => {
    try {
      const subject = await storage.createSubject(req.body);
      res.status(201).json(subject);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  // Rooms routes
  app.get('/api/rooms', authenticateToken, async (req, res) => {
    try {
      const rooms = await storage.getRooms();
      res.json(rooms);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/rooms', authenticateToken, authorizeRoles('admin', 'dean', 'department_head'), async (req, res) => {
    try {
      const room = await storage.createRoom(req.body);
      res.status(201).json(room);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  // Teachers routes
  app.get('/api/teachers', authenticateToken, async (req, res) => {
    try {
      const { departmentId } = req.query;
      const teachers = await storage.getTeachers(departmentId as string);
      res.json(teachers);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/teachers', authenticateToken, authorizeRoles('admin', 'dean', 'department_head'), async (req, res) => {
    try {
      const teacher = await storage.createTeacher(req.body);
      res.status(201).json(teacher);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  // Students routes
  app.get('/api/students', authenticateToken, async (req, res) => {
    try {
      const { groupId } = req.query;
      const students = await storage.getStudents(groupId as string);
      res.json(students);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/students', authenticateToken, authorizeRoles('admin', 'dean', 'department_head', 'program_head'), async (req, res) => {
    try {
      const student = await storage.createStudent(req.body);
      res.status(201).json(student);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  // Schedules routes
  app.get('/api/schedules', authenticateToken, async (req, res) => {
    try {
      const schedules = await storage.getSchedules(req.query as any);
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/schedules', authenticateToken, authorizeRoles('admin', 'dean', 'department_head', 'program_head'), async (req, res) => {
    try {
      const scheduleData = insertScheduleSchema.parse(req.body);
      scheduleData.createdBy = (req as any).user.id;
      
      const schedule = await storage.createSchedule(scheduleData);
      
      // Check for conflicts after creating schedule
      await checkAndCreateConflicts(schedule);
      
      res.status(201).json(schedule);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  app.put('/api/schedules/:id', authenticateToken, authorizeRoles('admin', 'dean', 'department_head', 'program_head'), async (req, res) => {
    try {
      const schedule = await storage.updateSchedule(req.params.id, req.body);
      
      // Check for conflicts after updating schedule
      await checkAndCreateConflicts(schedule);
      
      res.json(schedule);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  app.delete('/api/schedules/:id', authenticateToken, authorizeRoles('admin', 'dean', 'department_head', 'program_head'), async (req, res) => {
    try {
      await storage.deleteSchedule(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  // Teacher Availability routes
  app.get('/api/teachers/:teacherId/availability', authenticateToken, async (req, res) => {
    try {
      const availability = await storage.getTeacherAvailability(req.params.teacherId);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.post('/api/teachers/:teacherId/availability', authenticateToken, async (req, res) => {
    try {
      // Teachers can manage their own availability, admins can manage any
      if ((req as any).user.role === 'teacher') {
        const teacher = await storage.getTeacherByUserId((req as any).user.id);
        if (!teacher || teacher.id !== req.params.teacherId) {
          return res.status(403).json({ message: 'Accès refusé' });
        }
      }
      
      const availability = await storage.createTeacherAvailability({
        ...req.body,
        teacherId: req.params.teacherId
      });
      res.status(201).json(availability);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  // Conflicts routes
  app.get('/api/conflicts', authenticateToken, async (req, res) => {
    try {
      const { status } = req.query;
      const conflicts = await storage.getConflicts(status as string);
      res.json(conflicts);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.put('/api/conflicts/:id', authenticateToken, authorizeRoles('admin', 'dean', 'department_head', 'program_head'), async (req, res) => {
    try {
      const conflict = await storage.updateConflict(req.params.id, {
        ...req.body,
        resolvedBy: (req as any).user.id,
        resolvedAt: new Date()
      });
      res.json(conflict);
    } catch (error) {
      res.status(400).json({ message: 'Données invalides' });
    }
  });

  // Notifications routes
  app.get('/api/notifications', authenticateToken, async (req, res) => {
    try {
      const notifications = await storage.getNotifications((req as any).user.id);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  // Dashboard stats route
  app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
    try {
      const teachers = await storage.getTeachers();
      const rooms = await storage.getRooms();
      const conflicts = await storage.getConflicts('active');
      const schedules = await storage.getSchedules();

      const stats = {
        activeTeachers: teachers.length,
        availableRooms: `${rooms.filter(r => r.isActive).length}/${rooms.length}`,
        conflicts: conflicts.length,
        scheduledHours: schedules.length * 2 // Assuming 2h per schedule on average
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });

  // Conflict detection function
  async function checkAndCreateConflicts(schedule: any) {
    try {
      const conflictingSchedules = await storage.getSchedules({
        startDate: schedule.startDate,
        endDate: schedule.endDate
      });

      const conflicts = [];

      for (const existingSchedule of conflictingSchedules) {
        if (existingSchedule.id === schedule.id) continue;

        // Check room double booking
        if (existingSchedule.roomId === schedule.roomId &&
            existingSchedule.dayOfWeek === schedule.dayOfWeek &&
            timesOverlap(existingSchedule.startTime, existingSchedule.endTime, schedule.startTime, schedule.endTime)) {
          conflicts.push({
            type: 'room_double_booking',
            description: `Double réservation de la salle ${schedule.roomId}`,
            scheduleIds: [schedule.id, existingSchedule.id]
          });
        }

        // Check teacher overlap
        if (existingSchedule.teacherId === schedule.teacherId &&
            existingSchedule.dayOfWeek === schedule.dayOfWeek &&
            timesOverlap(existingSchedule.startTime, existingSchedule.endTime, schedule.startTime, schedule.endTime)) {
          conflicts.push({
            type: 'schedule_overlap',
            description: `Chevauchement d'horaires pour l'enseignant ${schedule.teacherId}`,
            scheduleIds: [schedule.id, existingSchedule.id]
          });
        }
      }

      // Create conflict records
      for (const conflict of conflicts) {
        await storage.createConflict(conflict as any);
        
        // Notify relevant users
        // This would be enhanced to notify specific users based on their roles and departments
      }
    } catch (error) {
      console.error('Error checking conflicts:', error);
    }
  }

  function timesOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
    const s1 = timeToMinutes(start1);
    const e1 = timeToMinutes(end1);
    const s2 = timeToMinutes(start2);
    const e2 = timeToMinutes(end2);
    
    return s1 < e2 && s2 < e1;
  }

  function timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  return httpServer;
}
