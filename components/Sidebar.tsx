"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Receipt,
  Send,
  Settings,
  Workflow,
  Calendar,
  BarChart3,
  MessageCircle,
  Menu,
  X,
} from "lucide-react";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/alunos", label: "Alunos", icon: Users },
  { href: "/workflow", label: "Workflow", icon: Workflow },
  { href: "/aulas-dia", label: "Aulas do Dia", icon: MessageCircle },
  { href: "/calendario", label: "Calendário", icon: Calendar },
  { href: "/planos", label: "Planos", icon: CreditCard },
  { href: "/pagamentos", label: "Pagamentos", icon: Receipt },
  { href: "/follow-ups", label: "Follow-ups", icon: Send },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { href: "/definicoes", label: "Definições", icon: Settings },
];

function NavLinks({ pathname, onClick }: { pathname: string; onClick?: () => void }) {
  return (
    <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onClick}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
              active ? "bg-accent-soft text-accent font-medium" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Icon size={18} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({ pathname, onLinkClick }: { pathname: string; onLinkClick?: () => void }) {
  return (
    <>
      <div className="h-16 px-6 flex items-center border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-accent text-white grid place-items-center font-bold text-lg">
            C
          </div>
          <div>
            <div className="font-semibold text-sm leading-tight">Chutebox</div>
            <div className="text-xs text-muted">Algarve</div>
          </div>
        </div>
      </div>

      <NavLinks pathname={pathname} onClick={onLinkClick} />

      <div className="p-4 border-t border-border shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-200 grid place-items-center text-sm font-semibold">JC</div>
          <div className="text-sm">
            <div className="font-medium leading-tight">João Cunha</div>
            <div className="text-xs text-muted">Admin</div>
          </div>
        </div>
      </div>
    </>
  );
}

export function MobileTopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  return (
    <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-card border-b border-border">
      <button
        onClick={onOpenMenu}
        className="p-2 -ml-2 rounded-md hover:bg-slate-100 text-foreground"
        aria-label="Abrir menu"
      >
        <Menu size={20} />
      </button>
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-md bg-accent text-white grid place-items-center font-bold text-sm">C</div>
        <div className="font-semibold text-sm">Chutebox Algarve</div>
      </div>
      <div className="w-8" />
    </header>
  );
}

export function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-border bg-card flex-col h-screen sticky top-0">
        <SidebarContent pathname={pathname} />
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 modal-fade">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-card border-r border-border flex flex-col modal-pop">
            <div className="absolute top-3 right-3">
              <button
                onClick={onClose}
                className="p-2 rounded-md hover:bg-slate-100 text-muted"
                aria-label="Fechar menu"
              >
                <X size={18} />
              </button>
            </div>
            <SidebarContent pathname={pathname} onLinkClick={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <MobileTopBar onOpenMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
