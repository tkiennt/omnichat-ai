import {
  LayoutDashboard,
  MessageSquareText,
  Package,
  Settings,
  RotateCcw,
  Menu,
  X,
  Store,
} from 'lucide-react';
import { ActivePage } from '../types/omnichat';

interface SidebarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  unansweredCount: number;
  waitingStaffCount: number;
  shopName: string;
  onResetDemo: () => void;
  mobileOpen: boolean;
  onToggleMobile: (open: boolean) => void;
}

export function Sidebar({
  activePage,
  onNavigate,
  unansweredCount,
  waitingStaffCount,
  shopName,
  onResetDemo,
  mobileOpen,
  onToggleMobile,
}: SidebarProps) {
  const inboxBadge = unansweredCount + waitingStaffCount;
  const navItems: {
    id: ActivePage;
    label: string;
    shortLabel: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    badgeTone?: 'amber' | 'purple';
  }[] = [
    {
      id: 'dashboard',
      label: 'Tổng quan',
      shortLabel: 'Tổng quan',
      icon: LayoutDashboard,
    },
    {
      id: 'inbox',
      label: 'Hộp thư chung',
      shortLabel: 'Hộp thư',
      icon: MessageSquareText,
      badge: inboxBadge,
      badgeTone: waitingStaffCount > 0 ? 'purple' : 'amber',
    },
    {
      id: 'products',
      label: 'Sản phẩm & Chính sách',
      shortLabel: 'Sản phẩm',
      icon: Package,
    },
    {
      id: 'settings',
      label: 'Cài đặt AI',
      shortLabel: 'Cài đặt',
      icon: Settings,
    },
  ];

  const handleSelect = (id: ActivePage) => {
    onNavigate(id);
    onToggleMobile(false);
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <header className="lg:hidden flex items-center justify-between bg-white border-b border-[#E2E8F0] px-4 py-2.5 sticky top-0 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#6D28D9] text-white flex items-center justify-center font-bold text-xs shrink-0">
            OC
          </div>
          <div className="min-w-0">
            <div className="font-bold text-[#0F172A] text-sm leading-tight truncate">
              OmniChat AI
            </div>
            <div className="text-[11px] text-[#475569] truncate">
              {shopName} (DEMO)
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetDemo}
            aria-label="Khôi phục dữ liệu mẫu"
            title="Khôi phục dữ liệu mẫu"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC]"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleMobile(!mobileOpen)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => onToggleMobile(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (Desktop static, Mobile drawer) */}
      <aside
        aria-label="Menu chính"
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#E2E8F0] flex flex-col justify-between transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="px-5 py-5 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#6D28D9] text-white flex items-center justify-center font-bold text-base shrink-0">
                OC
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-[#0F172A] text-base leading-tight truncate">
                  OmniChat AI
                </h1>
                <p className="text-xs text-[#475569] truncate">
                  Quản lý tin nhắn đa nền tảng
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <Store className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span className="text-xs font-semibold text-[#0F172A] truncate">
                  {shopName}
                </span>
              </div>
              <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1]">
                DEMO
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]'
                      : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#6D28D9]' : 'text-[#64748B]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        item.badgeTone === 'purple'
                          ? 'bg-[#6D28D9] text-white'
                          : 'bg-[#FEF3C7] text-[#B45309]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Info & Reset */}
        <div className="p-4 border-t border-[#E2E8F0] space-y-3">
          <div className="rounded-lg bg-[#F0F9FF] border border-[#BAE6FD] p-3 text-xs text-[#0C4A6E]">
            <p className="font-semibold mb-1">Chế độ trình diễn (DEMO)</p>
            <p className="leading-relaxed text-[#0369A1]">
              Facebook, Instagram, TikTok đang chạy dữ liệu mô phỏng và lưu trực tiếp vào LocalStorage trình duyệt.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetDemo}
            className="w-full min-h-[40px] flex items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục dữ liệu mẫu</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Thanh điều hướng nhanh trên điện thoại"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2E8F0] grid grid-cols-4 h-16"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#6D28D9]' : 'text-[#475569]'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" aria-hidden="true" />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#6D28D9] text-white text-[10px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="truncate max-w-full px-1">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
