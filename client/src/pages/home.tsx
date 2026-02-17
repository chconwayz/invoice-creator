import { InvoiceEditor } from '@/components/invoice/InvoiceEditor';
import { InvoicePreview } from '@/components/invoice/InvoicePreview';
import { WelcomeModal } from '@/components/onboarding/WelcomeModal';
import { SignupModal } from '@/components/onboarding/SignupModal';
import { Button } from '@/components/ui/button';
import { Send, Eye, Download } from 'lucide-react';
import { useState } from 'react';
import { useToast } from "@/hooks/use-toast";
import Cookies from 'js-cookie';

export default function Home() {
  const [signupOpen, setSignupOpen] = useState(false);
  const [isTestMode, setIsTestMode] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  const { toast } = useToast();

  const handleSend = (testMode: boolean) => {
    setIsTestMode(testMode);
    
    if (testMode) {
      const count = Number(Cookies.get('test_invoice_count') || 0);
      
      if (count < 3) {
        // Increment and allow sending without signup
        Cookies.set('test_invoice_count', (count + 1).toString(), { expires: 365 });
        const remaining = 2 - count;
        
        toast({
          title: "Test Invoice Sent!",
          description: `Check your email. You have ${remaining} free test invoice${remaining !== 1 ? 's' : ''} remaining.`,
          duration: 5000,
        });
        
        // Don't open signup modal for free test invoices
        return;
      } else {
        // Limit reached, force signup
        setLimitReached(true);
        setSignupOpen(true);
      }
    } else {
      // Normal send always requires signup
      setLimitReached(false);
      setSignupOpen(true);
    }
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
      <WelcomeModal />
      <SignupModal 
        open={signupOpen} 
        onOpenChange={setSignupOpen} 
        isTestMode={isTestMode}
        limitReached={limitReached}
      />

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
            <Button variant="outline" size="sm" onClick={() => handleSend(true)} className="hidden sm:flex">
              <Eye className="w-4 h-4 mr-2" /> Send Test Invoice
            </Button>
             <Button variant="ghost" size="sm" onClick={handleDownload} className="flex sm:hidden">
              <Download className="w-4 h-4" />
            </Button>
            <Button onClick={() => handleSend(false)} size="sm" className="font-semibold shadow-lg shadow-primary/20">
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
            
            <InvoiceEditor />
            
            {/* Mobile-only action area */}
            <div className="lg:hidden pt-8 pb-4">
               <Button variant="outline" className="w-full mb-4" onClick={() => handleSend(true)}>
                Send Test Invoice
              </Button>
            </div>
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
