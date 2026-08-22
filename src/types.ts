export type BillingCycle = 'monthly' | 'yearly' | 'one_time';
export type CustomerStatus = 'lead' | 'prospect' | 'active' | 'trial' | 'inactive' | 'suspended' | 'churned' | 'expired';
export type LeadStatus = 'new' | 'contacted' | 'demo_scheduled' | 'proposal_sent' | 'trial' | 'won' | 'lost';
export type SubscriptionStatus = 'active' | 'expiring_soon' | 'expired' | 'suspended' | 'cancelled';
export type RenewalStatus = 'pending' | 'contacted' | 'renewed' | 'overdue' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketStatus = 'open' | 'in_progress' | 'waiting' | 'resolved' | 'closed';
export type UserRole = 'owner' | 'admin' | 'sales' | 'support' | 'accounts';
export type Department = 'Sales' | 'Support' | 'Development' | 'Accounts' | 'Management' | 'Marketing';

export interface CompanySettings {
  companyName: string;
  tagline: string;
  address: string;
  phone: string;
  salesPhone?: string;
  servicePhone?: string;
  whatsapp?: string;
  email: string;
  website: string;
  currency: string;
  currencySymbol: string;
  taxId: string;
  defaultTaxPercent: number;
  logoUrl?: string;
  invoiceHeaderNote: string;
  invoiceFooterNote: string;
  termsAndConditions: string;
  bankDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    branchName: string;
    routingNumber: string;
    bkashMerchant: string;
    nagadMerchant: string;
  };
}

export interface Lead {
  id: string;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  source: string; // e.g., Website, Facebook Ad, Referral, Direct Call
  status: LeadStatus;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  estimatedValue: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  customerCode: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  companyName: string;
  businessCategory: string; // e.g. Restaurant, Supermarket, Pharmacy, Fashion, Electronics
  status: CustomerStatus;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  notes: string;
  createdAt: string;
  photoUrl?: string;
  packageName?: string;
  onuMac?: string;
  comments?: string;
  dueDays?: number; // e.g. positive for days remaining, negative for overdue days
}

export interface Business {
  id: string;
  customerId: string;
  customerName: string;
  businessName: string;
  category: string;
  branchCount: number;
  softwareStatus: 'active' | 'expired' | 'trial' | 'none';
  activeSubscriptionId?: string;
  address: string;
  createdAt: string;
}

export interface SoftwarePlan {
  id: string;
  name: string;
  code: string;
  billingCycle: BillingCycle;
  price: number;
  userLimit: number;
  branchLimit: number;
  features: string[];
  description: string;
  isPopular?: boolean;
  isActive: boolean;
}

export interface Subscription {
  id: string;
  subscriptionNo: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  businessId: string;
  businessName: string;
  planId: string;
  planName: string;
  billingCycle: BillingCycle;
  startDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  amount: number;
  discount: number;
  tax: number;
  netAmount: number;
  paidAmount: number;
  dueAmount: number;
  status: SubscriptionStatus;
  autoRenewal: boolean;
  notes: string;
  createdAt: string;
}

export interface RenewalNotice {
  id: string;
  subscriptionId: string;
  subscriptionNo: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  businessName: string;
  planName: string;
  expiryDate: string; // YYYY-MM-DD
  daysRemaining: number;
  amount: number;
  noticeSentDate?: string;
  status: RenewalStatus;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  notes: string;
}

export type CatalogCategory = 
  | 'Software Subscription' 
  | 'Setup & Installation' 
  | 'Offline Package' 
  | 'POS Hardware' 
  | 'Anti-theft Security' 
  | 'Service & Maintenance' 
  | 'Custom Item';

export interface CatalogItem {
  id: string;
  name: string;
  code: string;
  category: CatalogCategory;
  brand?: string;
  model?: string;
  unit: string;
  unitPrice: number;
  setupFee?: number;
  warranty?: string;
  specifications?: string;
  description: string;
  isActive: boolean;
}

export interface InvoiceLineItem {
  id: string;
  catalogItemId?: string;
  planId?: string;
  itemName: string;
  category: CatalogCategory | string;
  brand?: string;
  model?: string;
  specifications?: string;
  warranty?: string;
  unit?: string;
  mrp: number;
  unitPrice: number;
  qty: number;
  discountPercent?: number;
  discountAmount?: number;
  taxPercent?: number;
  taxAmount?: number;
  total: number;
  subscriptionStartDate?: string;
  subscriptionEndDate?: string;
  billingCycle?: string;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  date: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  companyName?: string;
  businessId?: string;
  businessName?: string;
  subscriptionId?: string;
  items: InvoiceLineItem[];
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  discountType: 'percent' | 'flat';
  discountValue: number;
  discountAmount: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: PaymentStatus;
  status?: 'draft' | 'issued' | 'cancelled';
  paymentMethod: string;
  notes: string;
  termsAndConditions?: string;
  createdAt: string | number;
  createdByName?: string;
}

export interface Payment {
  id: string;
  paymentNo: string;
  invoiceId: string;
  invoiceNo: string;
  customerId: string;
  customerName: string;
  amount: number;
  paymentDate: string; // YYYY-MM-DD
  paymentMethod: string;
  referenceNo: string;
  recordedBy?: string;
  notes?: string;
  createdAt: string;
}

export interface FollowUp {
  id: string;
  entityType: 'lead' | 'customer' | 'renewal';
  entityId: string;
  entityName: string;
  employeeId: string;
  employeeName: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string;
  type: 'call' | 'meeting' | 'demo' | 'email' | 'whatsapp';
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed' | 'cancelled';
  notes: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNo: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  businessName: string;
  subject: string;
  description: string;
  category: 'installation' | 'bug' | 'feature_request' | 'training' | 'billing' | 'printer_hardware' | 'other';
  priority: TicketPriority;
  status: TicketStatus;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  designation: string;
  department: Department;
  phone: string;
  email: string;
  joiningDate: string;
  salary: number;
  status: 'active' | 'inactive';
  photoUrl?: string;
  address?: string;
  village?: string;
  nid?: string;
}

export interface SalaryRecord {
  id: string;
  trnDate: string; // YYYY-MM-DD
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  employeeEmail?: string;
  employeePhone?: string;
  category: string; // e.g., 'Regular Salary', 'Advance Salary', 'Performance Bonus'
  paymentType: string; // e.g., 'Bank Transfer', 'bKash', 'Cash', 'Nagad'
  description: string; // e.g., 'August 2026' or disbursement notes
  baseSalary: number;
  advanceSalaryDeduction: number;
  bonusAmount: number;
  amount: number; // Disbursed net total
  nextMonthSalary?: number;
  recordedBy?: string;
  createdAt: string;
}

export interface Team {
  id: string;
  name: Department;
  leadEmployeeId: string;
  leadEmployeeName: string;
  memberCount: number;
  description: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  employeeId?: string;
  status: 'active' | 'inactive';
  lastLogin: string;
}

export interface Expense {
  id: string;
  expenseNo: string;
  title: string;
  category: string;
  amount: number;
  date: string; // YYYY-MM-DD
  paidVia?: string;
  paymentMethod?: string;
  vendor?: string;
  notes?: string;
  recordedBy?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  userId?: string;
  userName?: string;
  performedByName?: string;
  userRole?: UserRole;
  action: string;
  module?: string;
  entityType?: string;
  details: string;
}
