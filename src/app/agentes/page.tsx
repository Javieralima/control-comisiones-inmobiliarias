'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Users, Mail } from 'lucide-react';

export default function AgentesPage() {
    return (
        <div className="flex flex-col min-h-screen p-4 md:p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-xl">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-primary dark:text-slate-100 flex items-center gap-2">
                        <Users className="w-5 h-5 text-accent-blue" />
                        Gestión de Equipo
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                        Administración de usuarios y roles
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Placeholder Team Members */}
                {[
                    { name: 'Javier Doe', role: 'COORDINADOR', email: 'javier@echo.inc' },
                    { name: 'Sofia M.', role: 'COMERCIAL', email: 'sofia@echo.inc' },
                    { name: 'Miguel A.', role: 'COMERCIAL', email: 'miguel@echo.inc' },
                ].map((member, i) => (
                    <div key={i} className="group rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-accent-blue/30 transition-all p-6 cursor-pointer flex items-center gap-4">
                        <div className="h-14 w-14 rounded-full bg-primary flex items-center justify-center text-white font-black text-lg shadow-inner shadow-white/20">
                            {member.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <h3 className="text-base font-black text-primary dark:text-slate-100 truncate">{member.name}</h3>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-[9px] font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 px-2 py-0.5 rounded-md uppercase tracking-widest">{member.role}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest group-hover:text-accent-blue transition-colors truncate">
                                <Mail className="w-3.5 h-3.5 shrink-0" /> {member.email}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
