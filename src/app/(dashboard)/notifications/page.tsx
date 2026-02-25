'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Bell, CheckCircle, AlertTriangle, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const INITIAL_NOTIFICATIONS = [
    { id: 1, title: 'Nueva Propiedad Asignada', message: 'Has sido asignado a "Villa en Costa Adeje".', time: '2h', high: true },
    { id: 2, title: 'Comisión Aprobada', message: 'La operación #OP-2023-042 ha sido liquidada.', time: '1d', high: false },
    { id: 3, title: 'Recordatorio de Visita', message: 'Visita programada para mañana a las 10:00.', time: '2d', high: false },
];

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

    const handleMarkAllRead = () => {
        setNotifications([]);
    };

    const handleDismiss = (id: number) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <div className="flex flex-col min-h-screen p-4 md:p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-primary flex items-center gap-2">
                        <Bell className="w-5 h-5 text-accent-blue" />
                        Notificaciones
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Centro de alertas y avisos</p>
                </div>
                {notifications.length > 0 && (
                    <Button
                        variant="ghost"
                        onClick={handleMarkAllRead}
                        className="text-slate-500 hover:text-primary font-bold text-xs uppercase tracking-widest"
                    >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Marcar todo como leído
                    </Button>
                )}
            </div>

            {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <Inbox className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="font-black text-lg text-primary">Sin notificaciones</h3>
                    <p className="text-sm text-slate-400 mt-1 font-medium">Estás al día. ¡Buen trabajo!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {notifications.map((notif) => (
                        <div
                            key={notif.id}
                            onClick={() => handleDismiss(notif.id)}
                            className={cn(
                                "rounded-2xl border-l-4 transition-all hover:shadow-md bg-white p-5 flex items-start gap-4 cursor-pointer group border border-slate-100 shadow-sm",
                                notif.high ? "border-l-red-500" : "border-l-accent-blue"
                            )}
                        >
                            <div className={cn("h-10 w-10 rounded-full flex items-center justify-center shrink-0", notif.high ? "bg-red-50 text-red-500" : "bg-accent-blue/10 text-accent-blue")}>
                                {notif.high ? <AlertTriangle className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-sm font-black text-primary">{notif.title}</h3>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{notif.time}</span>
                                </div>
                                <p className="text-xs text-slate-500 mt-1 font-medium">{notif.message}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
