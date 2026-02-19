'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Settings, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ConfiguracionPage() {
    return (
        <div className="flex flex-col min-h-screen bg-gray-50/50 p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-display text-navy">Configuración</h1>
                    <p className="text-gray-500 text-sm font-body">Preferencias de cuenta y sistema</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="hover:shadow-md transition-shadow border-gray-100 bg-white">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <Settings className="w-5 h-5 text-gray-400" />
                            <h3 className="text-lg font-bold font-display text-navy">General</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="grid gap-1">
                                <label className="text-xs font-bold font-body text-gray-500 uppercase">Idioma</label>
                                <Input value="Español (ES)" readOnly className="bg-gray-50 text-gray-400 cursor-not-allowed border-gray-100" />
                            </div>
                            <div className="grid gap-1">
                                <label className="text-xs font-bold font-body text-gray-500 uppercase">Tema</label>
                                <Input value="Sistema" readOnly className="bg-gray-50 text-gray-400 cursor-not-allowed border-gray-100" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow border-gray-100 bg-white">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <ShieldCheck className="w-5 h-5 text-primary" />
                            <h3 className="text-lg font-bold font-display text-navy">Seguridad</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="grid gap-1">
                                <label className="text-xs font-bold font-body text-gray-500 uppercase">Contraseña</label>
                                <Button variant="outline" className="w-full justify-start text-left font-normal text-gray-600 border-gray-200">
                                    Cambiar contraseña...
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
