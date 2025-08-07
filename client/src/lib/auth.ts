import { User } from "@shared/schema";

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export const AUTH_TOKEN_KEY = 'gef_auth_token';

export function setAuthToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function getAuthToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

export function getAuthHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getUserInitials(user: AuthUser): string {
  return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
}

export function getUserFullName(user: AuthUser): string {
  return `${user.firstName} ${user.lastName}`;
}

export function getRoleDisplayName(role: string): string {
  const roleNames: Record<string, string> = {
    admin: 'Administrateur',
    dean: 'Doyen',
    department_head: 'Chef de Département',
    program_head: 'Chef de Filière',
    teacher: 'Enseignant',
    student: 'Étudiant'
  };
  return roleNames[role] || role;
}

export function hasPermission(userRole: string, requiredRoles: string[]): boolean {
  return requiredRoles.includes(userRole);
}
