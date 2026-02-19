'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calculator } from 'lucide-react';

export default function CalculadoraPage() {
    return (
        <div className="flex flex-col min-h-screen bg-gray-50/50 p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-display text-navy">Calculadora de Comisiones</h1>
                    <p className="text-gray-500 text-sm font-body">Simulación y liquidación de operaciones</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-white border-gray-100 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calculator className="w-5 h-5 text-primary" />
                            Simulador
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-500 font-body">Seleccione una operación para calcular el reparto.</p>
                        {/* Simulation form would go here */}
                        <div className="mt-8 flex items-center justify-center p-8 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                            <p className="text-gray-400 font-medium font-body">Próximamente: Motor de cálculo v2</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
