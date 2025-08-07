import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { WebSocketProvider } from "@/hooks/use-websocket";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import ScheduleManagement from "@/pages/schedule-management";
import Teachers from "@/pages/teachers";
import Students from "@/pages/students";
import Subjects from "@/pages/subjects";
import Rooms from "@/pages/rooms";
import Conflicts from "@/pages/conflicts";
import NotFound from "@/pages/not-found";
import ProtectedRoute from "@/components/protected-route";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/schedules">
        <ProtectedRoute requiredRoles={['admin', 'dean', 'department_head', 'program_head']}>
          <ScheduleManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/teachers">
        <ProtectedRoute requiredRoles={['admin', 'dean', 'department_head']}>
          <Teachers />
        </ProtectedRoute>
      </Route>
      <Route path="/students">
        <ProtectedRoute requiredRoles={['admin', 'dean', 'department_head', 'program_head']}>
          <Students />
        </ProtectedRoute>
      </Route>
      <Route path="/subjects">
        <ProtectedRoute requiredRoles={['admin', 'dean', 'department_head']}>
          <Subjects />
        </ProtectedRoute>
      </Route>
      <Route path="/rooms">
        <ProtectedRoute requiredRoles={['admin', 'dean', 'department_head']}>
          <Rooms />
        </ProtectedRoute>
      </Route>
      <Route path="/conflicts">
        <ProtectedRoute requiredRoles={['admin', 'dean', 'department_head', 'program_head']}>
          <Conflicts />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WebSocketProvider>
            <Toaster />
            <Router />
          </WebSocketProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
