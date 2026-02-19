'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Bell, CheckCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function NotificationsPage() {
    const notifications = [
        { id: 1, title: 'Nueva Propiedad Asignada', message: 'Has sido asignado a "Villa en Costa Adeje".', time: '2h', high: true },
        { id: 2, title: 'Comisión Aprobada', message: 'La operación #OP-2023-042 ha sido liquidada.', time: '1d', high: false },
        { id: 3, title: 'Recordatorio de Visita', message: 'Visita programada para mañana a las 10:00.', time: '2d', high: false },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-gray-50/50 p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-display text-navy">Notificaciones</h1>
                    <p className="text-gray-500 text-sm font-body">Centro de alertas y avisos</p>
                </div>
                <Button variant="ghost" className="text-gray-500 hover:text-navy">Marcar todo como leído</Button>
            </div>

            <div className="space-y-4">
                {notifications.map((notif) => (
                    <Card key={notif.id} className={cn("border-l-4 transition-all hover:shadow-md bg-white", notif.high ? "border-l-red-500" : "border-l-[#1F7A8C]")}>
                        <CardContent className="p-4 flex items-start gap-4">
                            <div className={cn("h-10 w-10 rounded-full flex items-center justify-center shrink-0", notif.high ? "bg-red-50 text-red-500" : "bg-cyan-50 text-[#1F7A8C]")}>
                                {notif.high ? <AlertTriangle className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-base font-bold text-navy font-display">{notif.title}</h3>
                                    <span className="text-xs text-gray-400 font-body">{notif.time}</span>
                                </div>
                                <p className="text-sm text-gray-600 mt-1 font-body">{notif.message}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
