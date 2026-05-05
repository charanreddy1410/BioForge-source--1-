import { useState } from "react";
import { Zap, ArrowRight, AlertCircle } from "lucide-react";

export interface OTPLoginProps {
  onLoginSuccess: (token: string) => void;
}

export default function OTPLogin({ onLoginSuccess }: OTPLoginProps) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPhone, setForgotPhone] = useState("");

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to send OTP");
      }

      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp }),
        credentials: "include",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to verify OTP");
      }

      const data = await response.json();
      onLoginSuccess(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: forgotPhone }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to send password reset OTP");
      }

      setError(null);
      alert("OTP sent to your phone for password reset. Please use it to reset your password.");
      setShowForgotPassword(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send password reset OTP");
    } finally {
      setLoading(false);
    }
  };

  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-sm w-full text-center space-y-8">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-[0_0_30px_rgba(57,255,20,0.4)]">
              <Zap size={32} className="text-primary-foreground" fill="currentColor" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tighter text-foreground">Reset Password</h1>
              <p className="text-muted-foreground text-sm mt-1">Form&Fuel</p>
            </div>
          </div>

          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="space-y-2">
              <input
                type="tel"
                placeholder="Phone number"
                value={forgotPhone}
                onChange={(e) => setForgotPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <AlertCircle size={16} className="text-destructive" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !forgotPhone}
              className="w-full py-3 px-4 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 disabled:opacity-50 transition flex items-center justify-center gap-2"
            >
              {loading ? "Sending..." : "Send Reset OTP"}
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(false);
                setStep("phone");
              }}
              className="w-full py-2 text-sm text-primary hover:underline"
            >
              Back to Login
            </button>
          </form>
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
            <h1 className="text-4xl font-black tracking-tighter text-foreground">Form&Fuel</h1>
            <p className="text-muted-foreground text-sm mt-1 font-mono tracking-widest">BUILD YOUR BEST SELF</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {["AI Food Scanner", "Smart Workouts", "Yoga & Meditation", "Personalized Plans"].map((f) => (
            <span key={f} className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 border border-primary/20 text-primary">
              {f}
            </span>
          ))}
        </div>

        <p className="text-muted-foreground text-sm leading-relaxed">
          Your AI-powered health and fitness companion for India. Track nutrition, plan workouts, get yoga guidance, and access personalized wellness protocols.
        </p>

        <form onSubmit={step === "phone" ? handleSendOTP : handleVerifyOTP} className="space-y-4">
          {step === "phone" ? (
            <div className="space-y-2">
              <input
                type="tel"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={loading}
                pattern="[0-9\-\+\s]*"
              />
              <p className="text-xs text-muted-foreground">Include country code (e.g., +91)</p>
            </div>
          ) : (
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.slice(0, 6))}
                maxLength={6}
                className="w-full px-4 py-3 rounded-lg border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-center text-2xl tracking-widest"
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground">6-digit OTP sent to +{phone}</p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertCircle size={16} className="text-destructive" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (step === "phone" ? !phone : !otp)}
            className="w-full py-3.5 px-6 rounded-xl text-base font-bold bg-primary text-primary-foreground hover:opacity-90 transition shadow-[0_0_20px_rgba(57,255,20,0.3)] neon-glow disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? "Please wait..." : step === "phone" ? "Send OTP" : "Verify & Login"}
            <ArrowRight size={16} />
          </button>

          {step === "otp" && (
            <button
              type="button"
              onClick={() => setStep("phone")}
              className="w-full py-2 text-sm text-primary hover:underline"
            >
              Change phone number
            </button>
          )}
        </form>

        <button
          onClick={() => setShowForgotPassword(true)}
          className="w-full py-2 text-sm text-primary hover:underline"
        >
          Forgot password?
        </button>

        <p className="text-xs text-muted-foreground">Free to use. Your data stays private.</p>
      </div>
    </div>
  );
}
