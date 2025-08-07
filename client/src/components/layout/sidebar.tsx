import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { getUserInitials, getUserFullName, getRoleDisplayName } from "@/lib/auth";
import { cn } from "@/lib/utils";
import {
  Calendar,
  BarChart3,
  Users,
  GraduationCap,
  BookOpen,
  DoorOpen,
  AlertTriangle,
  Download,
  CalendarIcon,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const navigationItems = [
  {
    title: "Tableau de Bord",
    href: "/",
    icon: BarChart3,
    roles: ["admin", "dean", "department_head", "program_head", "teacher", "student"]
  },
  {
    title: "Emplois du Temps",
    href: "/schedules",
    icon: Calendar,
    roles: ["admin", "dean", "department_head", "program_head"]
  },
  {
    title: "Gestion des Conflits",
    href: "/conflicts",
    icon: AlertTriangle,
    roles: ["admin", "dean", "department_head", "program_head"]
  },
  {
    title: "Enseignants",
    href: "/teachers",
    icon: Users,
    roles: ["admin", "dean", "department_head"]
  },
  {
    title: "Étudiants",
    href: "/students",
    icon: GraduationCap,
    roles: ["admin", "dean", "department_head", "program_head"]
  },
  {
    title: "Matières",
    href: "/subjects",
    icon: BookOpen,
    roles: ["admin", "dean", "department_head"]
  },
  {
    title: "Salles",
    href: "/rooms",
    icon: DoorOpen,
    roles: ["admin", "dean", "department_head"]
  }
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  if (!user) return null;

  const filteredNavigation = navigationItems.filter(item => 
    item.roles.includes(user.role)
  );

  return (
    <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg border-r border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-center h-16 bg-blue-900 text-white">
        <CalendarIcon className="w-6 h-6 mr-3" />
        <h1 className="text-xl font-bold">GEF System</h1>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
            {getUserInitials(user)}
          </div>
          <div className="ml-3">
            <p className="text-sm font-semibold text-gray-900">
              {getUserFullName(user)}
            </p>
            <p className="text-xs text-gray-500">
              {getRoleDisplayName(user.role)}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-4 flex-1">
        {filteredNavigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <a
                className={cn(
                  "flex items-center px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200",
                  isActive && "bg-blue-50 text-blue-700 border-r-2 border-blue-500"
                )}
              >
                <item.icon className="w-5 h-5 mr-3" />
                <span>{item.title}</span>
                {item.title === "Gestion des Conflits" && (
                  <Badge variant="destructive" className="ml-auto text-xs">
                    3
                  </Badge>
                )}
              </a>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-200">
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={logout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Déconnexion
        </Button>
      </div>
    </div>
  );
}
