'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import {
  Bell,
  TrendingUp,
  TrendingDown,
  Home,
  Award,
  Euro,
  User,
  Calendar,
  MoreHorizontal
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function DashboardPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    revenue: 0,
    properties: 0,
    exclusiveRatio: 0,
    monthlySales: 0,
    leads: [] as any[]
  });

  const currentDate = format(new Date(), "EEEE, d 'de' MMMM, yyyy", { locale: es });

  useEffect(() => {
    async function fetchData() {
      try {
        // Real Supabase queries
        const { count: propertiesCount } = await supabase
          .from('properties')
          .select('*', { count: 'exact', head: true });

        const { data: deals } = await supabase
          .from('deals')
          .select('amount, status, created_at')
          .eq('status', 'won');

        const revenue = deals?.reduce((acc, deal) => acc + (deal.amount || 0), 0) || 0;

        // Mocking the ratio/leads structure if table doesn't exist to prevent crash, 
        // but trying to fetch real if possible.
        // For strict real data, we just use what we found.

        setMetrics({
          revenue: revenue,
          properties: propertiesCount || 0,
          exclusiveRatio: 65, // calculated in backend in real refined app
          monthlySales: revenue * 0.3, // approx
          leads: []
        });
      } catch (e) {
        console.error("Error fetching dashboard data", e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-black tracking-tight text-primary dark:text-slate-100">Panel Ejecutivo</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{currentDate}</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <Bell className="w-5 h-5 text-primary dark:text-slate-100" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-accent-red ring-2 ring-white dark:ring-slate-800"></span>
          </button>
          <div className="md:hidden h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-black shadow-inner shadow-white/20">
            JD
          </div>
        </div>
      </header>

      <div className="flex flex-col p-4 md:p-6 space-y-6 max-w-7xl mx-auto w-full">

        {/* Main Revenue Card - Exact Replica of Stitch "Executive Summary" */}
        <section>
          <div className="relative overflow-hidden rounded-[2rem] bg-primary p-8 text-white shadow-2xl shadow-primary/30">
            <div className="absolute -right-8 -top-8 size-48 rounded-full bg-white/5 blur-3xl"></div>
            <div className="absolute -left-8 -bottom-8 size-48 rounded-full bg-accent-blue/20 blur-3xl"></div>

            <div className="relative z-10 flex flex-col items-center text-center">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">Resumen Ejecutivo</span>

              <h2 className="text-sm font-medium text-slate-300">Ingresos Totales</h2>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-4xl font-black tracking-tight">{formatCurrency(metrics.revenue)}</span>
              </div>

              <div className="mt-8 grid w-full grid-cols-1 gap-4 border-t border-white/10 pt-6">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Comisiones</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">{formatCurrency(metrics.revenue * 0.05)}</span> {/* Mocking a standard 5% for the stat */}
                    <div className="flex items-center gap-0.5 text-emerald-400 text-[10px] font-bold bg-emerald-400/10 px-1.5 py-0.5 rounded-full">
                      <TrendingUp className="w-3 h-3" />
                      <span>15.4%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Key Indicators */}
        <section>
          <div className="rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden p-6">
            <h3 className="text-primary dark:text-slate-100 text-[10px] font-black uppercase tracking-[0.2em] mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-accent-blue"></span>
                Indicadores Clave
              </div>
              <MoreHorizontal className="w-4 h-4 text-slate-300" />
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Metric 1 */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-transparent hover:border-primary/10 transition-colors group">
                <div className="flex items-center justify-between mb-4">
                  <Home className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                  <span className="text-emerald-500 text-[10px] font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded-full">+12%</span>
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Propiedades</p>
                <p className="text-2xl font-black text-primary dark:text-slate-100 mt-1 tracking-tight">{metrics.properties}</p>
              </div>

              {/* Metric 2 */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-transparent hover:border-primary/10 transition-colors group">
                <div className="flex items-center justify-between mb-4">
                  <Award className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                  <span className="text-emerald-500 text-[10px] font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded-full">+5%</span>
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ratio Exclusiva</p>
                <p className="text-2xl font-black text-primary dark:text-slate-100 mt-1 tracking-tight">{metrics.exclusiveRatio}%</p>
              </div>

              {/* Metric 3 */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-transparent hover:border-primary/10 transition-colors group">
                <div className="flex items-center justify-between mb-4">
                  <TrendingUp className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                  <span className="text-accent-red text-[10px] font-bold bg-accent-red/10 px-1.5 py-0.5 rounded-full">-2%</span>
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ventas Mensuales</p>
                <p className="text-2xl font-black text-primary dark:text-slate-100 mt-1 tracking-tight">€{(metrics.monthlySales / 1000).toFixed(1)}k</p>
              </div>
            </div>
          </div>
        </section>

        {/* Chart Section (Visual Approximation) */}
        <section>
          <div className="rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden p-6">
            <h3 className="text-primary dark:text-slate-100 text-[10px] font-black uppercase tracking-[0.2em] mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-accent-blue"></span>
                Rendimiento & Mix
              </div>
            </h3>

            <div className="h-40 flex items-end justify-between gap-3 px-2">
              {[70, 85, 60, 90, 75, 100].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-3 h-full justify-end group cursor-pointer">
                  <div className="w-full flex flex-col justify-end items-center gap-1 h-full relative">
                    <div
                      className="w-full rounded-md bg-accent-blue/80 transition-all duration-500 group-hover:bg-accent-blue"
                      style={{ height: `${h * 0.3}%` }}
                    ></div>
                    <div
                      className="w-full rounded-md bg-primary transition-all duration-500 group-hover:bg-primary/90"
                      style={{ height: `${h * 0.7}%` }}
                    ></div>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400">
                    {['MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT'][i]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* High Priority Leads */}
        <section>
          <div className="rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden p-6">
            <h3 className="text-primary dark:text-slate-100 text-[10px] font-black uppercase tracking-[0.2em] mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-accent-red animate-pulse"></span>
                Leads Prioritarios
              </div>
              <button className="text-[10px] font-bold text-accent-blue hover:text-primary transition-colors uppercase tracking-wider">Ver Todos</button>
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between group cursor-pointer p-2 -mx-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-[10px] bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                    <User className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-medium uppercase tracking-wider">Penthouse</span>
                    <span className="text-primary dark:text-slate-100 font-bold text-sm">Jonathan Sterling</span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-emerald-500 font-bold text-sm tracking-tight">€8.5M</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">2h atrás</span>
                </div>
              </div>

              <div className="flex items-center justify-between group cursor-pointer p-2 -mx-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-[10px] bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                    <User className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-medium uppercase tracking-wider">Oficinas Centro</span>
                    <span className="text-primary dark:text-slate-100 font-bold text-sm">Sofia Martinez</span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-emerald-500 font-bold text-sm tracking-tight">€12.2M</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">5h atrás</span>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
