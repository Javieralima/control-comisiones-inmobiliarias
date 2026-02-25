"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import { createClient } from "@/lib/supabase/client";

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

export function Sidebar({ onMobileClose }: { onMobileClose?: () => void }) {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();
    const [userName, setUserName] = useState("");
    const [userEmail, setUserEmail] = useState("");

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            const email = data.user?.email || "";
            setUserEmail(email);
            // Derive name from email: "javier.martinez@email.com" -> "Javier Martinez"
            const name = email.split("@")[0]
                .replace(/[._-]/g, " ")
                .split(" ")
                .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(" ");
            setUserName(name || "Usuario");
        });
    }, []);

    const initials = userName
        .split(" ")
        .slice(0, 2)
        .map((w: string) => w.charAt(0).toUpperCase())
        .join("");

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
        if (onMobileClose) onMobileClose();
    };

    return (
        <div className="flex flex-col h-full bg-primary text-slate-100 font-display border-r border-slate-800">
            <div className="p-6 flex items-center justify-center">
                <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                    <span className="bg-white text-primary p-2 rounded-xl shadow-md border border-white/20">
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
                            onClick={onMobileClose}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group font-bold text-sm",
                                isActive
                                    ? "bg-white/10 text-white shadow-sm ring-1 ring-white/20"
                                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-slate-500 group-hover:text-white")} />
                            <span>{item.title}</span>
                        </Link>
                    );
                })}
            </div>

            <div className="p-4 space-y-2 mt-auto">
                <div className="mb-2 px-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 border-t border-slate-800 pt-4">
                    Cuenta
                </div>
                <Link
                    href="/notifications"
                    className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 font-bold text-sm text-slate-400 hover:bg-white/5 hover:text-white"
                    )}
                >
                    <Bell className="w-5 h-5 text-slate-500" />
                    <span>Notificaciones</span>
                </Link>
                <button
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm text-slate-400 hover:bg-accent-red/10 hover:text-accent-red transition-colors"
                    onClick={handleLogout}
                >
                    <LogOut className="w-5 h-5" />
                    <span>Cerrar Sesión</span>
                </button>

                <div className="mt-4 flex items-center gap-3 px-4 py-3 bg-white/5 rounded-2xl border border-white/10 shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-white text-primary flex items-center justify-center font-black text-sm shadow-inner shadow-black/20">
                        {initials || "U"}
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-sm font-black text-white truncate">{userName || "Usuario"}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 truncate">{userEmail}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
