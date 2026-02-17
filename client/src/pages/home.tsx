import { InvoiceEditor } from '@/components/invoice/InvoiceEditor';
import { InvoicePreview } from '@/components/invoice/InvoicePreview';
import { WelcomeModal } from '@/components/onboarding/WelcomeModal';
import { SignupModal } from '@/components/onboarding/SignupModal';
import { ConfirmTestEmailModal } from '@/components/invoice/ConfirmTestEmailModal';
import { VoiceRecorder } from '@/components/invoice/VoiceRecorder';
import { Button } from '@/components/ui/button';
import { Send, Eye, Download, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useToast } from "@/hooks/use-toast";
import Cookies from 'js-cookie';
import { useInvoiceStore } from '@/lib/store';
import { useAuthStore, logoutUser, saveInvoice } from '@/lib/auth';
import { format } from 'date-fns';

export default function Home() {
  const [signupOpen, setSignupOpen] = useState(false);
  const [confirmTestOpen, setConfirmTestOpen] = useState(false);
  const [isTestMode, setIsTestMode] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  
  // Tour State
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  const { toast } = useToast();
  const { invoice } = useInvoiceStore();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    toast({ title: "Logged out", description: "You've been logged out successfully." });
  };

  const handleSaveAndSend = async () => {
    try {
      const invoiceData = {
        invoiceNumber: invoice.invoiceNumber,
        date: invoice.date ? format(invoice.date, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
        dueDate: invoice.dueDate ? format(invoice.dueDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
        fromName: invoice.fromName,
        fromEmail: invoice.fromEmail,
        fromAddress: invoice.fromAddress,
        toName: invoice.toName,
        toEmail: invoice.toEmail,
        toAddress: invoice.toAddress,
        items: invoice.items,
        notes: invoice.notes,
        currency: invoice.currency,
        taxRate: invoice.taxRate,
        logoUrl: invoice.logoUrl || null,
        status: 'sent',
      };
      await saveInvoice(invoiceData);
      toast({ title: "Invoice Saved & Sent!", description: "Your invoice has been saved to your account." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleStartTour = () => {
    setTourActive(true);
    setTourStep(0);
  };

  const handleNextStep = () => {
    if (tourStep < 4) {
      setTourStep(tourStep + 1);
    } else {
      setTourActive(false);
      toast({
        title: "Tour Completed!",
        description: "You're ready to create your invoice.",
      });
    }
  };

  const handleSkipTour = () => {
    setTourActive(false);
  };

  const handleSendClick = (testMode: boolean) => {
    setIsTestMode(testMode);
    
    if (testMode) {
      const count = Number(Cookies.get('test_invoice_count') || 0);
      if (count >= 3 && !user) {
        setLimitReached(true);
        setSignupOpen(true);
        return;
      }
      
      setConfirmTestOpen(true);
    } else {
      if (user) {
        handleSaveAndSend();
      } else {
        setLimitReached(false);
        setSignupOpen(true);
      }
    }
  };

  const processTestSend = () => {
    const count = Number(Cookies.get('test_invoice_count') || 0);
    
    // Increment and allow sending
    Cookies.set('test_invoice_count', (count + 1).toString(), { expires: 365 });
    const remaining = 2 - count;
    
    toast({
      title: "Test Invoice Sent!",
      description: `Check your email. You have ${remaining} free test invoice${remaining !== 1 ? 's' : ''} remaining.`,
      duration: 5000,
    });
  };

  const handleDownload = () => {
    toast({
      title: "Downloading...",
      description: "Your invoice PDF is being generated.",
    });
    // In a real app, this would trigger a PDF generation
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <WelcomeModal onStartTour={handleStartTour} />
      <SignupModal 
        open={signupOpen} 
        onOpenChange={setSignupOpen} 
        isTestMode={isTestMode}
        limitReached={limitReached}
      />
      <ConfirmTestEmailModal 
        open={confirmTestOpen} 
        onOpenChange={setConfirmTestOpen} 
        onConfirm={processTestSend}
        email={invoice.toEmail}
      />
      <VoiceRecorder />

      {/* Navbar */}
      <header className="sticky top-0 z-30 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold font-heading text-lg">
              I
            </div>
            <span className="font-bold font-heading text-xl tracking-tight hidden sm:inline-block">InvoiceMaker</span>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            {user && (
              <span className="text-sm text-muted-foreground hidden md:inline" data-testid="text-user-email">{user.email}</span>
            )}
            {user ? (
              <Button variant="ghost" size="sm" onClick={handleLogout} data-testid="button-logout">
                <LogOut className="w-4 h-4 mr-2" /> Log out
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={() => handleSendClick(true)} className="hidden sm:flex" data-testid="button-send-test">
                <Eye className="w-4 h-4 mr-2" /> Send Test Invoice
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={handleDownload} className="flex sm:hidden">
              <Download className="w-4 h-4" />
            </Button>
            <Button onClick={() => handleSendClick(false)} size="sm" className="font-semibold shadow-lg shadow-primary/20" data-testid="button-send-invoice">
              <Send className="w-4 h-4 mr-2" /> SEND INVOICE
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Editor Side */}
          <div className="space-y-6">
            <div className="flex items-center justify-between lg:hidden mb-4">
              <h2 className="text-xl font-heading font-semibold">Edit Details</h2>
            </div>
            
            <InvoiceEditor 
              tourActive={tourActive}
              currentStep={tourStep}
              onNextStep={handleNextStep}
              onSkipTour={handleSkipTour}
              onSend={() => handleSendClick(false)}
              onSendTest={() => handleSendClick(true)}
            />
            
            {/* Mobile-only action area - Removed as it's now inside the editor */}
            {/* <div className="lg:hidden pt-8 pb-4">
               <Button variant="outline" className="w-full mb-4" onClick={() => handleSendClick(true)}>
                Send Test Invoice
              </Button>
            </div> */}
          </div>

          {/* Preview Side */}
          <div className="lg:sticky lg:top-24">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-heading font-semibold text-muted-foreground hidden lg:block">Live Preview</h2>
              <Button variant="outline" size="sm" onClick={handleDownload} className="hidden lg:flex">
                <Download className="w-4 h-4 mr-2" /> Download PDF
              </Button>
            </div>
            
            <div className="relative">
              {/* Shadow effect behind the invoice */}
              <div className="absolute -inset-1 bg-gradient-to-b from-primary/5 to-transparent rounded-xl blur-xl" />
              <InvoicePreview />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
