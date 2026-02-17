import { useState, useEffect } from 'react';
import { useInvoiceStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Plus, Trash2, Calendar as CalendarIcon, ArrowDown, Check } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { LogoUploader } from './LogoUploader';
import { motion, AnimatePresence } from 'framer-motion';

interface InvoiceEditorProps {
  tourActive: boolean;
  currentStep: number;
  onNextStep: () => void;
  onSkipTour: () => void;
  onSend: () => void;
  onSendTest: () => void;
}

export function InvoiceEditor({ tourActive, currentStep, onNextStep, onSkipTour, onSend, onSendTest }: InvoiceEditorProps) {
  const { invoice, updateInvoice, addItem, updateItem, removeItem } = useInvoiceStore();
  
  // Local state for date pickers
  const [dateOpen, setDateOpen] = useState(false);
  const [dueDateOpen, setDueDateOpen] = useState(false);

  // Helper to determine if a section is active during tour
  const isSectionActive = (stepIndex: number) => {
    if (!tourActive) return false;
    return currentStep === stepIndex;
  };

  // Helper to determine if a section is inactive (dimmed) during tour
  const isSectionInactive = (stepIndex: number) => {
    if (!tourActive) return false;
    return currentStep !== stepIndex;
  };

  const sectionClasses = (stepIndex: number) => cn(
    "border-none shadow-sm transition-all duration-500",
    isSectionActive(stepIndex) ? "ring-2 ring-primary ring-offset-2 z-10 scale-[1.02] bg-white" : "bg-white/50 backdrop-blur-sm",
    isSectionInactive(stepIndex) && "opacity-40 grayscale-[0.5] blur-[1px] pointer-events-none"
  );

  // Scroll active section into view
  useEffect(() => {
    if (tourActive) {
      const activeElement = document.getElementById(`tour-step-${currentStep}`);
      if (activeElement) {
        activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentStep, tourActive]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 relative">
      
      {/* Step 1: Invoice Details */}
      <Card id="tour-step-0" className={sectionClasses(0)}>
        <CardHeader>
          <CardTitle className="text-xl font-heading text-primary">Invoice Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="order-2 md:order-1 space-y-4">
               <div className="space-y-2">
                <Label htmlFor="invoiceNumber">Invoice Number</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">#</span>
                  <Input
                    id="invoiceNumber"
                    value={invoice.invoiceNumber}
                    onChange={(e) => updateInvoice({ invoiceNumber: e.target.value })}
                    className="pl-7 font-mono"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Date</Label>
                <Popover open={dateOpen} onOpenChange={setDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !invoice.date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {invoice.date ? format(invoice.date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={invoice.date}
                      onSelect={(date) => {
                        updateInvoice({ date: date || new Date() });
                        setDateOpen(false);
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

               <div className="space-y-2">
                <Label>Due Date</Label>
                 <Popover open={dueDateOpen} onOpenChange={setDueDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !invoice.dueDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {invoice.dueDate ? format(invoice.dueDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={invoice.dueDate}
                      onSelect={(date) => {
                        updateInvoice({ dueDate: date || new Date() });
                        setDueDateOpen(false);
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="order-1 md:order-2">
              <LogoUploader />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Step 2: From Details */}
        <Card id="tour-step-1" className={sectionClasses(1)}>
          <CardHeader>
            <CardTitle className="text-lg font-heading text-primary">From (You)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="fromName">Business Name</Label>
              <Input
                id="fromName"
                placeholder="Your Business Name"
                value={invoice.fromName}
                onChange={(e) => updateInvoice({ fromName: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="fromEmail">Email</Label>
              <Input
                id="fromEmail"
                type="email"
                placeholder="you@example.com"
                value={invoice.fromEmail}
                onChange={(e) => updateInvoice({ fromEmail: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="fromAddress">Address</Label>
              <Textarea
                id="fromAddress"
                placeholder="123 Business St, City, Country"
                value={invoice.fromAddress}
                onChange={(e) => updateInvoice({ fromAddress: e.target.value })}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Step 3: Client Details */}
        <Card id="tour-step-2" className={sectionClasses(2)}>
          <CardHeader>
            <CardTitle className="text-lg font-heading text-primary">To (Client)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="toName">Client Name</Label>
              <Input
                id="toName"
                placeholder="Client Business Name"
                value={invoice.toName}
                onChange={(e) => updateInvoice({ toName: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="toEmail">Email</Label>
              <Input
                id="toEmail"
                type="email"
                placeholder="client@example.com"
                value={invoice.toEmail}
                onChange={(e) => updateInvoice({ toEmail: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="toAddress">Address</Label>
              <Textarea
                id="toAddress"
                placeholder="456 Client Rd, City, Country"
                value={invoice.toAddress}
                onChange={(e) => updateInvoice({ toAddress: e.target.value })}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Step 4: Items */}
      <Card id="tour-step-3" className={sectionClasses(3)}>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-heading text-primary">Items</CardTitle>
          <Button onClick={addItem} size="sm" variant="outline" className="gap-2">
            <Plus className="h-4 w-4" /> Add Item
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {invoice.items.map((item, index) => (
            <div key={item.id} className="grid grid-cols-12 gap-2 items-end animate-in fade-in slide-in-from-left-2 duration-300" style={{ animationDelay: `${index * 50}ms` }}>
              <div className="col-span-12 md:col-span-6 space-y-1">
                <Label className="md:hidden">Description</Label>
                <Input
                  placeholder="Item description"
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                />
              </div>
              <div className="col-span-4 md:col-span-2 space-y-1">
                <Label className="md:hidden">Qty</Label>
                <Input
                  type="number"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) })}
                />
              </div>
              <div className="col-span-4 md:col-span-3 space-y-1">
                <Label className="md:hidden">Rate</Label>
                <Input
                  type="number"
                  placeholder="Rate"
                  value={item.rate}
                  onChange={(e) => updateItem(item.id, { rate: Number(e.target.value) })}
                />
              </div>
              <div className="col-span-4 md:col-span-1 flex justify-end pb-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => removeItem(item.id)}
                  disabled={invoice.items.length === 1}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Step 5: Additional Details */}
      <Card id="tour-step-4" className={sectionClasses(4)}>
        <CardHeader>
          <CardTitle className="text-lg font-heading text-primary">Additional Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="notes">Notes / Terms</Label>
              <Textarea
                id="notes"
                placeholder="Payment terms, bank details, etc."
                value={invoice.notes}
                onChange={(e) => updateInvoice({ notes: e.target.value })}
                rows={4}
              />
            </div>
            <div className="space-y-4">
               <div className="space-y-2">
                <Label htmlFor="taxRate">Tax Rate (%)</Label>
                <Input
                  id="taxRate"
                  type="number"
                  value={invoice.taxRate}
                  onChange={(e) => updateInvoice({ taxRate: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <select
                  id="currency"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={invoice.currency}
                  onChange={(e) => updateInvoice({ currency: e.target.value })}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="CAD">CAD ($)</option>
                  <option value="AUD">AUD ($)</option>
                </select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4 pt-4">
        <Button 
          size="lg" 
          className="w-full text-lg h-14 font-bold shadow-lg shadow-primary/20"
          onClick={onSend}
        >
          Send Invoice
        </Button>
        <button 
          onClick={onSendTest}
          className="text-sm text-muted-foreground hover:text-primary underline decoration-dotted underline-offset-4 text-center"
        >
          Send test invoice
        </button>
      </div>

      {/* Floating Tour Controls */}
      <AnimatePresence>
        {tourActive && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-0 right-0 z-50 flex justify-center pointer-events-none"
          >
            <div className="bg-foreground text-background rounded-full px-6 py-3 shadow-xl flex items-center gap-4 pointer-events-auto">
              <div className="text-sm font-medium">
                Step {currentStep + 1} of 5
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={onSkipTour} className="text-background/70 hover:text-background hover:bg-white/10 h-8">
                  Skip
                </Button>
                <Button size="sm" onClick={onNextStep} className="bg-primary text-primary-foreground hover:bg-primary/90 h-8">
                  {currentStep === 4 ? "Finish" : "Next"} <ArrowDown className="ml-2 w-3 h-3" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
