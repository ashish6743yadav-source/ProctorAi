import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";

// Admin Pages
import AdminDashboard from "@/pages/admin/dashboard";
import AdminExams from "@/pages/admin/exams";
import CreateExam from "@/pages/admin/create-exam";
import EditExam from "@/pages/admin/edit-exam";
import AdminSchedule from "@/pages/admin/schedule";
import AdminReports from "@/pages/admin/reports";
import QuestionBank from "@/pages/admin/question-bank";
import AdminSettings from "@/pages/admin/settings";

// Student Pages
import StudentDashboard from "@/pages/student/dashboard";
import TakeExam from "@/pages/student/take-exam";
import StudentSchedule from "@/pages/student/schedule";
import StudentReports from "@/pages/student/reports";
import StudentSettings from "@/pages/student/settings";

import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider } from "@/hooks/use-auth";

function Router() {
  return (
    <Switch>
      {/* Auth route */}
      <Route path="/auth" component={AuthPage} />
      
      {/* Admin routes */}
      <ProtectedRoute path="/" component={AdminDashboard} />
      <ProtectedRoute path="/admin/dashboard" component={AdminDashboard} />
      <ProtectedRoute path="/admin/exams" component={AdminExams} />
      <ProtectedRoute path="/admin/exams/create" component={CreateExam} />
      <ProtectedRoute path="/admin/exams/edit/:id" component={EditExam} />
      <ProtectedRoute path="/admin/schedule" component={AdminSchedule} />
      <ProtectedRoute path="/admin/reports" component={AdminReports} />
      <ProtectedRoute path="/admin/question-bank" component={QuestionBank} />
      <ProtectedRoute path="/admin/settings" component={AdminSettings} />
      
      {/* Student routes */}
      <ProtectedRoute path="/student/dashboard" component={StudentDashboard} />
      <ProtectedRoute path="/student/exams/:id" component={TakeExam} />
      <ProtectedRoute path="/student/schedule" component={StudentSchedule} />
      <ProtectedRoute path="/student/reports" component={StudentReports} />
      <ProtectedRoute path="/student/settings" component={StudentSettings} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
