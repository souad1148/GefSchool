import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, pgEnum, time, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", [
  "admin",
  "dean", 
  "department_head",
  "program_head", 
  "teacher",
  "student"
]);

export const scheduleStatusEnum = pgEnum("schedule_status", [
  "draft",
  "pending",
  "confirmed",
  "conflict"
]);

export const conflictTypeEnum = pgEnum("conflict_type", [
  "room_double_booking",
  "teacher_overload",
  "schedule_overlap",
  "teacher_unavailable"
]);

export const conflictStatusEnum = pgEnum("conflict_status", [
  "active",
  "resolved",
  "ignored"
]);

// Tables
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: userRoleEnum("role").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const departments = pgTable("departments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  headId: varchar("head_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow()
});

export const programs = pgTable("programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  departmentId: varchar("department_id").notNull().references(() => departments.id),
  headId: varchar("head_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow()
});

export const groups = pgTable("groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  level: text("level").notNull(),
  programId: varchar("program_id").notNull().references(() => programs.id),
  capacity: integer("capacity").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  credits: integer("credits").notNull(),
  hours: integer("hours").notNull(),
  type: text("type").notNull(), // "cours", "td", "tp"
  departmentId: varchar("department_id").notNull().references(() => departments.id),
  createdAt: timestamp("created_at").defaultNow()
});

export const rooms = pgTable("rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  building: text("building"),
  capacity: integer("capacity").notNull(),
  type: text("type").notNull(), // "amphitheater", "classroom", "lab"
  equipment: text("equipment").array(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});

export const teachers = pgTable("teachers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  employeeId: text("employee_id").notNull().unique(),
  specialty: text("specialty"),
  departmentId: varchar("department_id").notNull().references(() => departments.id),
  maxHoursPerDay: integer("max_hours_per_day").default(6),
  maxHoursPerWeek: integer("max_hours_per_week").default(24),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  studentId: text("student_id").notNull().unique(),
  groupId: varchar("group_id").notNull().references(() => groups.id),
  year: integer("year").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});

export const schedules = pgTable("schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subjectId: varchar("subject_id").notNull().references(() => subjects.id),
  teacherId: varchar("teacher_id").notNull().references(() => teachers.id),
  groupId: varchar("group_id").notNull().references(() => groups.id),
  roomId: varchar("room_id").notNull().references(() => rooms.id),
  dayOfWeek: integer("day_of_week").notNull(), // 1-7 (Monday-Sunday)
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  status: scheduleStatusEnum("status").default("draft"),
  notes: text("notes"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const teacherAvailability = pgTable("teacher_availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teacherId: varchar("teacher_id").notNull().references(() => teachers.id),
  dayOfWeek: integer("day_of_week").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  isAvailable: boolean("is_available").default(true),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow()
});

export const conflicts = pgTable("conflicts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: conflictTypeEnum("type").notNull(),
  description: text("description").notNull(),
  scheduleIds: text("schedule_ids").array().notNull(),
  status: conflictStatusEnum("status").default("active"),
  detectedAt: timestamp("detected_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: varchar("resolved_by").references(() => users.id),
  resolution: text("resolution")
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // "info", "warning", "error", "success"
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow()
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  teacher: one(teachers, { fields: [users.id], references: [teachers.userId] }),
  student: one(students, { fields: [users.id], references: [students.userId] }),
  departmentHead: one(departments, { fields: [users.id], references: [departments.headId] }),
  programHead: one(programs, { fields: [users.id], references: [programs.headId] }),
  notifications: many(notifications),
  createdSchedules: many(schedules, { relationName: "createdSchedules" })
}));

export const departmentsRelations = relations(departments, ({ one, many }) => ({
  head: one(users, { fields: [departments.headId], references: [users.id] }),
  programs: many(programs),
  subjects: many(subjects),
  teachers: many(teachers)
}));

export const programsRelations = relations(programs, ({ one, many }) => ({
  department: one(departments, { fields: [programs.departmentId], references: [departments.id] }),
  head: one(users, { fields: [programs.headId], references: [users.id] }),
  groups: many(groups)
}));

export const groupsRelations = relations(groups, ({ one, many }) => ({
  program: one(programs, { fields: [groups.programId], references: [programs.id] }),
  students: many(students),
  schedules: many(schedules)
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  department: one(departments, { fields: [subjects.departmentId], references: [departments.id] }),
  schedules: many(schedules)
}));

export const teachersRelations = relations(teachers, ({ one, many }) => ({
  user: one(users, { fields: [teachers.userId], references: [users.id] }),
  department: one(departments, { fields: [teachers.departmentId], references: [departments.id] }),
  schedules: many(schedules),
  availability: many(teacherAvailability)
}));

export const studentsRelations = relations(students, ({ one }) => ({
  user: one(users, { fields: [students.userId], references: [users.id] }),
  group: one(groups, { fields: [students.groupId], references: [groups.id] })
}));

export const schedulesRelations = relations(schedules, ({ one }) => ({
  subject: one(subjects, { fields: [schedules.subjectId], references: [subjects.id] }),
  teacher: one(teachers, { fields: [schedules.teacherId], references: [teachers.id] }),
  group: one(groups, { fields: [schedules.groupId], references: [groups.id] }),
  room: one(rooms, { fields: [schedules.roomId], references: [rooms.id] }),
  createdBy: one(users, { fields: [schedules.createdBy], references: [users.id], relationName: "createdSchedules" })
}));

export const teacherAvailabilityRelations = relations(teacherAvailability, ({ one }) => ({
  teacher: one(teachers, { fields: [teacherAvailability.teacherId], references: [teachers.id] })
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] })
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertDepartmentSchema = createInsertSchema(departments).omit({
  id: true,
  createdAt: true
});

export const insertProgramSchema = createInsertSchema(programs).omit({
  id: true,
  createdAt: true
});

export const insertGroupSchema = createInsertSchema(groups).omit({
  id: true,
  createdAt: true
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true
});

export const insertRoomSchema = createInsertSchema(rooms).omit({
  id: true,
  createdAt: true
});

export const insertTeacherSchema = createInsertSchema(teachers).omit({
  id: true,
  createdAt: true
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true
});

export const insertScheduleSchema = createInsertSchema(schedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertTeacherAvailabilitySchema = createInsertSchema(teacherAvailability).omit({
  id: true,
  createdAt: true
});

export const insertConflictSchema = createInsertSchema(conflicts).omit({
  id: true,
  detectedAt: true
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Department = typeof departments.$inferSelect;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;

export type Program = typeof programs.$inferSelect;
export type InsertProgram = z.infer<typeof insertProgramSchema>;

export type Group = typeof groups.$inferSelect;
export type InsertGroup = z.infer<typeof insertGroupSchema>;

export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;

export type Room = typeof rooms.$inferSelect;
export type InsertRoom = z.infer<typeof insertRoomSchema>;

export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;

export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;

export type Schedule = typeof schedules.$inferSelect;
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;

export type TeacherAvailability = typeof teacherAvailability.$inferSelect;
export type InsertTeacherAvailability = z.infer<typeof insertTeacherAvailabilitySchema>;

export type Conflict = typeof conflicts.$inferSelect;
export type InsertConflict = z.infer<typeof insertConflictSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
