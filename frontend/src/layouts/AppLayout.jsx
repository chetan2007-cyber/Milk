import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  Building2,
  ClipboardList,
  CloudRain,
  Factory,
  FileSpreadsheet,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  PlusCircle,
  Scale,
  Settings,
  ShieldCheck,
  ThermometerSnowflake,
  TrendingUp,
  Truck,
  UserCircle,
  Users,
  X,
} from 'lucide-react'
import { MilkcastLogo } from '../assets/Logo'
import { Badge } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

export const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/centres', label: 'Collection Centres', labelKey: 'nav.centres', icon: Building2 },
  { to: '/admin/societies', label: 'Village Societies', labelKey: 'nav.societies', icon: MapPin },
  { to: '/admin/collections/new', label: 'Milk Collections', labelKey: 'nav.collectNew', icon: PlusCircle },
  { to: '/admin/collections', label: 'Collection History', labelKey: 'nav.history', icon: ClipboardList, end: true },
  { to: '/admin/forecasts', label: 'Forecasting', labelKey: 'nav.forecasts', icon: TrendingUp },
  { to: '/admin/seasonal', label: 'Seasonal Intelligence', labelKey: 'nav.seasonal', icon: CloudRain },
  { to: '/admin/capacity', label: 'Capacity Intelligence', labelKey: 'nav.capacity', icon: ThermometerSnowflake },
  { to: '/admin/surplus-shortfall', label: 'Surplus & Shortfall', labelKey: 'nav.surplusShortfall', icon: Scale },
  { to: '/admin/tankers', label: 'Transportation', labelKey: 'nav.tankers', icon: Truck },
  { to: '/admin/processing', label: 'Processing & Inventory', labelKey: 'nav.processing', icon: Factory },
  { to: '/admin/alerts', label: 'Alerts & Recommendations', labelKey: 'nav.alerts', icon: Bell },
  { to: '/admin/reports', label: 'Reports & Analytics', labelKey: 'nav.reports', icon: FileSpreadsheet },
  { to: '/admin/users', label: 'User Management', labelKey: 'nav.users', icon: Users },
  { to: '/admin/audit-logs', label: 'Audit Logs', labelKey: 'nav.audit', icon: History },
  { to: '/admin/settings', label: 'Settings', labelKey: 'nav.settings', icon: Settings },
]

export const MANAGER_NAV_ITEMS = [
  { to: '/manager', label: 'Dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/manager/centres', label: 'Collection Centres', labelKey: 'nav.centres', icon: Building2 },
  { to: '/manager/societies', label: 'Village Societies', labelKey: 'nav.societies', icon: MapPin },
  { to: '/manager/collections', label: 'Collection History', labelKey: 'nav.history', icon: ClipboardList, end: true },
  { to: '/manager/forecasts', label: 'Forecasting', labelKey: 'nav.forecasts', icon: TrendingUp },
  { to: '/manager/seasonal', label: 'Seasonal Intelligence', labelKey: 'nav.seasonal', icon: CloudRain },
  { to: '/manager/capacity', label: 'Capacity Intelligence', labelKey: 'nav.capacity', icon: ThermometerSnowflake },
  { to: '/manager/surplus-shortfall', label: 'Surplus & Shortfall', labelKey: 'nav.surplusShortfall', icon: Scale },
  { to: '/manager/tankers', label: 'Transportation', labelKey: 'nav.tankers', icon: Truck },
  { to: '/manager/processing', label: 'Processing & Inventory', labelKey: 'nav.processing', icon: Factory },
  { to: '/manager/alerts', label: 'Alerts & Recommendations', labelKey: 'nav.alerts', icon: Bell },
  { to: '/manager/reports', label: 'Reports & Analytics', labelKey: 'nav.reports', icon: FileSpreadsheet },
]

export const OPERATOR_NAV_ITEMS = [
  { to: '/centre', label: 'My Dashboard', labelKey: 'nav.myDashboard', icon: LayoutDashboard, end: true },
  { to: '/centre/collect', label: 'Record Collection', labelKey: 'nav.recordCollection', icon: PlusCircle },
  { to: '/centre/history', label: 'Collection History', labelKey: 'nav.history', icon: ClipboardList },
  { to: '/centre/forecast', label: 'My Forecast', labelKey: 'nav.myForecast', icon: BarChart3 },
  { to: '/centre/capacity', label: 'Capacity Status', labelKey: 'nav.capacityStatus', icon: ThermometerSnowflake },
  { to: '/centre/alerts', label: 'My Alerts', labelKey: 'nav.myAlerts', icon: Bell },
  { to: '/centre/profile', label: 'My Profile', labelKey: 'nav.profile', icon: UserCircle },
]

function SidebarNav({ items, collapsed, onNavigate }) {
  const { t } = useLanguage()
  return (
    <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
      {items.map((item) => {
        const Icon = item.icon
        const text = item.labelKey ? t(item.labelKey, item.label) : item.label
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            title={collapsed ? text : undefined}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#159B91] text-white shadow-xs'
                  : 'text-slate-300 hover:bg-[#1E3A57] hover:text-white'
              } ${collapsed ? 'justify-center px-2' : ''}`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span className="truncate">{text}</span>}
          </NavLink>
        )
      })}
    </nav>
  )
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const { lang, setLang, t } = useLanguage()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const isAdmin = user?.role === 'ADMIN'
  const isManager = user?.role === 'PROCUREMENT_MANAGER'
  const isDemo = Boolean(user?.organization?.is_demo)
  const basePath = isAdmin ? '/admin' : isManager ? '/manager' : '/centre'
  const baseItems = isAdmin ? ADMIN_NAV_ITEMS : isManager ? MANAGER_NAV_ITEMS : OPERATOR_NAV_ITEMS
  const navItems =
    (isAdmin || isManager) && isDemo
      ? [...baseItems, { to: `${basePath}/demo-scenario`, label: 'Early Monsoon Demo', labelKey: 'nav.demo', icon: PlayCircle }]
      : baseItems

  return (
    <div className="min-h-screen bg-[#F4F7F8] flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 bg-[#14283D] text-white transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className={`flex h-16 items-center border-b border-white/10 px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <MilkcastLogo variant="dark" compact={collapsed} />
        </div>

        <SidebarNav items={navItems} collapsed={collapsed} />

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-[#1E3A57] hover:text-white cursor-pointer ${
              collapsed ? 'justify-center px-2' : ''
            }`}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!collapsed && <span>Collapse sidebar</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-68 max-w-[85vw] flex-col bg-[#14283D] text-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <MilkcastLogo variant="dark" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-[#1E3A57] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarNav items={navItems} collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {isDemo && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-center gap-2 bg-amber-500 px-4 py-1.5 text-center text-xs font-semibold tracking-wide text-slate-950"
          >
            <span className="rounded bg-slate-950/15 px-2 py-0.5 uppercase">{t('common.demoBanner')}</span>
            <span>
              {t('common.demoBannerDesc')} ({user?.organization?.name}).
            </span>
          </div>
        )}

        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-slate-900">
                  {user?.organization?.name || 'Cooperative Workspace'}
                </span>
                {user?.organization?.code && (
                  <span className="hidden sm:inline-block rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                    {user.organization.code}
                  </span>
                )}
              </div>
              {!isAdmin && !isManager && user?.centre && (
                <p className="truncate text-xs text-slate-500">
                  Centre: <strong className="font-medium text-slate-700">{user.centre.name}</strong> ({user.centre.centre_code})
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium" role="group" aria-label="Language switcher">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-2 py-1 cursor-pointer ${lang === 'en' ? 'bg-[#14283D] text-white' : 'text-slate-600 hover:text-slate-900'}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('kn')}
                className={`rounded-md px-2 py-1 cursor-pointer ${lang === 'kn' ? 'bg-[#14283D] text-white' : 'text-slate-600 hover:text-slate-900'}`}
              >
                ಕನ್ನಡ
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2 border-r border-slate-200 pr-3">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold text-slate-900">{user?.name}</p>
                <p className="text-[11px] text-slate-500">{user?.email}</p>
              </div>
              <Badge tone={isAdmin ? 'navy' : 'teal'}>
                {isAdmin && <ShieldCheck className="h-3 w-3" />}
                {user?.role}
              </Badge>
            </div>

            <button
              type="button"
              onClick={() => navigate('/change-password')}
              title="Change password"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden md:inline">{t('common.password')}</span>
            </button>

            <button
              type="button"
              onClick={logout}
              title={t('common.signOut')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-red-50 hover:border-red-200 hover:text-[#DC5353] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('common.signOut')}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
