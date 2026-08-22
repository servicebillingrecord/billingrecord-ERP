import React from 'react';
import { 
  LayoutDashboard, Users, Store, PackageCheck, Repeat, 
  FileText, CreditCard, Headphones, UserCheck, Wallet, 
  BarChart3, History, Settings, Search, AlertTriangle,
  Banknote, PanelLeftClose, PanelLeft, X, ChevronRight
} from 'lucide-react';

export type ActiveTab = 
  | 'dashboard' 
  | 'crm' 
  | 'customers' 
  | 'businesses' 
  | 'plans' 
  | 'subscriptions' 
  | 'renewals' 
  | 'invoices' 
  | 'payments' 
  | 'support' 
  | 'team' 
  | 'salary'
  | 'expenses'
  | 'finance' 
  | 'reports' 
  | 'activity_log'
  | 'audit' 
  | 'settings';

interface NavigationProps {
  activeTab: ActiveTab | string;
  setActiveTab: (tab: any) => void;
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  expiringCount?: number;
  openTicketsCount?: number;
  newLeadsCount?: number;
  leadCount?: number;
  renewalCount?: number;
  supportCount?: number;
  onOpenGlobalSearch?: () => void;
  companyName?: string;
}

export default function Navigation({
  activeTab,
  setActiveTab,
  isOpen,
  onClose,
  isCollapsed,
  setIsCollapsed,
  expiringCount = 0,
  openTicketsCount = 0,
  newLeadsCount = 0,
  leadCount = 0,
  renewalCount = 0,
  supportCount = 0,
  onOpenGlobalSearch,
  companyName = 'BillingRecord POS'
}: NavigationProps) {
  const actualLeads = newLeadsCount || leadCount;
  const actualRenewals = expiringCount || renewalCount;
  const actualTickets = openTicketsCount || supportCount;

  const navItems = [
    { id: 'dashboard' as ActiveTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'crm' as ActiveTab, label: 'CRM & Leads', icon: Users, badge: actualLeads > 0 ? actualLeads : undefined },
    { id: 'customers' as ActiveTab, label: 'Customers', icon: Users },
    { id: 'businesses' as ActiveTab, label: 'Businesses', icon: Store },
    { id: 'plans' as ActiveTab, label: 'Software Plans', icon: PackageCheck },
    { id: 'subscriptions' as ActiveTab, label: 'Subscriptions', icon: Repeat },
    { id: 'renewals' as ActiveTab, label: 'Renewal Radar', icon: AlertTriangle, badge: actualRenewals > 0 ? actualRenewals : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
    { id: 'invoices' as ActiveTab, label: 'Invoices & Billing', icon: FileText },
    { id: 'payments' as ActiveTab, label: 'Payments', icon: CreditCard },
    { id: 'support' as ActiveTab, label: 'Support Tickets', icon: Headphones, badge: actualTickets > 0 ? actualTickets : undefined, badgeColor: 'bg-[#0072F5]/10 text-[#0072F5]' },
    { id: 'team' as ActiveTab, label: 'Team & Staff', icon: UserCheck },
    { id: 'salary' as ActiveTab, label: 'Salary & Payroll', icon: Banknote },
    { id: 'expenses' as ActiveTab, label: 'Expenses', icon: Wallet },
    { id: 'reports' as ActiveTab, label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'activity_log' as ActiveTab, label: 'Activity Logs', icon: History },
    { id: 'settings' as ActiveTab, label: 'Settings', icon: Settings }
  ];

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    onClose(); // Auto close slide-in on mobile when tab is clicked
  };

  return (
    <>
      {/* Mobile Backdrop Overlay for Slide-in Drawer */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Slide-in Sidebar Container */}
      <aside 
        className={`
          fixed lg:sticky top-0 inset-y-0 left-0 z-50
          bg-white shadow-border flex flex-col h-screen select-none no-print
          transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${isCollapsed ? 'lg:w-16' : 'w-64'}
        `}
      >
        {/* Brand Header */}
        <div className={`border-b border-black/8 transition-all duration-300 ${
          isCollapsed ? 'p-2 flex flex-col items-center gap-1.5' : 'p-3.5 flex items-center justify-between min-h-[57px]'
        }`}>
          {isCollapsed ? (
            <>
              <div className="w-9 h-9 rounded-lg bg-[#171717] text-white flex items-center justify-center font-semibold text-xs shadow-border shrink-0">
                BR
              </div>
              <button
                onClick={() => setIsCollapsed(false)}
                className="p-1 rounded-lg text-[#737373] hover:text-[#171717] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                title="Expand sidebar"
              >
                <PanelLeft className="w-4 h-4 text-[#0072F5]" />
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#171717] text-white flex items-center justify-center font-semibold text-xs shadow-border shrink-0">
                  BR
                </div>
                <div className="truncate">
                  <h1 className="text-sm font-semibold text-[#171717] tracking-tight truncate max-w-[130px]">
                    {companyName}
                  </h1>
                  <p className="text-[10px] font-medium text-[#737373] tracking-tight">
                    POS ERP Solutions
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Desktop Collapse Toggle */}
                <button
                  onClick={() => setIsCollapsed(true)}
                  className="hidden lg:flex items-center justify-center p-1.5 rounded-lg text-[#737373] hover:text-[#171717] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                  title="Collapse sidebar"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>

                {/* Mobile Close Drawer Button */}
                <button
                  onClick={onClose}
                  className="lg:hidden p-1.5 rounded-lg text-[#737373] hover:text-[#171717] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                  title="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Global Search Button */}
        <div className={`p-2 border-b border-black/4 ${isCollapsed ? 'flex justify-center' : ''}`}>
          {isCollapsed ? (
            <button
              onClick={() => {
                if (onOpenGlobalSearch) onOpenGlobalSearch();
                onClose();
              }}
              className="w-10 h-10 bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#4D4D4D] rounded-lg shadow-border flex items-center justify-center transition-colors focus-ring cursor-pointer"
              title="Search records (⌘K)"
            >
              <Search className="w-4 h-4 text-[#737373]" />
            </button>
          ) : (
            <button
              onClick={() => {
                if (onOpenGlobalSearch) onOpenGlobalSearch();
                onClose();
              }}
              className="w-full bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#4D4D4D] text-xs font-medium py-2 px-3 rounded-lg shadow-border flex items-center justify-between transition-colors focus-ring cursor-pointer"
              title="Search records (⌘K)"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-3.5 h-3.5 text-[#737373] shrink-0" />
                <span className="truncate">Search records...</span>
              </span>
              <kbd className="text-[10px] font-mono bg-white text-[#737373] px-1.5 py-0.5 rounded shadow-border shrink-0">
                ⌘K
              </kbd>
            </button>
          )}
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-2 py-2 space-y-1 font-sans">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`
                  transition-colors cursor-pointer relative flex items-center
                  ${isCollapsed 
                    ? 'w-10 h-10 mx-auto justify-center rounded-lg' 
                    : 'w-full justify-between px-3 py-2 rounded-md text-xs font-medium'
                  }
                  ${isActive
                    ? 'bg-[#171717] text-white'
                    : 'text-[#4D4D4D] hover:bg-[#F5F5F5] hover:text-[#171717]'
                  }
                `}
                title={isCollapsed ? item.label : undefined}
              >
                {isCollapsed ? (
                  <>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#737373]'}`} />
                    {item.badge !== undefined && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0072F5] ring-2 ring-white" />
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#737373]'}`} />
                      <span className="tracking-tight truncate">{item.label}</span>
                    </div>
                    {item.badge !== undefined && (
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${
                        isActive ? 'bg-white/20 text-white' : item.badgeColor || 'bg-[#171717]/10 text-[#171717]'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* System Status Footer */}
        <div className={`p-3 border-t border-black/8 bg-[#FAFAFA] text-[11px] text-[#737373] ${
          isCollapsed ? 'flex justify-center' : 'flex items-center justify-between'
        }`}>
          {isCollapsed ? (
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" title="System Online v3.2.0" />
          ) : (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                <span>System Online</span>
              </span>
              <span className="font-mono text-[10px]">v3.2.0</span>
            </>
          )}
        </div>
      </aside>
    </>
  );
}

