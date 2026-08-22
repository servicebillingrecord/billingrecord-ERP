import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import GlobalSearchModal from './components/GlobalSearchModal';
import DashboardView from './components/DashboardView';
import CrmView from './components/CrmView';
import CustomerManagementView from './components/CustomerManagementView';
import BusinessManagementView from './components/BusinessManagementView';
import PlanManagementView from './components/PlanManagementView';
import SubscriptionView from './components/SubscriptionView';
import RenewalView from './components/RenewalView';
import InvoiceView from './components/InvoiceView';
import PaymentView from './components/PaymentView';
import SupportView from './components/SupportView';
import TeamView from './components/TeamView';
import SalaryView from './components/SalaryView';
import FinanceView from './components/FinanceView';
import ReportsView from './components/ReportsView';
import ActivityLogView from './components/ActivityLogView';
import SettingsView from './components/SettingsView';

import { 
  INITIAL_COMPANY_SETTINGS, 
  INITIAL_SOFTWARE_PLANS, 
  INITIAL_PRODUCT_CATALOG,
  INITIAL_EMPLOYEES, 
  INITIAL_SALARY_RECORDS,
  INITIAL_LEADS, 
  INITIAL_CUSTOMERS, 
  INITIAL_BUSINESSES, 
  INITIAL_SUBSCRIPTIONS, 
  INITIAL_INVOICES, 
  INITIAL_PAYMENTS, 
  INITIAL_TICKETS, 
  INITIAL_EXPENSES, 
  INITIAL_ACTIVITY_LOGS 
} from './data/initialData';

import { 
  CompanySettings, SoftwarePlan, CatalogItem, Employee, SalaryRecord, Lead, Customer, Business, 
  Subscription, Invoice, Payment, SupportTicket, Expense, ActivityLog,
  LeadStatus, TicketStatus 
} from './types';
import { getDaysRemaining } from './utils/dateUtils';

import { Search, Command, RefreshCw, Menu, PanelLeft } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Persistent State
  const [settings, setSettings] = useState<CompanySettings>(() => {
    const saved = localStorage.getItem('billingrecord_settings');
    if (!saved) return INITIAL_COMPANY_SETTINGS;
    try {
      const parsed = JSON.parse(saved);
      return {
        ...INITIAL_COMPANY_SETTINGS,
        ...parsed,
        bankDetails: {
          ...INITIAL_COMPANY_SETTINGS.bankDetails,
          ...(parsed.bankDetails || {})
        }
      };
    } catch {
      return INITIAL_COMPANY_SETTINGS;
    }
  });

  const [plans, setPlans] = useState<SoftwarePlan[]>(() => {
    const saved = localStorage.getItem('billingrecord_plans');
    return saved ? JSON.parse(saved) : INITIAL_SOFTWARE_PLANS;
  });

  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(() => {
    const saved = localStorage.getItem('billingrecord_catalog');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCT_CATALOG;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('billingrecord_employees');
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES;
  });

  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem('billingrecord_leads');
    return saved ? JSON.parse(saved) : INITIAL_LEADS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('billingrecord_customers');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [businesses, setBusinesses] = useState<Business[]>(() => {
    const saved = localStorage.getItem('billingrecord_businesses');
    return saved ? JSON.parse(saved) : INITIAL_BUSINESSES;
  });

  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    const saved = localStorage.getItem('billingrecord_subscriptions');
    return saved ? JSON.parse(saved) : INITIAL_SUBSCRIPTIONS;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('billingrecord_invoices');
    return saved ? JSON.parse(saved) : INITIAL_INVOICES;
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem('billingrecord_payments');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
  });

  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem('billingrecord_tickets');
    return saved ? JSON.parse(saved) : INITIAL_TICKETS;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('billingrecord_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [salaries, setSalaries] = useState<SalaryRecord[]>(() => {
    const saved = localStorage.getItem('billingrecord_salaries');
    return saved ? JSON.parse(saved) : INITIAL_SALARY_RECORDS;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('billingrecord_logs');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITY_LOGS;
  });

  // LocalStorage Persistence Handlers
  useEffect(() => { localStorage.setItem('billingrecord_settings', JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem('billingrecord_plans', JSON.stringify(plans)); }, [plans]);
  useEffect(() => { localStorage.setItem('billingrecord_catalog', JSON.stringify(catalogItems)); }, [catalogItems]);
  useEffect(() => { localStorage.setItem('billingrecord_employees', JSON.stringify(employees)); }, [employees]);
  useEffect(() => { localStorage.setItem('billingrecord_salaries', JSON.stringify(salaries)); }, [salaries]);
  useEffect(() => { localStorage.setItem('billingrecord_leads', JSON.stringify(leads)); }, [leads]);
  useEffect(() => { localStorage.setItem('billingrecord_customers', JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem('billingrecord_businesses', JSON.stringify(businesses)); }, [businesses]);
  useEffect(() => { localStorage.setItem('billingrecord_subscriptions', JSON.stringify(subscriptions)); }, [subscriptions]);
  useEffect(() => { localStorage.setItem('billingrecord_invoices', JSON.stringify(invoices)); }, [invoices]);
  useEffect(() => { localStorage.setItem('billingrecord_payments', JSON.stringify(payments)); }, [payments]);
  useEffect(() => { localStorage.setItem('billingrecord_tickets', JSON.stringify(tickets)); }, [tickets]);
  useEffect(() => { localStorage.setItem('billingrecord_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('billingrecord_logs', JSON.stringify(activityLogs)); }, [activityLogs]);

  // Global Keyboard listener for Cmd+K / Ctrl+K search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Logger helper
  const logAction = (action: string, entityType: string, details: string) => {
    const newLog: ActivityLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      action,
      entityType,
      details,
      performedByName: 'Admin User',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  // State Handler Actions
  const handleAddLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newLead: Lead = {
      ...leadData,
      id: `lead_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setLeads(prev => [newLead, ...prev]);
    logAction('Create Lead', 'CRM', `Added new sales lead: ${leadData.businessName} (${leadData.name})`);
  };

  const handleUpdateLeadStatus = (id: string, status: LeadStatus) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status, updatedAt: new Date().toISOString().split('T')[0] } : l));
    logAction('Update Lead Stage', 'CRM', `Updated lead status to ${status}`);
  };

  const handleConvertLeadToCustomer = (lead: Lead) => {
    const customerCode = `CUST-${Math.floor(100 + Math.random() * 900)}`;
    const newCustomer: Customer = {
      id: `cust_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      customerCode,
      name: lead.name,
      companyName: lead.businessName,
      phone: lead.phone,
      email: lead.email,
      address: 'Shop Location',
      businessCategory: 'Supermarket & Grocery',
      status: 'active',
      assignedEmployeeId: lead.assignedEmployeeId,
      assignedEmployeeName: lead.assignedEmployeeName,
      notes: `Converted from sales lead (${lead.source}).`,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setCustomers(prev => [newCustomer, ...prev]);
    handleUpdateLeadStatus(lead.id, 'won');
    logAction('Convert Lead', 'Customer', `Converted lead ${lead.businessName} to Customer ${customerCode}`);
    setActiveTab('customers');
  };

  const handleAddCustomer = (custData: Omit<Customer, 'id' | 'customerCode' | 'createdAt'>): Customer => {
    const customerCode = `CUST-${Math.floor(100 + Math.random() * 900)}`;
    const newCust: Customer = {
      ...custData,
      id: `cust_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      customerCode,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setCustomers(prev => [newCust, ...prev]);
    logAction('Create Customer', 'Customer', `Added customer account ${custData.name} (${custData.companyName || 'Standard'})`);
    return newCust;
  };

  const handleUpdateCustomer = (updatedCust: Customer) => {
    setCustomers(prev => prev.map(c => c.id === updatedCust.id ? updatedCust : c));
    logAction('Update Customer', 'Customer', `Updated customer profile for ${updatedCust.name} (${updatedCust.customerCode})`);
  };

  const handleDeleteCustomers = (ids: string[]) => {
    setCustomers(prev => prev.filter(c => !ids.includes(c.id)));
    logAction('Delete Customers', 'Customer', `Removed ${ids.length} customer account(s)`);
  };

  const handleAddBusiness = (bizData: Omit<Business, 'id' | 'createdAt'>) => {
    const newBiz: Business = {
      ...bizData,
      id: `biz_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setBusinesses(prev => [newBiz, ...prev]);
    logAction('Add Business Store', 'Business', `Linked business outlet ${bizData.businessName}`);
  };

  const handleAddPlan = (planData: Omit<SoftwarePlan, 'id'>) => {
    const newPlan: SoftwarePlan = {
      ...planData,
      id: `plan_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    };
    setPlans(prev => [...prev, newPlan]);
    logAction('Create Software Tier', 'Plans', `Added new software plan tier ${planData.name}`);
  };

  const handleTogglePlanActive = (id: string) => {
    setPlans(prev => prev.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
  };

  const handleAddSubscription = (subData: Omit<Subscription, 'id' | 'subscriptionNo' | 'createdAt'>) => {
    const subNo = `SUB-${Math.floor(1000 + Math.random() * 9000)}`;
    const newSub: Subscription = {
      ...subData,
      id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      subscriptionNo: subNo,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setSubscriptions(prev => [newSub, ...prev]);
    logAction('Activate Subscription', 'Subscription', `Activated software license ${subNo} for ${subData.customerName}`);
  };

  const handleQuickRenew = (subId: string) => {
    setSubscriptions(prev => prev.map(s => {
      if (s.id === subId) {
        const currentExp = new Date(s.expiryDate);
        if (s.billingCycle === 'monthly') currentExp.setMonth(currentExp.getMonth() + 1);
        else currentExp.setFullYear(currentExp.getFullYear() + 1);

        const newExpiry = currentExp.toISOString().split('T')[0];
        logAction('Renew License', 'Subscription', `Renewed subscription ${s.subscriptionNo} until ${newExpiry}`);
        return {
          ...s,
          expiryDate: newExpiry,
          status: 'active'
        };
      }
      return s;
    }));

    alert('Subscription successfully renewed for another cycle!');
  };

  const handleAddCatalogItem = (itemData: Omit<CatalogItem, 'id'>) => {
    const newItem: CatalogItem = {
      ...itemData,
      id: `cat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    };
    setCatalogItems(prev => [...prev, newItem]);
    logAction('Add Catalog Item', 'Master Data', `Added catalog product ${itemData.name} (${itemData.code})`);
  };

  const handleAddInvoice = (invData: Omit<Invoice, 'id' | 'invoiceNo' | 'createdAt'>): Invoice => {
    const invNo = `INV-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newInv: Invoice = {
      ...invData,
      id: `inv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      invoiceNo: invNo,
      status: invData.status || 'issued',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setInvoices(prev => [newInv, ...prev]);
    logAction('Create Invoice', 'Invoice', `Issued software billing invoice ${invNo} total ${settings.currencySymbol}${invData.grandTotal}`);
    return newInv;
  };

  const handleUpdateInvoice = (updatedInv: Invoice) => {
    setInvoices(prev => prev.map(inv => inv.id === updatedInv.id ? updatedInv : inv));
    logAction('Update Invoice', 'Invoice', `Updated invoice ${updatedInv.invoiceNo}`);
  };

  const handleRecordPayment = (invoiceId: string, amount: number, method: string, ref: string) => {
    const targetInv = invoices.find(i => i.id === invoiceId);
    if (!targetInv) return;

    const paymentNo = `PAY-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPayment: Payment = {
      id: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      paymentNo,
      invoiceId,
      invoiceNo: targetInv.invoiceNo,
      customerId: targetInv.customerId,
      customerName: targetInv.customerName,
      amount,
      paymentMethod: method,
      referenceNo: ref,
      paymentDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString().split('T')[0]
    };

    setPayments(prev => [newPayment, ...prev]);

    // Update Invoice balance safely with precision rounding
    setInvoices(prev => prev.map(inv => {
      if (inv.id === invoiceId) {
        const paidAmount = Math.round((inv.paidAmount + amount) * 100) / 100;
        const dueAmount = Math.max(0, Math.round((inv.grandTotal - paidAmount) * 100) / 100);
        const paymentStatus = dueAmount === 0 ? 'paid' : (paidAmount > 0 ? 'partially_paid' : 'unpaid');
        return { ...inv, paidAmount, dueAmount, paymentStatus };
      }
      return inv;
    }));

    logAction('Record Payment', 'Payment', `Recorded ${settings.currencySymbol}${amount} payment (${paymentNo}) for invoice ${targetInv.invoiceNo}`);
  };

  const handleAddTicket = (ticketData: Omit<SupportTicket, 'id' | 'ticketNo' | 'createdAt' | 'updatedAt'>) => {
    const ticketNo = `TICK-${Math.floor(100 + Math.random() * 900)}`;
    const newTicket: SupportTicket = {
      ...ticketData,
      id: `tick_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      ticketNo,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setTickets(prev => [newTicket, ...prev]);
    logAction('Open Support Ticket', 'Support', `Opened support ticket ${ticketNo} for ${ticketData.customerName}`);
  };

  const handleUpdateTicketStatus = (id: string, status: TicketStatus) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status, updatedAt: new Date().toISOString().split('T')[0] } : t));
    logAction('Update Ticket SLA', 'Support', `Updated ticket status to ${status}`);
  };

  const handleAddEmployee = (empData: Omit<Employee, 'id' | 'employeeCode'>) => {
    const empCode = `EMP-${Math.floor(100 + Math.random() * 900)}`;
    const newEmp: Employee = {
      ...empData,
      id: `emp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      employeeCode: empCode
    };
    setEmployees(prev => [...prev, newEmp]);
    logAction('Add Staff Member', 'Team', `Added employee ${empData.name} (${empCode})`);
  };

  const handleAddExpense = (expData: Omit<Expense, 'id' | 'expenseNo' | 'createdAt'>) => {
    const expNo = `EXP-${Math.floor(1000 + Math.random() * 9000)}`;
    const newExp: Expense = {
      ...expData,
      id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      expenseNo: expNo,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setExpenses(prev => [newExp, ...prev]);
    logAction('Record Expense', 'Finance', `Logged expense ${expNo} (${expData.title}) of ${settings.currencySymbol}${expData.amount}`);
  };

  const handleAddSalary = (salData: Omit<SalaryRecord, 'id' | 'createdAt'>) => {
    const newSal: SalaryRecord = {
      ...salData,
      id: `sal_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString()
    };
    setSalaries(prev => [newSal, ...prev]);
    logAction('Disburse Salary', 'Payroll', `Disbursed ${settings.currencySymbol}${salData.amount} salary to ${salData.employeeName} (${salData.category})`);
  };

  const handleDeleteSalaries = (ids: string[]) => {
    setSalaries(prev => prev.filter(s => !ids.includes(s.id)));
    logAction('Delete Salary Records', 'Payroll', `Deleted ${ids.length} salary transaction record(s)`);
  };

  const handleResetData = () => {
    localStorage.clear();
    setSettings(INITIAL_COMPANY_SETTINGS);
    setPlans(INITIAL_SOFTWARE_PLANS);
    setCatalogItems(INITIAL_PRODUCT_CATALOG);
    setEmployees(INITIAL_EMPLOYEES);
    setSalaries(INITIAL_SALARY_RECORDS);
    setLeads(INITIAL_LEADS);
    setCustomers(INITIAL_CUSTOMERS);
    setBusinesses(INITIAL_BUSINESSES);
    setSubscriptions(INITIAL_SUBSCRIPTIONS);
    setInvoices(INITIAL_INVOICES);
    setPayments(INITIAL_PAYMENTS);
    setTickets(INITIAL_TICKETS);
    setExpenses(INITIAL_EXPENSES);
    setActivityLogs(INITIAL_ACTIVITY_LOGS);
    alert('System reset to default mock state.');
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            customers={customers}
            subscriptions={subscriptions}
            invoices={invoices}
            leads={leads}
            tickets={tickets}
            expenses={expenses}
            logs={activityLogs}
            currencySymbol={settings.currencySymbol}
            onNavigate={(tab) => setActiveTab(tab)}
            onQuickRenew={handleQuickRenew}
          />
        );
      case 'crm':
        return (
          <CrmView
            leads={leads}
            employees={employees}
            onAddLead={handleAddLead}
            onUpdateLeadStatus={handleUpdateLeadStatus}
            onConvertLeadToCustomer={handleConvertLeadToCustomer}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'customers':
        return (
          <CustomerManagementView
            customers={customers}
            businesses={businesses}
            subscriptions={subscriptions}
            invoices={invoices}
            employees={employees}
            onAddCustomer={handleAddCustomer}
            onUpdateCustomer={handleUpdateCustomer}
            onDeleteCustomers={handleDeleteCustomers}
            onSelectCustomer={() => {}}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'businesses':
        return (
          <BusinessManagementView
            businesses={businesses}
            customers={customers}
            onAddBusiness={handleAddBusiness}
          />
        );
      case 'plans':
        return (
          <PlanManagementView
            plans={plans}
            onAddPlan={handleAddPlan}
            onTogglePlanActive={handleTogglePlanActive}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'subscriptions':
        return (
          <SubscriptionView
            subscriptions={subscriptions}
            customers={customers}
            businesses={businesses}
            plans={plans}
            onAddSubscription={handleAddSubscription}
            onQuickRenew={handleQuickRenew}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'renewals':
        return (
          <RenewalView
            subscriptions={subscriptions}
            onQuickRenew={handleQuickRenew}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'invoices':
        return (
          <InvoiceView
            invoices={invoices}
            customers={customers}
            businesses={businesses}
            plans={plans}
            catalogItems={catalogItems}
            payments={payments}
            settings={settings}
            onAddInvoice={handleAddInvoice}
            onUpdateInvoice={handleUpdateInvoice}
            onRecordPayment={handleRecordPayment}
            onAddCatalogItem={handleAddCatalogItem}
            onUpdateSettings={(newSettings) => setSettings(newSettings)}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'payments':
        return (
          <PaymentView
            payments={payments}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'support':
        return (
          <SupportView
            tickets={tickets}
            customers={customers}
            employees={employees}
            onAddTicket={handleAddTicket}
            onUpdateTicketStatus={handleUpdateTicketStatus}
          />
        );
      case 'team':
        return (
          <TeamView
            employees={employees}
            onAddEmployee={handleAddEmployee}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'salary':
        return (
          <SalaryView
            employees={employees}
            salaries={salaries}
            onAddSalary={handleAddSalary}
            onDeleteSalaries={handleDeleteSalaries}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'expenses':
        return (
          <FinanceView
            expenses={expenses}
            onAddExpense={handleAddExpense}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'reports':
        return (
          <ReportsView
            invoices={invoices}
            subscriptions={subscriptions}
            customers={customers}
            plans={plans}
            currencySymbol={settings.currencySymbol}
          />
        );
      case 'activity_log':
        return (
          <ActivityLogView activityLogs={activityLogs} />
        );
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onUpdateSettings={setSettings}
            onResetData={handleResetData}
          />
        );
      default:
        return <div>View under construction</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex font-sans antialiased text-[#171717] selection:bg-[#0072F5] selection:text-white">
      {/* Slide-in Sidebar Navigation */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        onOpenGlobalSearch={() => setIsSearchOpen(true)}
        companyName={settings.companyName}
        leadCount={leads.filter(l => l.status === 'new').length}
        renewalCount={subscriptions.filter(s => getDaysRemaining(s.expiryDate) <= 30 || s.status === 'expired' || s.status === 'expiring_soon').length}
        supportCount={tickets.filter(t => t.status === 'open' || t.status === 'in_progress').length}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Header Bar */}
        <header className="no-print bg-white/80 backdrop-blur-md border-b border-black/8 px-4 sm:px-6 py-3 sticky top-0 z-30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {/* Mobile Menu Toggle Button (Slide-in Sidebar Drawer) */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] p-2 rounded-lg shadow-border flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Open Navigation Menu"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-4 h-4 text-[#171717]" />
            </button>

            <button
              onClick={() => setIsSearchOpen(true)}
              className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#737373] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-2 cursor-pointer transition-colors w-48 sm:w-64 justify-between"
            >
              <span className="flex items-center gap-1.5 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">Quick search...</span>
              </span>
              <kbd className="bg-white border border-black/10 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold shrink-0">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-xs">
            <span className="hidden sm:flex text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded shadow-border items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
              Live Database Online
            </span>
            <div className="font-semibold text-[#171717] bg-[#FAFAFA] px-2.5 py-1 rounded-lg shadow-border max-w-[160px] sm:max-w-xs truncate">
              {settings.companyName}
            </div>
          </div>
        </header>

        {/* Dynamic View Canvas */}
        <main className="p-6 flex-1">
          {renderActiveView()}
        </main>
      </div>

      {/* Global Command Palette Search Modal */}
      {isSearchOpen && (
        <GlobalSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          customers={customers}
          invoices={invoices}
          leads={leads}
          subscriptions={subscriptions}
          tickets={tickets}
          employees={employees}
          currencySymbol={settings.currencySymbol}
          onSelectEntity={(tab) => {
            setActiveTab(tab);
            setIsSearchOpen(false);
          }}
        />
      )}
    </div>
  );
}
