'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Settings, ShieldCheck, LogOut, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ConfiguracionPage() {
    const supabase = createClient();
    const router = useRouter();
    const [newPassword, setNewPassword] = useState('');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleChangePassword = async () => {
        if (!newPassword || newPassword.length < 6) {
            setMessage({ type: 'error', text: 'La contraseña debe tener al menos 6 caracteres.' });
            return;
        }
        setSaving(true);
        setMessage(null);

        const { error } = await supabase.auth.updateUser({ password: newPassword });

        if (error) {
            setMessage({ type: 'error', text: error.message });
        } else {
            setMessage({ type: 'success', text: '¡Contraseña actualizada correctamente!' });
            setNewPassword('');
        }
        setSaving(false);
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    return (
        <div className="flex flex-col min-h-screen p-4 md:p-6 space-y-6">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl">
                <h1 className="text-xl font-black tracking-tight text-primary flex items-center gap-2">
                    <Settings className="w-5 h-5 text-accent-blue" />
                    Configuración
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                    Preferencias de cuenta y sistema
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* General */}
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                            <Settings className="w-5 h-5 text-slate-400" />
                        </div>
                        <h3 className="text-sm font-black text-primary">General</h3>
                    </div>
                    <div className="grid gap-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Idioma</Label>
                        <Input value="Español (ES)" readOnly className="h-12 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-400 cursor-not-allowed" />
                    </div>
                    <div className="grid gap-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tema</Label>
                        <Input value="Claro" readOnly className="h-12 bg-slate-50 border-none rounded-2xl text-sm font-bold text-slate-400 cursor-not-allowed" />
                    </div>
                </div>

                {/* Security */}
                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-accent-blue/10 rounded-xl flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5 text-accent-blue" />
                        </div>
                        <h3 className="text-sm font-black text-primary">Seguridad</h3>
                    </div>

                    {message && (
                        <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                            {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                            {message.text}
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nueva Contraseña</Label>
                        <Input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Mínimo 6 caracteres"
                            className="h-12 bg-slate-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                        />
                    </div>
                    <Button
                        onClick={handleChangePassword}
                        disabled={saving}
                        className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold shadow-md"
                    >
                        {saving ? 'Guardando...' : 'Cambiar Contraseña'}
                    </Button>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-white p-6 rounded-[2rem] border border-red-100 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h3 className="text-sm font-black text-red-500 flex items-center gap-2">
                            <LogOut className="w-4 h-4" />
                            Cerrar Sesión
                        </h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Cierra tu sesión actual en este dispositivo.</p>
                    </div>
                    <Button
                        variant="outline"
                        onClick={handleLogout}
                        className="rounded-xl font-bold text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Desconectar
                    </Button>
                </div>
            </div>
        </div>
    );
}
