'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Fingerprint } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function LoginPage() {
    const router = useRouter();
    const supabase = createClient();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            router.push('/');
            router.refresh();
        }
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-white via-[#e8eef3] to-[#0B1F3B] px-6">

            {/* Background Decor */}
            <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-[#0B1F3B] to-transparent opacity-80 pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-[#D32F2F]/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen" />

            {/* Header */}
            <div className="absolute top-12 left-0 w-full flex flex-col items-center animate-fade-in-down z-10">
                <h1 className="font-display text-3xl font-bold text-[#0B1F3B] tracking-wide mb-1 drop-shadow-sm">Echo Inmo</h1>
                <div className="h-1 w-12 bg-[#D32F2F] rounded-full opacity-90"></div>
            </div>

            {/* Login Card */}
            <div className="w-full max-w-[400px] bg-white/90 backdrop-blur-xl rounded-xl p-8 flex flex-col items-center z-10 relative shadow-2xl border border-white/50">
                <div className="mb-8 text-center">
                    <h2 className="text-[#0B1F3B] text-2xl font-bold leading-tight tracking-tight font-display">Acceso Ejecutivo</h2>
                    <p className="text-gray-500 text-sm mt-2 font-body">Gestión de rentabilidad y leads de alto nivel</p>
                </div>

                <form onSubmit={handleLogin} className="w-full space-y-5">
                    {error && (
                        <div className="p-3 text-sm text-red-500 bg-red-50 rounded-lg border border-red-100">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col w-full space-y-2">
                        <label className="text-gray-700 text-xs font-bold uppercase tracking-wider ml-1">Correo Electrónico</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#0B1F3B] transition-colors w-5 h-5" />
                            <Input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="pl-12 h-14 bg-gray-50 border-gray-200 focus:bg-white text-base"
                                placeholder="ejecutivo@empresa.com"
                                type="email"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex flex-col w-full space-y-2">
                        <div className="flex justify-between items-center ml-1">
                            <label className="text-gray-700 text-xs font-bold uppercase tracking-wider">Contraseña</label>
                            <a className="text-[#D32F2F] text-xs font-semibold hover:underline cursor-pointer">¿Olvidó su clave?</a>
                        </div>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#0B1F3B] transition-colors w-5 h-5" />
                            <Input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="pl-12 pr-12 h-14 bg-gray-50 border-gray-200 focus:bg-white text-base"
                                placeholder="••••••••"
                                type={showPassword ? "text" : "password"}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0B1F3B] transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2 pt-1">
                        <input
                            className="rounded border-gray-300 text-[#0B1F3B] focus:ring-[#0B1F3B] h-4 w-4"
                            id="remember"
                            type="checkbox"
                        />
                        <label className="text-gray-600 text-sm font-medium" htmlFor="remember">Mantener sesión activa</label>
                    </div>

                    <Button
                        className="w-full h-14 text-lg font-bold shadow-lg mt-4 flex items-center justify-center gap-2 group"
                        type="submit"
                        disabled={loading}
                    >
                        <span>{loading ? 'Accediendo...' : 'Acceder al Sistema'}</span>
                        {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                    </Button>
                </form>

                <div className="mt-8 flex flex-col items-center text-gray-400">
                    <Fingerprint className="w-10 h-10 mb-2 cursor-pointer hover:text-[#0B1F3B] transition-colors" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">Usar Identificación Biométrica</p>
                </div>
            </div>

            <div className="mt-8 flex items-center gap-2 text-white/80 z-10">
                <ShieldCheck className="w-4 h-4" />
                <p className="text-[10px] font-bold uppercase tracking-widest">Servidor Seguro • AES-256</p>
            </div>
        </div>
    );
}
