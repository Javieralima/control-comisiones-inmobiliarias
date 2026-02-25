"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { AppProvider } from "@/lib/store";
import { Menu, X, Briefcase } from "lucide-react";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <AppProvider>
            <div className="flex h-screen overflow-hidden bg-background-light">
                {/* Mobile Header */}
                <div
                    className="md:hidden absolute top-0 left-0 right-0 bg-primary z-40 flex items-center justify-between px-4 border-b border-slate-800 mobile-safe-header"
                >
                    <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                        <span className="bg-white text-primary p-1.5 rounded-lg shadow-md border border-white/20">
                            <Briefcase className="w-4 h-4" />
                        </span>
                        Echo Inmo
                    </h1>
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-2 text-white hover:bg-white/10 rounded-xl"
                    >
                        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Sidebar (Desktop + Mobile Overlay) */}
                <aside className={`
                    fixed inset-y-0 left-0 z-50 w-64 shadow-2xl transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
                    ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
                `}>
                    <Sidebar onMobileClose={() => setIsMobileMenuOpen(false)} />
                </aside>

                {/* Mobile overlay backdrop */}
                {isMobileMenuOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />
                )}

                <main className="flex-1 overflow-y-auto w-full relative md:pt-0 pt-[calc(4rem+env(safe-area-inset-top))]">
                    {children}
                </main>
            </div>
        </AppProvider>
    );
}
