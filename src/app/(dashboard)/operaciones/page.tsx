'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Search, Calendar, FileText, CheckCircle, Clock, Briefcase } from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function OperacionesPage() {
    const supabase = createClient();
    const [operations, setOperations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOperations();
    }, []);

    async function fetchOperations() {
        setLoading(true);
        const { data } = await supabase.from('operations').select('*').order('created_at', { ascending: false });
        if (!data) {
            setOperations([]);
        } else {
            setOperations(data);
        }
        setLoading(false);
    }

    return (
        <div className="flex flex-col min-h-screen p-4 md:p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white  p-6 rounded-[2rem] border border-slate-100  shadow-xl">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-primary  flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-accent-blue" />
                        Operaciones
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                        Seguimiento de ventas y alquileres
                    </p>
                </div>

                <Link href="/operaciones/new">
                    <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md border border-primary/20 font-bold px-6 py-4 h-auto transition-all hover:scale-[1.02] active:scale-[0.98]">
                        <Plus className="w-5 h-5 mr-2" />
                        Nueva Operación
                    </Button>
                </Link>
            </div>

            <div className="grid gap-4">
                {loading ? <p className="text-center text-slate-400 py-10 font-bold text-sm tracking-wide">Cargando operaciones...</p> : operations.length === 0 ? (
                    <div className="text-center py-16">
                        <Briefcase className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                        <p className="text-slate-400 font-bold text-sm">No hay operaciones aún.</p>
                        <p className="text-slate-300 text-xs mt-1">Crea tu primera operación con el botón de arriba.</p>
                    </div>
                ) : operations.map((op) => (
                    <Link key={op.id} href={`/operaciones/details?id=${op.id}`}>
                        <div className="group rounded-2xl bg-white  border border-slate-100  shadow-sm hover:shadow-xl hover:border-accent-blue/30 transition-all p-5 flex flex-col md:flex-row gap-6 relative overflow-hidden h-full cursor-pointer">

                            {/* Status Indicator Bar */}
                            <div className={cn("absolute left-0 top-0 bottom-0 w-1", op.estado === 'COBRADA' ? 'bg-emerald-500' : 'bg-accent-blue')}></div>

                            <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50  px-2 py-1 rounded-md border border-slate-200 ">
                                        {op.referencia}
                                    </span>
                                    <span className={cn("text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full", op.estado === 'COBRADA' ? 'bg-emerald-400/10 text-emerald-500' : 'bg-accent-blue/10 text-accent-blue')}>
                                        {op.estado}
                                    </span>
                                </div>
                                <h3 className="text-lg font-black text-primary  tracking-tight">{op.direccion_inmueble}</h3>
                                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {op.fecha_firma ? format(new Date(op.fecha_firma), 'd MMM yyyy', { locale: es }) : '-'}
                                </div>
                            </div>

                            <div className="flex flex-col items-end gap-1 justify-center min-w-[140px] border-t md:border-t-0 md:border-l border-slate-100  pt-4 md:pt-0 md:pl-6">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right w-full">Valor Venta</div>
                                <div className="text-xl font-black text-primary  tracking-tight text-right w-full">
                                    {formatCurrency(op.precio_venta || 0)}
                                </div>
                                <div className="text-[10px] font-black text-accent-blue uppercase tracking-widest flex items-center gap-1 bg-accent-blue/10 px-2.5 py-1 rounded-full mt-2">
                                    Com: {formatCurrency(op.comision_total_agencia || 0)}
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
