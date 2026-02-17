import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";

interface WelcomeModalProps {
  onStartTour: () => void;
}

export function WelcomeModal({ onStartTour }: WelcomeModalProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Show welcome modal after a short delay
    const timer = setTimeout(() => {
      const hasSeenWelcome = localStorage.getItem("hasSeenWelcome");
      if (!hasSeenWelcome) {
        setOpen(true);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleStart = () => {
    setOpen(false);
    localStorage.setItem("hasSeenWelcome", "true");
    onStartTour();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[500px] gap-6">
        <DialogHeader>
          <div className="mx-auto bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="w-6 h-6 text-primary" />
          </div>
          <DialogTitle className="text-center text-2xl font-heading font-bold">
            Welcome to Free Invoice Maker
          </DialogTitle>
          <DialogDescription className="text-center text-base pt-2">
            Create professional invoices in seconds. No account required to start.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
            <div className="bg-white rounded-full p-1 border border-border mt-0.5">
              <span className="font-bold text-xs w-5 h-5 flex items-center justify-center">1</span>
            </div>
            <div>
              <h4 className="font-medium text-sm">Fill in the details</h4>
              <p className="text-sm text-muted-foreground">Add your business info, client details, and line items.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
            <div className="bg-white rounded-full p-1 border border-border mt-0.5">
              <span className="font-bold text-xs w-5 h-5 flex items-center justify-center">2</span>
            </div>
            <div>
              <h4 className="font-medium text-sm">Preview your invoice</h4>
              <p className="text-sm text-muted-foreground">See exactly what your client will receive in real-time.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
            <div className="bg-white rounded-full p-1 border border-border mt-0.5">
              <span className="font-bold text-xs w-5 h-5 flex items-center justify-center">3</span>
            </div>
            <div>
              <h4 className="font-medium text-sm">Send or Download</h4>
              <p className="text-sm text-muted-foreground">Send it directly via email or download as PDF.</p>
            </div>
          </div>
        </div>

        <DialogFooter className="sm:justify-center">
          <Button onClick={handleStart} size="lg" className="w-full sm:w-auto font-semibold">
            Create Your Invoice <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
