"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Users,
    LayoutDashboard,
    Home,
    Briefcase,
    Calculator,
    Settings,
    LogOut,
    Bell
} from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
    {
        title: "Panel Ejecutivo",
        icon: LayoutDashboard,
        href: "/",
    },
    {
        title: "Propiedades",
        icon: Home,
        href: "/propiedades",
    },
    {
        title: "Operaciones",
        icon: Briefcase,
        href: "/operaciones",
    },
    {
        title: "Agentes",
        icon: Users,
        href: "/agentes",
    },
    {
        title: "Calculadora",
        icon: Calculator,
        href: "/liquidaciones",
    },
    {
        title: "Configuración",
        icon: Settings,
        href: "/configuracion",
    },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="flex flex-col h-full bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 font-display border-r border-slate-200 dark:border-slate-800">
            <div className="p-6 flex items-center justify-center">
                <h1 className="text-xl font-black tracking-tight text-primary dark:text-slate-100 flex items-center gap-2">
                    <span className="bg-primary text-white p-2 rounded-xl shadow-md border border-primary/20">
                        <Briefcase className="w-5 h-5" />
                    </span>
                    Echo Inmo
                </h1>
            </div>

            <div className="flex-1 overflow-y-auto py-2 px-4 space-y-1 no-scrollbar">
                <div className="mb-4 px-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                    Menu Principal
                </div>
                {menuItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group font-bold text-sm",
                                isActive
                                    ? "bg-white dark:bg-slate-800 text-primary dark:text-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-700"
                                    : "text-slate-500 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-primary dark:hover:text-white"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5", isActive ? "text-primary dark:text-white" : "text-slate-400 group-hover:text-primary dark:group-hover:text-white")} />
                            <span>{item.title}</span>
                        </Link>
                    );
                })}
            </div>

            <div className="p-4 space-y-2 mt-auto">
                <div className="mb-2 px-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-4">
                    Cuenta
                </div>
                <Link
                    href="/notifications"
                    className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 font-bold text-sm text-slate-500 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-primary dark:hover:text-white"
                    )}
                >
                    <Bell className="w-5 h-5 text-slate-400" />
                    <span>Notificaciones</span>
                </Link>
                <button
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm text-slate-500 hover:bg-accent-red/10 hover:text-accent-red transition-colors"
                    onClick={() => {
                        // Actual auth logout logic will go here
                        console.log("Logout triggered");
                    }}
                >
                    <LogOut className="w-5 h-5" />
                    <span>Cerrar Sesión</span>
                </button>

                <div className="mt-4 flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-black text-sm shadow-inner shadow-white/20">
                        JD
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-sm font-black text-primary dark:text-slate-100 truncate">Javier Doe</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 truncate">Coordinador</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
