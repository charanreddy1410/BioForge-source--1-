import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGetProfile } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import Layout from "@/components/Layout";
import OTPLogin from "@/components/OTPLogin";
import Dashboard from "@/pages/Dashboard";
import FoodScanner from "@/pages/FoodScanner";
import Exercises from "@/pages/Exercises";
import Plan from "@/pages/Plan";
import Onboarding from "@/pages/Onboarding";
import HealthInsights from "@/pages/HealthInsights";
import HealthNews from "@/pages/HealthNews";
import NotFound from "@/pages/not-found";
import { Zap } from "lucide-react";
import { useState, useEffect } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
      staleTime: 30000,
    },
  },
});

function LoginPage() {
  const handleOTPLogin = (token: string) => {
    localStorage.setItem("authToken", token);
    window.location.href = "/";
  };

  return <OTPLogin onLoginSuccess={handleOTPLogin} />;
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    setIsAuthenticated(!!token);
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm font-mono">INITIALIZING FORM&FUEL...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <LoginPage />;
  return <>{children}</>;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: profile, isLoading } = useGetProfile();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) return <Redirect to="/onboarding" />;
  return <>{children}</>;
}

function Router() {
  return (
    <AuthGate>
      <Switch>
        <Route path="/onboarding" component={Onboarding} />
        <Route path="/dashboard">
          <ProtectedRoute>
            <Layout><Dashboard /></Layout>
          </ProtectedRoute>
        </Route>
        <Route path="/food-scanner">
          <ProtectedRoute>
            <Layout><FoodScanner /></Layout>
          </ProtectedRoute>
        </Route>
        <Route path="/exercises">
          <ProtectedRoute>
            <Layout><Exercises /></Layout>
          </ProtectedRoute>
        </Route>
        <Route path="/plan">
          <ProtectedRoute>
            <Layout><Plan /></Layout>
          </ProtectedRoute>
        </Route>
        <Route path="/health-insights">
          <ProtectedRoute>
            <Layout><HealthInsights /></Layout>
          </ProtectedRoute>
        </Route>
        <Route path="/health-news">
          <ProtectedRoute>
            <Layout><HealthNews /></Layout>
          </ProtectedRoute>
        </Route>
        <Route path="/">
          <ProtectedRoute>
            <Layout><Dashboard /></Layout>
          </ProtectedRoute>
        </Route>
        <Route component={NotFound} />
      </Switch>
    </AuthGate>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
