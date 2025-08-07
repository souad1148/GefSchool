import { 
  users, departments, programs, groups, subjects, rooms, 
  teachers, students, schedules, teacherAvailability, 
  conflicts, notifications,
  type User, type InsertUser, type Department, type InsertDepartment,
  type Program, type InsertProgram, type Group, type InsertGroup,
  type Subject, type InsertSubject, type Room, type InsertRoom,
  type Teacher, type InsertTeacher, type Student, type InsertStudent,
  type Schedule, type InsertSchedule, type TeacherAvailability, type InsertTeacherAvailability,
  type Conflict, type InsertConflict, type Notification, type InsertNotification
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, gte, lte, desc, asc } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;

  // Auth
  validateUser(email: string, password: string): Promise<User | null>;

  // Departments
  getDepartments(): Promise<Department[]>;
  getDepartment(id: string): Promise<Department | undefined>;
  createDepartment(department: InsertDepartment): Promise<Department>;
  updateDepartment(id: string, department: Partial<InsertDepartment>): Promise<Department>;
  deleteDepartment(id: string): Promise<void>;

  // Programs
  getPrograms(departmentId?: string): Promise<Program[]>;
  getProgram(id: string): Promise<Program | undefined>;
  createProgram(program: InsertProgram): Promise<Program>;
  updateProgram(id: string, program: Partial<InsertProgram>): Promise<Program>;
  deleteProgram(id: string): Promise<void>;

  // Groups
  getGroups(programId?: string): Promise<Group[]>;
  getGroup(id: string): Promise<Group | undefined>;
  createGroup(group: InsertGroup): Promise<Group>;
  updateGroup(id: string, group: Partial<InsertGroup>): Promise<Group>;
  deleteGroup(id: string): Promise<void>;

  // Subjects
  getSubjects(departmentId?: string): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  updateSubject(id: string, subject: Partial<InsertSubject>): Promise<Subject>;
  deleteSubject(id: string): Promise<void>;

  // Rooms
  getRooms(): Promise<Room[]>;
  getRoom(id: string): Promise<Room | undefined>;
  createRoom(room: InsertRoom): Promise<Room>;
  updateRoom(id: string, room: Partial<InsertRoom>): Promise<Room>;
  deleteRoom(id: string): Promise<void>;

  // Teachers
  getTeachers(departmentId?: string): Promise<Teacher[]>;
  getTeacher(id: string): Promise<Teacher | undefined>;
  getTeacherByUserId(userId: string): Promise<Teacher | undefined>;
  createTeacher(teacher: InsertTeacher): Promise<Teacher>;
  updateTeacher(id: string, teacher: Partial<InsertTeacher>): Promise<Teacher>;
  deleteTeacher(id: string): Promise<void>;

  // Students
  getStudents(groupId?: string): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByUserId(userId: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student>;
  deleteStudent(id: string): Promise<void>;

  // Schedules
  getSchedules(filters?: {
    groupId?: string;
    teacherId?: string;
    roomId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Schedule[]>;
  getSchedule(id: string): Promise<Schedule | undefined>;
  createSchedule(schedule: InsertSchedule): Promise<Schedule>;
  updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule>;
  deleteSchedule(id: string): Promise<void>;

  // Teacher Availability
  getTeacherAvailability(teacherId: string): Promise<TeacherAvailability[]>;
  createTeacherAvailability(availability: InsertTeacherAvailability): Promise<TeacherAvailability>;
  updateTeacherAvailability(id: string, availability: Partial<InsertTeacherAvailability>): Promise<TeacherAvailability>;
  deleteTeacherAvailability(id: string): Promise<void>;

  // Conflicts
  getConflicts(status?: string): Promise<Conflict[]>;
  getConflict(id: string): Promise<Conflict | undefined>;
  createConflict(conflict: InsertConflict): Promise<Conflict>;
  updateConflict(id: string, conflict: Partial<InsertConflict>): Promise<Conflict>;
  deleteConflict(id: string): Promise<void>;

  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  deleteNotification(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 12);
    const [user] = await db
      .insert(users)
      .values({ ...insertUser, password: hashedPassword })
      .returning();
    return user;
  }

  async updateUser(id: string, updateUser: Partial<InsertUser>): Promise<User> {
    const updates: any = { ...updateUser };
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 12);
    }
    updates.updatedAt = new Date();

    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user || !user.isActive) return null;
    
    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }

  // Departments
  async getDepartments(): Promise<Department[]> {
    return await db.select().from(departments).orderBy(asc(departments.name));
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    const [department] = await db.select().from(departments).where(eq(departments.id, id));
    return department || undefined;
  }

  async createDepartment(insertDepartment: InsertDepartment): Promise<Department> {
    const [department] = await db
      .insert(departments)
      .values(insertDepartment)
      .returning();
    return department;
  }

  async updateDepartment(id: string, updateDepartment: Partial<InsertDepartment>): Promise<Department> {
    const [department] = await db
      .update(departments)
      .set(updateDepartment)
      .where(eq(departments.id, id))
      .returning();
    return department;
  }

  async deleteDepartment(id: string): Promise<void> {
    await db.delete(departments).where(eq(departments.id, id));
  }

  // Programs
  async getPrograms(departmentId?: string): Promise<Program[]> {
    if (departmentId) {
      return await db.select().from(programs)
        .where(eq(programs.departmentId, departmentId))
        .orderBy(asc(programs.name));
    }
    return await db.select().from(programs).orderBy(asc(programs.name));
  }

  async getProgram(id: string): Promise<Program | undefined> {
    const [program] = await db.select().from(programs).where(eq(programs.id, id));
    return program || undefined;
  }

  async createProgram(insertProgram: InsertProgram): Promise<Program> {
    const [program] = await db
      .insert(programs)
      .values(insertProgram)
      .returning();
    return program;
  }

  async updateProgram(id: string, updateProgram: Partial<InsertProgram>): Promise<Program> {
    const [program] = await db
      .update(programs)
      .set(updateProgram)
      .where(eq(programs.id, id))
      .returning();
    return program;
  }

  async deleteProgram(id: string): Promise<void> {
    await db.delete(programs).where(eq(programs.id, id));
  }

  // Groups
  async getGroups(programId?: string): Promise<Group[]> {
    if (programId) {
      return await db.select().from(groups)
        .where(eq(groups.programId, programId))
        .orderBy(asc(groups.name));
    }
    return await db.select().from(groups).orderBy(asc(groups.name));
  }

  async getGroup(id: string): Promise<Group | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.id, id));
    return group || undefined;
  }

  async createGroup(insertGroup: InsertGroup): Promise<Group> {
    const [group] = await db
      .insert(groups)
      .values(insertGroup)
      .returning();
    return group;
  }

  async updateGroup(id: string, updateGroup: Partial<InsertGroup>): Promise<Group> {
    const [group] = await db
      .update(groups)
      .set(updateGroup)
      .where(eq(groups.id, id))
      .returning();
    return group;
  }

  async deleteGroup(id: string): Promise<void> {
    await db.delete(groups).where(eq(groups.id, id));
  }

  // Subjects
  async getSubjects(departmentId?: string): Promise<Subject[]> {
    if (departmentId) {
      return await db.select().from(subjects)
        .where(eq(subjects.departmentId, departmentId))
        .orderBy(asc(subjects.name));
    }
    return await db.select().from(subjects).orderBy(asc(subjects.name));
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.id, id));
    return subject || undefined;
  }

  async createSubject(insertSubject: InsertSubject): Promise<Subject> {
    const [subject] = await db
      .insert(subjects)
      .values(insertSubject)
      .returning();
    return subject;
  }

  async updateSubject(id: string, updateSubject: Partial<InsertSubject>): Promise<Subject> {
    const [subject] = await db
      .update(subjects)
      .set(updateSubject)
      .where(eq(subjects.id, id))
      .returning();
    return subject;
  }

  async deleteSubject(id: string): Promise<void> {
    await db.delete(subjects).where(eq(subjects.id, id));
  }

  // Rooms
  async getRooms(): Promise<Room[]> {
    return await db.select().from(rooms)
      .where(eq(rooms.isActive, true))
      .orderBy(asc(rooms.name));
  }

  async getRoom(id: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room || undefined;
  }

  async createRoom(insertRoom: InsertRoom): Promise<Room> {
    const [room] = await db
      .insert(rooms)
      .values(insertRoom)
      .returning();
    return room;
  }

  async updateRoom(id: string, updateRoom: Partial<InsertRoom>): Promise<Room> {
    const [room] = await db
      .update(rooms)
      .set(updateRoom)
      .where(eq(rooms.id, id))
      .returning();
    return room;
  }

  async deleteRoom(id: string): Promise<void> {
    await db.update(rooms)
      .set({ isActive: false })
      .where(eq(rooms.id, id));
  }

  // Teachers
  async getTeachers(departmentId?: string): Promise<Teacher[]> {
    if (departmentId) {
      return await db.select().from(teachers)
        .where(and(eq(teachers.departmentId, departmentId), eq(teachers.isActive, true)));
    }
    return await db.select().from(teachers)
      .where(eq(teachers.isActive, true));
  }

  async getTeacher(id: string): Promise<Teacher | undefined> {
    const [teacher] = await db.select().from(teachers).where(eq(teachers.id, id));
    return teacher || undefined;
  }

  async getTeacherByUserId(userId: string): Promise<Teacher | undefined> {
    const [teacher] = await db.select().from(teachers).where(eq(teachers.userId, userId));
    return teacher || undefined;
  }

  async createTeacher(insertTeacher: InsertTeacher): Promise<Teacher> {
    const [teacher] = await db
      .insert(teachers)
      .values(insertTeacher)
      .returning();
    return teacher;
  }

  async updateTeacher(id: string, updateTeacher: Partial<InsertTeacher>): Promise<Teacher> {
    const [teacher] = await db
      .update(teachers)
      .set(updateTeacher)
      .where(eq(teachers.id, id))
      .returning();
    return teacher;
  }

  async deleteTeacher(id: string): Promise<void> {
    await db.update(teachers)
      .set({ isActive: false })
      .where(eq(teachers.id, id));
  }

  // Students
  async getStudents(groupId?: string): Promise<Student[]> {
    if (groupId) {
      return await db.select().from(students)
        .where(and(eq(students.groupId, groupId), eq(students.isActive, true)));
    }
    return await db.select().from(students)
      .where(eq(students.isActive, true));
  }

  async getStudent(id: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student || undefined;
  }

  async getStudentByUserId(userId: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.userId, userId));
    return student || undefined;
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const [student] = await db
      .insert(students)
      .values(insertStudent)
      .returning();
    return student;
  }

  async updateStudent(id: string, updateStudent: Partial<InsertStudent>): Promise<Student> {
    const [student] = await db
      .update(students)
      .set(updateStudent)
      .where(eq(students.id, id))
      .returning();
    return student;
  }

  async deleteStudent(id: string): Promise<void> {
    await db.update(students)
      .set({ isActive: false })
      .where(eq(students.id, id));
  }

  // Schedules
  async getSchedules(filters?: {
    groupId?: string;
    teacherId?: string;
    roomId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Schedule[]> {
    let query: any = db.select().from(schedules);
    
    if (filters) {
      const conditions = [];
      if (filters.groupId) conditions.push(eq(schedules.groupId, filters.groupId));
      if (filters.teacherId) conditions.push(eq(schedules.teacherId, filters.teacherId));
      if (filters.roomId) conditions.push(eq(schedules.roomId, filters.roomId));
      if (filters.startDate) conditions.push(gte(schedules.startDate, filters.startDate));
      if (filters.endDate) conditions.push(lte(schedules.endDate, filters.endDate));
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }
    }
    
    return await query.orderBy(asc(schedules.dayOfWeek), asc(schedules.startTime));
  }

  async getSchedule(id: string): Promise<Schedule | undefined> {
    const [schedule] = await db.select().from(schedules).where(eq(schedules.id, id));
    return schedule || undefined;
  }

  async createSchedule(insertSchedule: InsertSchedule): Promise<Schedule> {
    const [schedule] = await db
      .insert(schedules)
      .values(insertSchedule)
      .returning();
    return schedule;
  }

  async updateSchedule(id: string, updateSchedule: Partial<InsertSchedule>): Promise<Schedule> {
    const updates = { ...updateSchedule, updatedAt: new Date() };
    const [schedule] = await db
      .update(schedules)
      .set(updates)
      .where(eq(schedules.id, id))
      .returning();
    return schedule;
  }

  async deleteSchedule(id: string): Promise<void> {
    await db.delete(schedules).where(eq(schedules.id, id));
  }

  // Teacher Availability
  async getTeacherAvailability(teacherId: string): Promise<TeacherAvailability[]> {
    return await db.select().from(teacherAvailability)
      .where(eq(teacherAvailability.teacherId, teacherId))
      .orderBy(asc(teacherAvailability.dayOfWeek), asc(teacherAvailability.startTime));
  }

  async createTeacherAvailability(insertAvailability: InsertTeacherAvailability): Promise<TeacherAvailability> {
    const [availability] = await db
      .insert(teacherAvailability)
      .values(insertAvailability)
      .returning();
    return availability;
  }

  async updateTeacherAvailability(id: string, updateAvailability: Partial<InsertTeacherAvailability>): Promise<TeacherAvailability> {
    const [availability] = await db
      .update(teacherAvailability)
      .set(updateAvailability)
      .where(eq(teacherAvailability.id, id))
      .returning();
    return availability;
  }

  async deleteTeacherAvailability(id: string): Promise<void> {
    await db.delete(teacherAvailability).where(eq(teacherAvailability.id, id));
  }

  // Conflicts
  async getConflicts(status?: string): Promise<Conflict[]> {
    if (status) {
      return await db.select().from(conflicts)
        .where(eq(conflicts.status, status as any))
        .orderBy(desc(conflicts.detectedAt));
    }
    return await db.select().from(conflicts)
      .orderBy(desc(conflicts.detectedAt));
  }

  async getConflict(id: string): Promise<Conflict | undefined> {
    const [conflict] = await db.select().from(conflicts).where(eq(conflicts.id, id));
    return conflict || undefined;
  }

  async createConflict(insertConflict: InsertConflict): Promise<Conflict> {
    const [conflict] = await db
      .insert(conflicts)
      .values(insertConflict)
      .returning();
    return conflict;
  }

  async updateConflict(id: string, updateConflict: Partial<InsertConflict>): Promise<Conflict> {
    const [conflict] = await db
      .update(conflicts)
      .set(updateConflict)
      .where(eq(conflicts.id, id))
      .returning();
    return conflict;
  }

  async deleteConflict(id: string): Promise<void> {
    await db.delete(conflicts).where(eq(conflicts.id, id));
  }

  // Notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values(insertNotification)
      .returning();
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  async deleteNotification(id: string): Promise<void> {
    await db.delete(notifications).where(eq(notifications.id, id));
  }
}

export const storage = new DatabaseStorage();
