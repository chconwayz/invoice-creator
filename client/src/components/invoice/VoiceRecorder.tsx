import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, X, Loader2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInvoiceStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

export function VoiceRecorder() {
  const [isOpen, setIsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { updateInvoice, addItem } = useInvoiceStore();
  const { toast } = useToast();

  const startRecording = () => {
    setIsRecording(true);
    // Simulate recording duration
    setTimeout(() => {
      stopRecording();
    }, 3000);
  };

  const stopRecording = () => {
    setIsRecording(false);
    setIsProcessing(true);
    
    // Simulate AI processing
    setTimeout(() => {
      setIsProcessing(false);
      setIsOpen(false);
      
      // Mock AI result
      updateInvoice({
        toName: "Acme Corp",
        toEmail: "billing@acme.com",
        items: [
          { id: Math.random().toString(), description: "Consulting Services - May", quantity: 10, rate: 150 },
          { id: Math.random().toString(), description: "Server Setup", quantity: 1, rate: 500 }
        ],
        notes: "Payment due within 14 days."
      });
      
      toast({
        title: "Invoice Generated from Voice",
        description: "AI parsed your voice command and filled the invoice.",
      });
    }, 2000);
  };

  return (
    <>
      {/* Floating Action Button - Mobile Only */}
      <div className="fixed bottom-6 right-6 z-40 md:hidden">
        <Button 
          size="icon" 
          className="h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground"
          onClick={() => setIsOpen(true)}
        >
          <Mic className="h-6 w-6" />
        </Button>
      </div>

      {/* Full Screen Voice Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 md:hidden"
          >
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-4 right-4"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-6 w-6" />
            </Button>

            <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm text-center space-y-8">
              <div className="space-y-2">
                <h2 className="text-2xl font-heading font-bold">
                  {isProcessing ? "Processing..." : isRecording ? "Listening..." : "Tap to Speak"}
                </h2>
                <p className="text-muted-foreground">
                  {isProcessing 
                    ? "AI is extracting invoice details..." 
                    : isRecording 
                      ? "Describe the invoice (e.g., 'Bill Acme Corp $500 for web design')" 
                      : "Tap the mic to create an invoice with your voice."}
                </p>
              </div>

              {/* Visualizer / Button */}
              <div className="relative">
                {isRecording && (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="absolute inset-0 bg-primary/20 rounded-full"
                  />
                )}
                {isProcessing && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="absolute inset-0 border-4 border-primary/30 border-t-primary rounded-full"
                  />
                )}
                
                <Button
                  size="icon"
                  className={`h-24 w-24 rounded-full shadow-xl transition-all ${
                    isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-primary hover:bg-primary/90'
                  }`}
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <Loader2 className="h-8 w-8 animate-spin" />
                  ) : isRecording ? (
                    <div className="h-8 w-8 bg-white rounded-sm" /> // Stop icon
                  ) : (
                    <Mic className="h-8 w-8" />
                  )}
                </Button>
              </div>

              {isRecording && (
                 <div className="flex gap-1 h-8 items-center justify-center">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <motion.div
                        key={i}
                        className="w-1 bg-primary rounded-full"
                        animate={{ height: [10, 24, 10] }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 0.5, 
                          delay: i * 0.1,
                          repeatType: "reverse" 
                        }}
                      />
                    ))}
                 </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
