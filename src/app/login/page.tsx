"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Building, Mail, Lock, AlertCircle, Loader2 } from "lucide-react"

export default function LoginPage() {
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [googleLoading, setGoogleLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [isRegistering, setIsRegistering] = useState(false)
    const [successMsg, setSuccessMsg] = useState<string | null>(null)

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setSuccessMsg(null)

        try {
            if (isRegistering) {
                const { error: authError } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/callback`,
                    }
                })
                if (authError) throw authError
                setSuccessMsg("¡Registro exitoso! Revisa tu correo para confirmar si es necesario, o inicia sesión.")
                setIsRegistering(false) // toggle back to login
            } else {
                const { error: authError } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                })
                if (authError) throw authError

                router.push("/")
                router.refresh()
            }
        } catch (err: any) {
            setError(err.message || (isRegistering ? "Error al registrar" : "Error al iniciar sesión"))
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform()) {
            setError("El inicio de sesión social requiere configuración de dominio. Por favor, usa tu email.")
            return
        }

        setGoogleLoading(true)
        setError(null)

        try {
            const { error: authError } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                },
            })

            if (authError) throw authError
            // Note: If successful, it performs a redirect so it never reaches here.
        } catch (err: any) {
            setError(err.message || "Error conectando con Google")
            setGoogleLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 items-center justify-center p-4">
            <div className="w-full max-w-sm space-y-8">
                <div className="flex flex-col items-center space-y-4 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-primary text-white shadow-xl shadow-primary/30">
                        <Building className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-2xl font-black tracking-tight text-primary dark:text-slate-100">
                            Echo Inmo
                        </h1>
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                            Gestión Premium de Agentes
                        </p>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-6">
                    <div className="space-y-4">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-14 rounded-2xl font-bold bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-sm flex items-center justify-center gap-3"
                            onClick={handleGoogleLogin}
                            disabled={googleLoading || loading}
                        >
                            {googleLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                            )}
                            Continuar con Google
                        </Button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-slate-100 dark:border-slate-800" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white dark:bg-slate-900 px-3 text-slate-400 font-bold tracking-widest text-[9px]">
                                    o usa tu email
                                </span>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleEmailAuth} className="space-y-5">
                        {error && (
                            <div className="p-4 rounded-xl bg-accent-red/10 text-accent-red text-xs font-bold flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <p>{error}</p>
                            </div>
                        )}
                        {successMsg && (
                            <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-600 text-xs font-bold flex items-center gap-2">
                                <p>{successMsg}</p>
                            </div>
                        )}
                        <div className="space-y-2 relative">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">
                                Correo Electrónico
                            </Label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <Input
                                    type="email"
                                    placeholder="tu@email.com"
                                    className="pl-12 h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold w-full"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2 relative">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">
                                Contraseña
                            </Label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    className="pl-12 h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold w-full"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <Button type="submit" disabled={loading || googleLoading} className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold shadow-xl shadow-primary/20">
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isRegistering ? "Crear Cuenta" : "Iniciar Sesión")}
                            </Button>
                        </div>
                    </form>
                </div>

                <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {isRegistering ? "¿Ya tienes cuenta?" : "¿No tienes cuenta?"}
                    <button
                        type="button"
                        onClick={() => setIsRegistering(!isRegistering)}
                        className="text-primary hover:underline ml-1 uppercase"
                    >
                        {isRegistering ? "Inicia Sesión" : "Regístrate"}
                    </button>
                </p>
            </div>
        </div>
    )
}
