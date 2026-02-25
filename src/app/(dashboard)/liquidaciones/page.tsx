'use client';

import { Calculator, Wrench } from 'lucide-react';

export default function CalculadoraPage() {
    return (
        <div className="flex flex-col min-h-screen p-4 md:p-6 space-y-6">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl">
                <h1 className="text-xl font-black tracking-tight text-primary flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-accent-blue" />
                    Calculadora de Comisiones
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                    Simulación y liquidación de operaciones
                </p>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl p-8">
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-20 h-20 bg-accent-blue/10 rounded-full flex items-center justify-center mb-6">
                        <Wrench className="w-10 h-10 text-accent-blue" />
                    </div>
                    <h3 className="font-black text-lg text-primary">En Desarrollo</h3>
                    <p className="text-sm text-slate-400 mt-2 font-medium max-w-sm">
                        El motor de cálculo avanzado está siendo construido. Próximamente podrás simular repartos de comisiones directamente desde aquí.
                    </p>
                    <div className="mt-6 text-[10px] font-bold uppercase tracking-widest text-accent-blue bg-accent-blue/10 px-4 py-2 rounded-full">
                        Próximamente v2.0
                    </div>
                </div>
            </div>
        </div>
    );
}
