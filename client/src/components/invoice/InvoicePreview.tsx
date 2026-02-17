import { useInvoiceStore, InvoiceItem } from '@/lib/store';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export function InvoicePreview() {
  const { invoice } = useInvoiceStore();

  const calculateSubtotal = (items: InvoiceItem[]) => {
    return items.reduce((acc, item) => acc + item.quantity * item.rate, 0);
  };

  const subtotal = calculateSubtotal(invoice.items);
  const taxAmount = subtotal * (invoice.taxRate / 100);
  const total = subtotal + taxAmount;

  const currencySymbol = (currency: string) => {
    switch (currency) {
      case 'EUR': return '€';
      case 'GBP': return '£';
      case 'USD': default: return '$';
    }
  };

  const symbol = currencySymbol(invoice.currency);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white rounded-lg shadow-xl overflow-hidden min-h-[800px] flex flex-col font-sans relative print:shadow-none print:rounded-none"
    >
      {/* Decorative top bar */}
      <div className="h-3 bg-primary w-full" />
      
      <div className="p-8 md:p-12 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-start mb-12">
          <div>
            <h1 className="text-4xl font-bold font-heading text-foreground tracking-tight mb-2">INVOICE</h1>
            <p className="text-muted-foreground font-medium text-lg">#{invoice.invoiceNumber || 'INV-001'}</p>
          </div>
          <div className="text-right flex flex-col items-end">
             {invoice.logoUrl && (
              <div className="mb-4 h-16 w-32 relative">
                <img src={invoice.logoUrl} alt="Logo" className="w-full h-full object-contain object-right" />
              </div>
            )}
            <h2 className="font-bold text-xl text-primary mb-1">{invoice.fromName || 'Your Business Name'}</h2>
            <div className="text-muted-foreground text-sm whitespace-pre-wrap max-w-[200px] ml-auto">
              {invoice.fromAddress || 'Your Address'}
            </div>
            <div className="text-muted-foreground text-sm mt-1">{invoice.fromEmail}</div>
          </div>
        </div>

        {/* Client Info & Dates */}
        <div className="flex flex-col md:flex-row justify-between mb-12 gap-8">
          <div>
            <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-3">Bill To</h3>
            <div className="font-semibold text-lg text-foreground mb-1">{invoice.toName || 'Client Name'}</div>
            <div className="text-muted-foreground text-sm whitespace-pre-wrap max-w-[250px]">
              {invoice.toAddress || 'Client Address'}
            </div>
            <div className="text-muted-foreground text-sm mt-1">{invoice.toEmail}</div>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-right">
            <div>
              <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-1">Invoice Date</h3>
              <p className="font-medium text-foreground">{invoice.date ? format(invoice.date, 'MMM dd, yyyy') : '-'}</p>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-1">Due Date</h3>
              <p className="font-medium text-foreground">{invoice.dueDate ? format(invoice.dueDate, 'MMM dd, yyyy') : '-'}</p>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8">
          <div className="grid grid-cols-12 gap-4 border-b-2 border-primary/10 pb-3 mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <div className="col-span-6">Description</div>
            <div className="col-span-2 text-right">Qty</div>
            <div className="col-span-2 text-right">Rate</div>
            <div className="col-span-2 text-right">Amount</div>
          </div>
          
          <div className="space-y-4">
            {invoice.items.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-4 py-2 border-b border-border/50 text-sm last:border-0">
                <div className="col-span-6 font-medium text-foreground">{item.description || 'Item Description'}</div>
                <div className="col-span-2 text-right text-muted-foreground">{item.quantity}</div>
                <div className="col-span-2 text-right text-muted-foreground">{symbol}{item.rate.toFixed(2)}</div>
                <div className="col-span-2 text-right font-semibold text-foreground">
                  {symbol}{(item.quantity * item.rate).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="flex justify-end mt-auto mb-12">
          <div className="w-full max-w-xs space-y-3">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Subtotal</span>
              <span className="font-medium text-foreground">{symbol}{subtotal.toFixed(2)}</span>
            </div>
            {invoice.taxRate > 0 && (
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Tax ({invoice.taxRate}%)</span>
                <span className="font-medium text-foreground">{symbol}{taxAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="h-px bg-border my-2" />
            <div className="flex justify-between items-baseline">
              <span className="text-lg font-bold text-primary">Total</span>
              <span className="text-2xl font-bold text-foreground">{symbol}{total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer / Notes */}
        {(invoice.notes) && (
          <div className="mt-8 pt-8 border-t border-border/50">
            <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-2">Notes & Terms</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{invoice.notes}</p>
          </div>
        )}
      </div>
      
      {/* Decorative bottom */}
      <div className="h-2 bg-gradient-to-r from-primary/80 to-primary/40 w-full" />
    </motion.div>
  );
}
