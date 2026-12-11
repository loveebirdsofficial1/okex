import { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  User,
  ShieldCheck,
  Bell,
  LogOut,
  ChevronLeft,
  ClipboardList,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import TaskPopup from './TaskPopup';
import PullToRefresh from './PullToRefresh';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', short: 'Home', icon: LayoutDashboard },
  { to: '/dashboard/trade', label: 'Trade', short: 'Trade', icon: ArrowLeftRight },
  { to: '/dashboard/tasks', label: 'Daily Tasks', short: 'Tasks', icon: ClipboardList },
  { to: '/dashboard/wallet', label: 'Wallet', short: 'Wallet', icon: Wallet },
  { to: '/dashboard/profile', label: 'Profile', short: 'Profile', icon: User },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const hoverTimeout = useRef(null);
  const sidebarRef = useRef(null);
  const mainRef = useRef(null);

  const handleRefresh = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        const unread = res.data.filter((n) => !n.is_read).length;
        setUnreadCount(unread);
      } catch {
        setUnreadCount(0);
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [refreshKey]);

  const handleMouseEnter = () => {
    clearTimeout(hoverTimeout.current);
    setExpanded(true);
  };

  const handleMouseLeave = () => {
    hoverTimeout.current = setTimeout(() => setExpanded(false), 300);
  };

  const getInitial = () => {
    if (user?.full_name) return user.full_name.charAt(0).toUpperCase();
    if (user?.email) return user.email.charAt(0).toUpperCase();
    return 'U';
  };

  const allNavItems = [
    ...NAV_ITEMS,
    ...(user?.role === 'admin'
      ? [{ to: '/dashboard/admin', label: 'Admin Panel', short: 'Admin', icon: ShieldCheck }]
      : []),
  ];

  const currentLabel =
    allNavItems.find(
      (item) => location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to))
    )?.label || 'Ok Exchange';

  const BrandMark = ({ small = false }) => (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl bg-black ring-1 ring-[#D4AF37]/25 ${
        small ? 'h-9 w-9' : 'h-10 w-10'
      }`}
    >
      <span className={`font-heading font-extrabold text-gold-gradient ${small ? 'text-sm' : 'text-base'}`}>
        OK
      </span>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px gold-hairline" />
    </div>
  );

  const SidebarContent = ({ isMobile = false }) => (
    <div
      className={`
        flex flex-col h-full bg-[#0A0B0D] border-r border-[#D4AF37]/10
        transition-all duration-300 ease-in-out
        ${isMobile ? 'w-64' : expanded ? 'w-60' : 'w-[72px]'}
      `}
    >
      <div
        className={`
          flex items-center h-16 border-b border-[#D4AF37]/10
          ${expanded || isMobile ? 'justify-between px-4' : 'justify-center px-2'}
        `}
      >
        {expanded || isMobile ? (
          <NavLink to="/dashboard" className="flex items-center gap-2.5 min-w-0 group">
            <img
              src="/logo-wide.png"
              alt="Ok Exchange"
              className="w-28 h-auto object-contain drop-shadow-[0_0_12px_rgba(212,175,55,0.25)]"
            />
            <span className="sr-only">Ok Exchange</span>
          </NavLink>
        ) : (
          <NavLink to="/dashboard" aria-label="Ok Exchange">
            <BrandMark small />
          </NavLink>
        )}
      </div>

      <nav className="flex-1 py-5 space-y-1.5 px-2.5">
        {allNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl
                transition-all duration-200 group relative overflow-hidden
                ${isActive
                  ? 'text-[#F3DC93] bg-[#D4AF37]/10 ring-1 ring-inset ring-[#D4AF37]/25'
                  : 'text-[#8C8777] hover:text-[#EBD693] hover:bg-[#D4AF37]/[0.06]'
                }
                ${!expanded && !isMobile ? 'justify-center px-2' : ''}
              `}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-r-full bg-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.8)]" />
                  )}
                  <Icon
                    size={19}
                    className={`flex-shrink-0 ${
                      isActive ? 'text-[#E9CB70]' : 'text-[#7A7566] group-hover:text-[#D9B44A]'
                    }`}
                  />
                  {(expanded || isMobile) && (
                    <span className="text-[13.5px] font-semibold whitespace-nowrap tracking-wide">{item.label}</span>
                  )}
                  {!expanded && !isMobile && (
                    <div className="absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-[#16140D] border border-[#D4AF37]/25 text-xs font-medium text-[#F3DC93] opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-xl">
                      {item.label}
                    </div>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className={`border-t border-[#D4AF37]/10 p-2.5 space-y-1 ${!expanded && !isMobile ? 'px-2' : 'px-3'}`}>
        <button
          onClick={() => setExpanded(!expanded)}
          className={`hidden md:flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[#7A7566] hover:text-[#EBD693] hover:bg-[#D4AF37]/[0.06] transition-all duration-200 ${
            !expanded ? 'justify-center' : ''
          }`}
        >
          <ChevronLeft
            size={19}
            className={`flex-shrink-0 transition-transform duration-300 ${expanded ? '' : 'rotate-180'}`}
          />
          {expanded && <span className="text-[13px] font-semibold whitespace-nowrap">Collapse</span>}
        </button>

        <NavLink
          to="/dashboard/notifications"
          className={({ isActive }) => `
            flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative
            ${isActive
              ? 'text-[#F3DC93] bg-[#D4AF37]/10 ring-1 ring-inset ring-[#D4AF37]/25'
              : 'text-[#8C8777] hover:text-[#EBD693] hover:bg-[#D4AF37]/[0.06]'
            }
            ${!expanded && !isMobile ? 'justify-center px-2' : ''}
          `}
        >
          <div className="relative flex-shrink-0">
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] flex items-center justify-center bg-[#D4AF37] text-[#171204] text-[10px] font-extrabold rounded-full px-1 leading-none ring-2 ring-[#0A0B0D]">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
          {(expanded || isMobile) && <span className="text-[13px] font-semibold whitespace-nowrap">Notifications</span>}
        </NavLink>

        <div
          className={`flex items-center gap-3 px-3 py-3 rounded-xl bg-[#111216]/80 border border-[#D4AF37]/10 mt-1.5 ${
            !expanded && !isMobile ? 'justify-center px-1' : ''
          }`}
        >
          <div className="w-9 h-9 rounded-full flex-shrink-0 bg-gradient-to-br from-[#F0D887] via-[#D4AF37] to-[#9A7A24] flex items-center justify-center ring-1 ring-[#D4AF37]/40">
            <span className="text-sm font-extrabold text-[#171204]">{getInitial()}</span>
          </div>
          {(expanded || isMobile) && (
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold text-[#F4EFE3] truncate">{user?.full_name || 'User'}</p>
              <p className="text-[11px] text-[#837E71] truncate">{user?.email || ''}</p>
            </div>
          )}
        </div>

        <button
          onClick={logout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[#7A7566] hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 ${
            !expanded && !isMobile ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut size={19} className="flex-shrink-0" />
          {(expanded || isMobile) && <span className="text-[13px] font-semibold whitespace-nowrap">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#08090B] text-[#F4EFE3] overflow-hidden">
      <div
        ref={sidebarRef}
        className="hidden md:block flex-shrink-0 transition-all duration-300 ease-in-out"
        style={{ width: expanded ? '240px' : '72px' }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <SidebarContent />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="relative h-16 flex items-center justify-between px-4 md:px-6 border-b border-[#D4AF37]/10 bg-[#0A0B0D]/85 backdrop-blur-md flex-shrink-0 z-30">
          <span className="pointer-events-none absolute inset-x-0 top-0 h-px gold-hairline opacity-70" />

          <div className="flex items-center gap-3 min-w-0">
            <NavLink to="/dashboard" className="md:hidden flex-shrink-0" aria-label="Ok Exchange home">
              <BrandMark small />
            </NavLink>
            <div className="min-w-0">
              <p className="hidden sm:block text-[10px] uppercase tracking-[0.28em] text-[#8A7B48]">
                Ok Exchange
              </p>
              <h1 className="text-base md:text-lg font-semibold text-[#F4EFE3] font-heading truncate">
                {currentLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              onClick={logout}
              className="md:hidden p-2 rounded-xl text-[#837E71] hover:text-red-400 hover:bg-red-500/10 transition-colors"
              aria-label="Logout"
            >
              <LogOut size={19} />
            </button>

            <NavLink
              to="/dashboard/notifications"
              className="relative p-2 rounded-xl text-[#837E71] hover:text-[#EBD693] hover:bg-[#D4AF37]/10 transition-colors"
            >
              <Bell size={19} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-[16px] flex items-center justify-center bg-[#D4AF37] text-[#171204] text-[9px] font-extrabold rounded-full px-0.5 leading-none ring-2 ring-[#0A0B0D]">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </NavLink>

            <div className="hidden sm:flex items-center gap-2.5 ml-1 pl-3 border-l border-[#D4AF37]/12">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#F0D887] via-[#D4AF37] to-[#9A7A24] flex items-center justify-center ring-1 ring-[#D4AF37]/40">
                <span className="text-xs font-extrabold text-[#171204]">{getInitial()}</span>
              </div>
              <span className="text-sm font-semibold text-[#D8D2C3] hidden lg:block">
                {user?.full_name || 'User'}
              </span>
            </div>
          </div>
        </header>

        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto overscroll-contain p-4 pb-28 md:p-6 md:pb-8"
        >
          <div key={refreshKey}>
            <Outlet />
          </div>
        </main>
      </div>

      <PullToRefresh scrollRef={mainRef} onRefresh={handleRefresh} />

      {/* Daily tasks popup on every app open */}
      <TaskPopup />

      {/* Mobile bottom navigation (app-style) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0A0B0D]/95 backdrop-blur-lg border-t border-[#D4AF37]/12 shadow-[0_-8px_30px_rgba(0,0,0,0.55)] pb-[env(safe-area-inset-bottom)]">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-px gold-hairline opacity-60" />
        <div className="flex items-stretch justify-around">
          {allNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                className={({ isActive }) => `
                  relative flex flex-col items-center justify-center gap-1 flex-1 min-w-0 py-2.5 transition-colors
                  ${isActive ? 'text-[#F3DC93]' : 'text-[#7A7566]'}
                `}
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex items-center justify-center h-7 w-10 rounded-full transition-all ${
                        isActive ? 'bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/25' : ''
                      }`}
                    >
                      <Icon size={19} className={isActive ? 'text-[#E9CB70]' : 'text-[#7A7566]'} />
                    </span>
                    <span className="text-[10px] font-semibold truncate max-w-full px-1 tracking-wide">
                      {item.short || item.label}
                    </span>
                    <span
                      className={`absolute top-0 h-[2px] w-8 rounded-b-full ${
                        isActive ? 'bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.8)]' : 'bg-transparent'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
