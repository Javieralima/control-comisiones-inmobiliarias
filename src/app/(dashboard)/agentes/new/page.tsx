"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/store"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Agent, UserRole, ContractType } from "@/lib/types"

export default function NuevoAgentePage() {
    const router = useRouter()
    const { refreshData } = useApp()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)

        const formData = new FormData(e.currentTarget)

        const newAgent: Agent = {
            id: crypto.randomUUID(),
            nombre: formData.get("nombre") as string,
            email: formData.get("email") as string,
            rol: formData.get("rol") as UserRole,
            tipo_contrato: formData.get("tipo_contrato") as ContractType,
            estado: "ACTIVO",
            config_fiscal: {
                retencion_irpf: parseFloat(formData.get("retencion_irpf") as string),
                impuesto_indirecto: parseFloat(formData.get("impuesto_indirecto") as string),
                nombre_impuesto_indirecto: formData.get("nombre_impuesto_indirecto") as string
            }
        }

        try {
            const { error } = await supabase.from('agents').insert(newAgent)
            if (error) throw error

            await refreshData()
            router.push("/agentes")
        } catch (error) {
            console.error("Error creating agent:", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Nuevo Agente</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Datos del Agente</CardTitle>
                    <CardDescription>Información personal y configuración fiscal.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="nombre">Nombre Completo</Label>
                                    <Input id="nombre" name="nombre" required placeholder="Ej. Juan Pérez" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" name="email" type="email" required placeholder="juan@inmo.com" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="rol">Rol</Label>
                                    <Select name="rol" defaultValue="COMERCIAL" required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecciona un rol" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="COMERCIAL">Comercial</SelectItem>
                                            <SelectItem value="COORDINADOR">Coordinador</SelectItem>
                                            <SelectItem value="ADMIN">Administrador</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="tipo_contrato">Tipo de Contrato</Label>
                                    <Select name="tipo_contrato" defaultValue="AUTONOMO" required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecciona tipo" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="AUTONOMO">Autónomo</SelectItem>
                                            <SelectItem value="ASALARIADO">Asalariado</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="border-t pt-4">
                                <h3 className="mb-4 text-sm font-medium">Configuración Fiscal</h3>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="retencion_irpf">% Retención IRPF</Label>
                                        <Input id="retencion_irpf" name="retencion_irpf" type="number" step="0.1" defaultValue="15.0" required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="nombre_impuesto_indirecto">Nombre Impuesto</Label>
                                        <Select name="nombre_impuesto_indirecto" defaultValue="IVA" required>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="IVA">IVA</SelectItem>
                                                <SelectItem value="IGIC">IGIC</SelectItem>
                                                <SelectItem value="EXENTO">Exento</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="impuesto_indirecto">% Impuesto</Label>
                                        <Input id="impuesto_indirecto" name="impuesto_indirecto" type="number" step="0.1" defaultValue="21.0" required />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Button type="button" variant="outline" onClick={() => router.back()}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? "Guardando..." : "Crear Agente"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
