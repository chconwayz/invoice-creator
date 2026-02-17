import { create } from 'zustand';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  date: Date;
  dueDate: Date;
  fromName: string;
  fromEmail: string;
  fromAddress: string;
  toName: string;
  toEmail: string;
  toAddress: string;
  items: InvoiceItem[];
  notes: string;
  currency: string;
  taxRate: number;
  logoUrl?: string;
}

interface InvoiceStore {
  invoice: InvoiceData;
  updateInvoice: (data: Partial<InvoiceData>) => void;
  addItem: () => void;
  updateItem: (id: string, item: Partial<InvoiceItem>) => void;
  removeItem: (id: string) => void;
  reset: () => void;
}

const defaultInvoice: InvoiceData = {
  invoiceNumber: 'INV-001',
  date: new Date(),
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
  fromName: '',
  fromEmail: '',
  fromAddress: '',
  toName: '',
  toEmail: '',
  toAddress: '',
  items: [
    { id: '1', description: 'Web Development Services', quantity: 1, rate: 100 },
  ],
  notes: 'Thank you for your business!',
  currency: 'USD',
  taxRate: 0,
};

export const useInvoiceStore = create<InvoiceStore>((set) => ({
  invoice: defaultInvoice,
  updateInvoice: (data) =>
    set((state) => ({ invoice: { ...state.invoice, ...data } })),
  addItem: () =>
    set((state) => ({
      invoice: {
        ...state.invoice,
        items: [
          ...state.invoice.items,
          {
            id: Math.random().toString(36).substr(2, 9),
            description: '',
            quantity: 1,
            rate: 0,
          },
        ],
      },
    })),
  updateItem: (id, item) =>
    set((state) => ({
      invoice: {
        ...state.invoice,
        items: state.invoice.items.map((i) =>
          i.id === id ? { ...i, ...item } : i
        ),
      },
    })),
  removeItem: (id) =>
    set((state) => ({
      invoice: {
        ...state.invoice,
        items: state.invoice.items.filter((i) => i.id !== id),
      },
    })),
  reset: () => set({ invoice: defaultInvoice }),
}));
