export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
}

export interface Product {
  name: string;
  mrp: number;
  category: "Software" | "Hardware" | "Anti-theft" | "Consumables" | "Custom";
}

export interface CompanySettings {
  companyName: string;
  tagline: string;
  address: string;
  phoneSales: string;
  phoneService: string;
  whatsapp: string;
  email: string;
  web: string;
  logoBase64: string;
  lastReceiptNo: number;
}

export interface LineItem {
  id: string;
  itemName: string;
  category: string;
  mrp: number;
  discountPercent: number; // raw value
  discountType?: 'percent' | 'flat';
  unitPrice: number; // calculated: MRP * (1 - disc/100) or MRP - flat
  qty: number;
  total: number; // unitPrice * qty
}

export interface Receipt {
  receiptNo: string;
  date: string;
  time: string;
  customerName: string;
  phone: string;
  address: string;
  items: LineItem[];
  subtotal: number;
  taxPercent: number;
  overallDiscountPercent: number;
  overallDiscountType?: 'percent' | 'flat';
  grandTotal: number;
  paymentMethod: string;
  amountPaid: number;
  note: string;
  createdAt: number; // UTC timestamp
}

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyName: "BILLINGRECORD",
  tagline: "POS Software & Hardware Solutions",
  address: "39 Prottoy, Raynagor, Sylhet-3100, Bangladesh",
  phoneSales: "+880 96 43 17179",
  phoneService: "+880 96 43 217721",
  whatsapp: "01353 030304",
  email: "jsyl80@me.com",
  web: "billingrecord.com",
  logoBase64: "",
  lastReceiptNo: 1,
};

export const DEFAULT_PRODUCTS: Product[] = [
  // SOFTWARE PACKAGES
  { name: "BRPOS Standard Package (Setup)", mrp: 7000, category: "Software" },
  { name: "BRPOS Premium Package (Setup)", mrp: 10000, category: "Software" },
  { name: "BRPOS Enterprise Package (Setup)", mrp: 12000, category: "Software" },
  { name: "BRPOS Offline - Pharmacy/Grocery/Cloth", mrp: 15000, category: "Software" },
  { name: "BRPOS Offline - Electric/Hardware", mrp: 10000, category: "Software" },
  { name: "BRPOS Monthly - Standard", mrp: 800, category: "Software" },
  { name: "BRPOS Monthly - Premium", mrp: 1000, category: "Software" },
  { name: "BRPOS Monthly - Enterprise", mrp: 1500, category: "Software" },

  // POS HARDWARE
  { name: "Touch POS Terminal T6 (i5 7th Gen)", mrp: 85000, category: "Hardware" },
  { name: "Touch POS Terminal T6 (i5 3rd Gen)", mrp: 75000, category: "Hardware" },
  { name: "Touch POS Terminal P10 (i5 7th Gen)", mrp: 85000, category: "Hardware" },
  { name: "POS Printer (TPP-812W)", mrp: 9500, category: "Hardware" },
  { name: "POS Printer (TPP-809L)", mrp: 9500, category: "Hardware" },
  { name: "Barcode Scanner BSW-811", mrp: 9500, category: "Hardware" },
  { name: "Barcode Scanner BSW-800 (with Stand)", mrp: 7000, category: "Hardware" },
  { name: "Desktop Barcode Scanner BS-800", mrp: 9500, category: "Hardware" },
  { name: "Handheld Barcode Scanner BS-721", mrp: 7000, category: "Hardware" },
  { name: "Barcode Label Printer LP 503", mrp: 12500, category: "Hardware" },
  { name: "Weighing Scale RLS 1100", mrp: 45000, category: "Hardware" },
  { name: "Cash Drawer R-410", mrp: 6500, category: "Hardware" },
  { name: "Wireless Keyboard & Mouse X100", mrp: 2000, category: "Hardware" },

  // ANTI-THEFT
  { name: "AM Antenna (Pair)", mrp: 90000, category: "Anti-theft" },
  { name: "Soft Tag (per pc)", mrp: 2, category: "Anti-theft" },
  { name: "Hard Tag (per pc)", mrp: 12, category: "Anti-theft" },
  { name: "Hard Tag Remover", mrp: 7000, category: "Anti-theft" },
  { name: "Soft Tag Deactivator", mrp: 12000, category: "Anti-theft" },

  // CONSUMABLES
  { name: "Barcode Label with Ribbon (roll)", mrp: 400, category: "Consumables" },
  { name: "Weight Scale Sticker (roll)", mrp: 160, category: "Consumables" },
  { name: "POS Roll - Thermal (roll)", mrp: 60, category: "Consumables" },
  { name: "Premium Membership Card (per pc)", mrp: 50, category: "Consumables" },
];

export const DEFAULT_CUSTOMERS: Customer[] = [
  { id: "c-1", name: "Walk-in Customer", phone: "", address: "" },
  { id: "c-2", name: "Tanvir Rahman", phone: "01712000000", address: "39 Raynagor, Sylhet" },
  { id: "c-3", name: "Farah Jahan", phone: "01823111222", address: "Mirpur, Dhaka" },
  { id: "c-4", name: "Kazi Munir", phone: "01911444555", address: "GEC Circle, Chattogram" }
];

