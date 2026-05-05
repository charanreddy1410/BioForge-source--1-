import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGetProfile } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import FoodScanner from "@/pages/FoodScanner";
import Exercises from "@/pages/Exercises";
import Plan from "@/pages/Plan";
import Onboarding from "@/pages/Onboarding";
import NotFound from "@/pages/not-found";
import { Zap } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0,
      staleTime: 30000,
    },
  },
});

function LoginPage() {
  const { login, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm font-mono">INITIALIZING BIOFORGE...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-sm w-full text-center space-y-8">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-[0_0_30px_rgba(57,255,20,0.4)]">
            <Zap size={32} className="text-primary-foreground" fill="currentColor" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter text-foreground">BioForge</h1>
            <p className="text-muted-foreground text-sm mt-1 font-mono tracking-widest">OPTIMIZE YOUR BIOLOGY</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {["AI Food Scanner", "Smart Workouts", "Health Protocols", "PDF Plans"].map((f) => (
            <span key={f} className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 border border-primary/20 text-primary">
              {f}
            </span>
          ))}
        </div>

        <p className="text-muted-foreground text-sm leading-relaxed">
          Your AI-powered health and fitness companion. Track nutrition, plan workouts, and get a personalized protocol built for your biology.
        </p>

        <div className="space-y-3">
          <button
            onClick={login}
            className="w-full py-3.5 px-6 rounded-xl text-base font-bold bg-primary text-primary-foreground hover:opacity-90 transition shadow-[0_0_20px_rgba(57,255,20,0.3)] neon-glow"
          >
            Log in / Sign up
          </button>
          <p className="text-xs text-muted-foreground">Free to use. Your data stays private.</p>
        </div>
      </div>
    </div>
  );
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm font-mono">INITIALIZING BIOFORGE...</p>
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
