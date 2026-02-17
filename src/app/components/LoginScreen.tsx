import { motion } from "motion/react";
import { useState } from "react";
import { GlassCard, GlassInput } from "./GlassComponents";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    const em = email.trim() || "guest@local.app";
    const pw = password || "guest";
    setLoading(true);
    let err: Error | null = null;
    if (isSignUp) {
      const res = await signUp(em, pw);
      err = res.error;
    } else {
      const res = await signIn(em, pw);
      err = res.error;
      if (err && /invalid|credentials|invalid login/i.test(err.message)) {
        const signUpRes = await signUp(em, pw);
        err = signUpRes.error;
      }
    }
    setLoading(false);
    if (err) setError(err.message || "Something went wrong.");
  };

  const today = new Date();
  const dateLabel = today.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  const dayLabel = today.toLocaleDateString("en-GB", { weekday: "long" });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-6 gap-6">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="w-full"
      >
        <GlassCard intensity="light" className="p-6 flex flex-row items-center justify-between overflow-hidden relative">
          <motion.div
            className="absolute -left-4 -top-4 w-24 h-24 rounded-full opacity-40"
            style={{
              background: "radial-gradient(circle, #FFB5D8 0%, #D4A5FF 100%)",
              filter: "blur(30px)",
            }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.6, 0.4] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative z-10">
            <h2 className="text-[42px] font-light leading-none text-gray-800">{dateLabel.split(" ")[0]}</h2>
            <p className="text-sm font-light text-gray-600">{dateLabel.split(" ")[1]}</p>
          </div>
          <div className="text-right space-y-1 relative z-10">
            <p className="text-xs font-light text-gray-500">{dayLabel}</p>
            <div className="flex items-center justify-end gap-2 opacity-40">
              <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-br from-pink-400 to-coral-400" />
              <span className="text-[10px] font-light text-gray-500">Pulse</span>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className="w-full"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <GlassCard intensity="medium" className="p-8">
            <motion.h1
              className="text-[32px] font-light mb-6 text-gray-800"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              {isSignUp ? "Sign up" : "Log in"}
            </motion.h1>

            <div className="space-y-4 mb-6">
              <GlassInput
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
              <div className="relative">
                <GlassInput
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                {showForgot && !isSignUp && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-light"
                  >
                    Forgot?
                  </motion.button>
                )}
              </div>
              {error && (
                <p className="text-sm text-red-500 font-light">{error}</p>
              )}
            </div>

            <motion.button
              onClick={handleSubmit}
              disabled={loading}
              className="relative w-16 h-16 rounded-full mx-auto flex items-center justify-center overflow-hidden disabled:opacity-70"
              style={{
                background: "linear-gradient(135deg, #F9A8D4 0%, #FB923C 100%)",
                boxShadow: "0 12px 32px rgba(249, 168, 212, 0.4)",
              }}
              whileHover={!loading ? { scale: 1.08, y: -4 } : undefined}
              whileTap={!loading ? { scale: 0.95 } : undefined}
              animate={{
                y: [0, -4, 0],
                boxShadow: [
                  "0 12px 32px rgba(249, 168, 212, 0.4)",
                  "0 16px 40px rgba(249, 168, 212, 0.5)",
                  "0 12px 32px rgba(249, 168, 212, 0.4)",
                ],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              {loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-6 h-6 border-2 border-white/50 border-t-white rounded-full"
                />
              ) : (
                <ArrowRight className="w-6 h-6 text-white" />
              )}
            </motion.button>

            <p className="text-xs text-gray-500 text-center mt-6 font-light">
              {isSignUp ? "Already have an account? " : "Don't have an account? "}
              <button
                type="button"
                onClick={() => { setIsSignUp((v) => !v); setError(null); }}
                className="text-gray-700 font-medium"
              >
                {isSignUp ? "Log in" : "Sign up"}
              </button>
            </p>
          </GlassCard>
        </motion.div>
      </motion.div>
    </div>
  );
}
