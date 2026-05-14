'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Package, FolderOpen, Layers, Tag,
  ShoppingBag, Star, AlertTriangle, Settings,
} from 'lucide-react'

const NAV = [
  { href: '/',              label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/products',      label: 'Products',   icon: Package },
  { href: '/categories',    label: 'Categories', icon: FolderOpen },
  { href: '/attributes',    label: 'Attributes', icon: Layers },
  { href: '/coupons',       label: 'Coupons',    icon: Tag },
  { href: '/orders',        label: 'Orders',     icon: ShoppingBag },
  { href: '/reviews',       label: 'Reviews',    icon: Star },
  { href: '/inventory',     label: 'Inventory',  icon: AlertTriangle },
  { href: '/settings',      label: 'Settings',   icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-gray-100 bg-white">
      {/* Brand */}
      <div className="flex h-14 items-center border-b border-gray-100 px-5">
        <span className="font-outfit text-lg font-semibold text-[#1b3829]">Urbanvana</span>
        <span className="ml-1.5 rounded bg-[#f0f5f1] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#3b5844]">
          Admin
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#f0f5f1] text-[#1b3829]'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <Icon size={16} strokeWidth={active ? 2 : 1.5} />
              {label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
