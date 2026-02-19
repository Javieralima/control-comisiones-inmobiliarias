'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export default function RegisterPage() {
    const router = useRouter();
    const supabase = createClient();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    role: 'COMERCIAL', // Default role
                },
            },
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            // User created, redirect or show success
            // In Supabase, if email confirmation is on, we should show a message.
            // Assuming auto-confirm or just redirecting for MVP.
            router.push('/');
        }
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-white via-[#e8eef3] to-[#0B1F3B] px-6">

            <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-[#0B1F3B] to-transparent opacity-80 pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-[#D32F2F]/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen" />

            <div className="absolute top-12 left-0 w-full flex flex-col items-center animate-fade-in-down z-10">
                <h1 className="font-display text-3xl font-bold text-[#0B1F3B] tracking-wide mb-1 drop-shadow-sm">Echo Inmo</h1>
                <div className="h-1 w-12 bg-[#D32F2F] rounded-full opacity-90"></div>
            </div>

            <div className="w-full max-w-[400px] bg-white/90 backdrop-blur-xl rounded-xl p-8 flex flex-col items-center z-10 relative shadow-2xl border border-white/50">
                <div className="mb-6 text-center">
                    <h2 className="text-[#0B1F3B] text-2xl font-bold leading-tight tracking-tight font-display">Crear Cuenta</h2>
                    <p className="text-gray-500 text-sm mt-2 font-body">Únete al equipo premium</p>
                </div>

                <form onSubmit={handleRegister} className="w-full space-y-4">
                    {error && (
                        <div className="p-3 text-sm text-red-500 bg-red-50 rounded-lg border border-red-100">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col w-full space-y-1">
                        <label className="text-gray-700 text-xs font-bold uppercase tracking-wider ml-1">Nombre Completo</label>
                        <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#0B1F3B] transition-colors w-5 h-5" />
                            <Input
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="pl-12 h-12 bg-gray-50 border-gray-200 focus:bg-white text-base"
                                placeholder="Juan Pérez"
                                type="text"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex flex-col w-full space-y-1">
                        <label className="text-gray-700 text-xs font-bold uppercase tracking-wider ml-1">Correo Electrónico</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#0B1F3B] transition-colors w-5 h-5" />
                            <Input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="pl-12 h-12 bg-gray-50 border-gray-200 focus:bg-white text-base"
                                placeholder="ejecutivo@empresa.com"
                                type="email"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex flex-col w-full space-y-1">
                        <label className="text-gray-700 text-xs font-bold uppercase tracking-wider">Contraseña</label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#0B1F3B] transition-colors w-5 h-5" />
                            <Input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="pl-12 pr-12 h-12 bg-gray-50 border-gray-200 focus:bg-white text-base"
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

                    <Button
                        className="w-full h-12 text-lg font-bold shadow-lg mt-2 flex items-center justify-center gap-2 group"
                        type="submit"
                        disabled={loading}
                    >
                        <span>{loading ? 'Creando...' : 'Registrar'}</span>
                        {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                    </Button>

                    <div className="text-center mt-4">
                        <Link href="/login" className="text-sm text-gray-500 hover:text-[#D32F2F] font-medium">
                            ¿Ya tienes cuenta? Inicia Sesión
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
