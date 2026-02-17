import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Mail, CheckCircle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { FaGoogle, FaApple, FaFacebook } from "react-icons/fa";
import { registerUser, loginUser, useAuthStore } from "@/lib/auth";

interface SignupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isTestMode?: boolean;
  limitReached?: boolean;
}

export function SignupModal({ open, onOpenChange, isTestMode = false, limitReached = false }: SignupModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();
  const [step, setStep] = useState<'form' | 'success'>('form');
  const setUser = useAuthStore((s) => s.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = isLogin
        ? await loginUser(email, password)
        : await registerUser(email, password);
      setUser(user);
      setStep('success');
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setStep('form');
    setError("");
    if (step === 'success') {
      toast({
        title: isTestMode ? "Test Invoice Sent!" : "Invoice Sent!",
        description: isTestMode 
          ? "Check your email for the test invoice." 
          : "Your invoice has been sent to the client.",
      });
    }
  };

  const handleSocialLogin = (provider: string) => {
    toast({
      title: `${provider} Login`,
      description: "Social login coming soon. Please use email for now.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        {step === 'form' ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-heading text-center">
                {limitReached 
                  ? "Free Limit Reached" 
                  : isLogin ? "Welcome Back" : (isTestMode ? "Send Test Invoice" : "Ready to Send?")}
              </DialogTitle>
              <DialogDescription className="text-center">
                {limitReached 
                  ? "You've used all 3 free test invoices. Create a free account to continue sending unlimited invoices."
                  : isLogin ? "Log in to your account to continue." : "Create a free account to send unlimited invoices and track payments in one place."}
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-3 gap-3 py-2">
              <Button variant="outline" onClick={() => handleSocialLogin('Google')} className="w-full" data-testid="button-google-login">
                <FaGoogle className="mr-2 h-4 w-4" />
                Google
              </Button>
              <Button variant="outline" onClick={() => handleSocialLogin('Apple')} className="w-full" data-testid="button-apple-login">
                <FaApple className="mr-2 h-4 w-4" />
                Apple
              </Button>
              <Button variant="outline" onClick={() => handleSocialLogin('Meta')} className="w-full" data-testid="button-meta-login">
                <FaFacebook className="mr-2 h-4 w-4" />
                Meta
              </Button>
            </div>

            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with email
                </span>
              </div>
            </div>

            {error && (
              <div className="text-sm text-destructive text-center py-1" data-testid="text-auth-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="signup-email" 
                    type="email" 
                    placeholder="you@company.com" 
                    className="pl-9"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    data-testid="input-email"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="signup-password" 
                    type="password" 
                    placeholder="••••••••" 
                    className="pl-9"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    data-testid="input-password"
                  />
                </div>
                {!isLogin && (
                  <p className="text-xs text-muted-foreground">
                    Minimum 6 characters
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full font-semibold text-base mt-2" size="lg" disabled={loading} data-testid="button-submit-auth">
                {loading ? "Please wait..." : isLogin ? "Log In" : "Create Free Account & Send"}
              </Button>
              
              <div className="text-center text-sm">
                <button 
                  type="button"
                  className="text-primary hover:underline"
                  onClick={() => { setIsLogin(!isLogin); setError(""); }}
                  data-testid="button-toggle-auth-mode"
                >
                  {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
                </button>
              </div>

              <div className="text-center text-xs text-muted-foreground mt-4">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </div>
            </form>
          </>
        ) : (
          <div className="py-8 flex flex-col items-center text-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-heading font-bold text-foreground" data-testid="text-success-title">Success!</h2>
            <p className="text-muted-foreground max-w-xs mx-auto">
              Your account has been created and the invoice has been sent successfully.
            </p>
            <Button onClick={handleClose} className="w-full max-w-xs mt-4" data-testid="button-go-dashboard">
              Go to Dashboard
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
