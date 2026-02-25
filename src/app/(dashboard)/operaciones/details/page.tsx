"use client"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"

import { Suspense, useState } from "react"
import { notFound, useRouter, useSearchParams } from "next/navigation"
import { useApp } from "@/lib/store"
import { createClient } from "@/lib/supabase/client"
import { calculateCommissionDistribution } from "@/lib/commission-engine"
import { cn } from "@/lib/utils"

function OperationDetailContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { operations, agents, refreshData } = useApp()
    const supabase = createClient()
    const [deleting, setDeleting] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [updatingStatus, setUpdatingStatus] = useState(false)

    const id = searchParams.get("id")
    const operation = operations.find((op) => op.id === id)

    if (!operation) {
        return <div className="p-8">Operación no encontrada</div>
    }

    const calculation = calculateCommissionDistribution(operation, agents)

    // Encontrar participantes específicos para mostrar en el UI premium
    const agencySplit = calculation.margen_agencia
    const agencyPercent = (agencySplit / operation.comision_total_agencia) * 100

    const handleDelete = async () => {
        setDeleting(true)
        try {
            // Delete participants first
            await supabase.from('operation_participants').delete().eq('operacion_id', operation.id)
            // Then delete the operation
            const { error } = await supabase.from('operations').delete().eq('id', operation.id)
            if (error) throw error
            await refreshData()
            router.push('/operaciones')
        } catch (err) {
            console.error('Error deleting operation:', err)
            setDeleting(false)
            setShowDeleteConfirm(false)
        }
    }

    const handleValidate = async () => {
        setUpdatingStatus(true)
        try {
            const nextStatus = operation.estado === 'PENDIENTE' ? 'FIRMADA' : operation.estado === 'FIRMADA' ? 'COBRADA' : 'CERRADA'
            const { error } = await supabase.from('operations').update({ estado: nextStatus }).eq('id', operation.id)
            if (error) throw error
            await refreshData()
        } catch (err) {
            console.error('Error updating status:', err)
        } finally {
            setUpdatingStatus(false)
        }
    }

    return (
        <div className="min-h-screen bg-main-bg font-display pb-32">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-main-bg/95 backdrop-blur-sm px-6 h-20 flex items-center justify-between border-b border-input-border lg:px-8">
                <button onClick={() => router.back()} className="p-2 -ml-2 text-text-dark rounded-full hover:bg-white transition-colors">
                    <span className="material-symbols-outlined text-[24px]">arrow_back</span>
                </button>
                <h1 className="text-[17px] font-semibold text-text-dark font-sans tracking-tight">Detalle Operación</h1>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="p-2 -mr-2 text-text-dark rounded-full hover:bg-white transition-colors outline-none">
                            <span className="material-symbols-outlined text-[24px]">more_horiz</span>
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="cursor-pointer" onClick={() => router.push(`/operaciones/new?edit=${operation.id}`)}>
                            <span className="material-symbols-outlined mr-2 text-[20px]">edit</span>
                            Editar Operación
                        </DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer" onClick={() => {
                            alert('Funcionalidad de PDF próximamente disponible.')
                        }}>
                            <span className="material-symbols-outlined mr-2 text-[20px]">picture_as_pdf</span>
                            Descargar Informe
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600 focus:text-red-600 cursor-pointer" onClick={() => setShowDeleteConfirm(true)}>
                            <span className="material-symbols-outlined mr-2 text-[20px]">delete</span>
                            Eliminar
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </header>

            <main className="px-6 space-y-6 max-w-2xl mx-auto py-6">
                <div className="flex justify-between items-end py-1">
                    <div>
                        <span className="text-[13px] font-medium text-text-muted uppercase tracking-wide mb-1 block">Ref. Operación</span>
                        <p className="text-h1 text-deep-blue font-sans">{operation.referencia}</p>
                    </div>
                    <div className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-full border shadow-sm mb-1",
                        operation.estado === 'COBRADA' ? "bg-white border-input-border" : "bg-status-reserve-bg border-status-reserve-text/10"
                    )}>
                        <span className={cn(
                            "material-symbols-outlined text-sm font-bold",
                            operation.estado === 'COBRADA' ? "text-emerald-500" : "text-status-reserve-text"
                        )}>
                            {operation.estado === 'COBRADA' ? 'check_circle' : 'pending'}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wide text-text-dark">{operation.estado}</span>
                    </div>
                </div>

                {/* Property Card */}
                <div className="bg-white rounded-card shadow-soft-premium p-6 flex gap-5 border border-input-border">
                    <div className="w-20 h-20 rounded-xl bg-gray-100 overflow-hidden shrink-0 relative border border-input-border flex items-center justify-center text-gray-300">
                        <span className="material-symbols-outlined text-4xl">home</span>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                        <h3 className="font-semibold text-text-dark text-[16px] mb-1 line-clamp-1 font-sans">{operation.direccion_inmueble}</h3>
                        <div className="flex items-center gap-1.5 text-text-muted text-[14px] mb-2 font-light">
                            <span className="material-symbols-outlined text-[16px] text-text-muted">location_on</span>
                            <span className="truncate">{operation.direccion_inmueble}</span>
                        </div>
                        <p className="text-[18px] font-bold text-deep-blue font-sans">€{operation.precio_venta.toLocaleString()}</p>
                    </div>
                </div>

                {/* Financial Breakdown */}
                <div className="bg-white rounded-card shadow-soft-premium border border-input-border overflow-hidden">
                    <div className="p-6 border-b border-input-border bg-gray-50/30">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[15px] font-semibold text-text-muted">Comisión Total Agencia</span>
                            <span className="material-symbols-outlined text-text-muted text-[20px] font-light">info</span>
                        </div>
                        <div className="text-[32px] font-bold text-deep-blue font-sans tracking-tight">€{operation.comision_total_agencia.toLocaleString()}</div>
                    </div>

                    <div className="p-6 space-y-8">
                        {/* Splits */}
                        <div>
                            <h2 className="text-h2 text-text-dark mb-6 flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-accent-strong rounded-full"></span>
                                Distribución (Splits)
                            </h2>

                            {/* Agency Split */}
                            <div className="mb-5">
                                <style>{`.w-dynamic-agency { width: ${agencyPercent}%; }`}</style>
                                <div className="flex justify-between text-[15px] mb-2">
                                    <span className="text-text-dark font-regular">Agencia</span>
                                    <span className="text-text-dark font-semibold">€{agencySplit.toLocaleString()} ({agencyPercent.toFixed(0)}%)</span>
                                </div>
                                <div className="h-2.5 w-full bg-[#EDF2F4] rounded-full overflow-hidden">
                                    <div className="h-full bg-accent-strong w-dynamic-agency"></div>
                                </div>
                            </div>

                            {/* Agents Splits */}
                            {calculation.reparto_agentes.map((item, idx) => {
                                const percent = (item.base_comision / operation.comision_total_agencia) * 100
                                return (
                                    <div className="mb-5" key={idx}>
                                        <style>{`.w-dynamic-agent-${idx} { width: ${percent}%; }`}</style>
                                        <div className="flex justify-between text-[15px] mb-2">
                                            <span className="text-text-dark font-regular">{item.rol} <span className="text-text-muted">({item.agent_name})</span></span>
                                            <span className="text-text-dark font-semibold">€{item.base_comision.toLocaleString()} ({percent.toFixed(0)}%)</span>
                                        </div>
                                        <div className="h-2.5 w-full bg-[#EDF2F4] rounded-full overflow-hidden">
                                            <div className={`h-full bg-[#8E9CB2] w-dynamic-agent-${idx}`}></div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        <div className="border-t border-input-border"></div>

                        {/* Tax Breakdown for each agent */}
                        {calculation.reparto_agentes.map((item, idx) => (
                            <div key={idx}>
                                <h2 className="text-h2 text-text-dark mb-5 flex items-center gap-3">
                                    <span className="w-1.5 h-6 bg-deep-blue rounded-full"></span>
                                    Desglose Fiscal <span className="text-text-muted font-normal text-base ml-1">({item.agent_name})</span>
                                </h2>
                                <div className="bg-[#FAFBFC] rounded-xl p-5 border border-input-border">
                                    <table className="w-full text-[15px]">
                                        <tbody>
                                            <tr className="border-b border-input-border border-dashed">
                                                <td className="pb-3 text-text-muted">Base Imponible</td>
                                                <td className="pb-3 text-right font-medium text-text-dark">€{item.base_comision.toLocaleString()}</td>
                                            </tr>
                                            <tr className="border-b border-input-border border-dashed">
                                                <td className="py-3 text-text-muted">IRPF (-{item.impuestos.tipo_irpf}%)</td>
                                                <td className="py-3 text-right font-medium text-red-500">-€{item.impuestos.monto_irpf.toLocaleString()}</td>
                                            </tr>
                                            <tr className="border-b border-input-border border-dashed">
                                                <td className="py-3 text-text-muted">{item.impuestos.nombre_indirecto} (+{item.impuestos.tipo_indirecto}%)</td>
                                                <td className="py-3 text-right font-medium text-text-dark">+€{item.impuestos.monto_indirecto.toLocaleString()}</td>
                                            </tr>
                                            <tr>
                                                <td className="pt-4 font-bold text-deep-blue text-lg">Neto a Percibir</td>
                                                <td className="pt-4 text-right font-bold text-primary-mint text-[22px] font-sans">€{item.total_a_pagar.toLocaleString()}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-card shadow-soft-premium p-6 border border-input-border flex items-center justify-between group active:scale-[0.99] transition-transform cursor-pointer">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[#3B82F6] border border-[#DBEAFE]">
                            <span className="material-symbols-outlined text-[24px]">description</span>
                        </div>
                        <div>
                            <p className="text-[16px] font-bold text-text-dark mb-0.5">Factura Generada</p>
                            <p className="text-[13px] text-text-muted font-medium">Auto-generada con liquidación</p>
                        </div>
                    </div>
                    <span className="material-symbols-outlined text-text-muted group-hover:translate-x-1 transition-transform">chevron_right</span>
                </div>
            </main>

            {/* Delete Confirmation Overlay */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                    <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl space-y-4 text-center">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                            <span className="material-symbols-outlined text-red-500 text-[32px]">warning</span>
                        </div>
                        <h3 className="text-lg font-black text-slate-900">¿Eliminar operación?</h3>
                        <p className="text-sm text-slate-500">Esta acción no se puede deshacer. Se eliminarán todos los participantes asociados.</p>
                        <div className="flex gap-3 pt-2">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="flex-1 h-12 rounded-xl border border-slate-200 font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={deleting}
                                className="flex-1 h-12 rounded-xl bg-red-500 text-white font-bold shadow-lg shadow-red-500/20 hover:bg-red-600 transition-colors"
                            >
                                {deleting ? 'Eliminando...' : 'Sí, eliminar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer Actions */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/90 backdrop-blur-md border-t border-input-border shadow-[0_-8px_30px_rgba(0,0,0,0.04)] z-40 pb-10">
                <div className="max-w-2xl mx-auto flex gap-4">
                    <button
                        onClick={() => alert('Funcionalidad de PDF próximamente disponible.')}
                        className="flex-1 h-14 rounded-xl bg-deep-blue text-white font-semibold text-[15px] shadow-lg shadow-deep-blue/20 active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-deep-blue/90"
                    >
                        <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
                        Descargar PDF
                    </button>
                    <button
                        onClick={handleValidate}
                        disabled={updatingStatus || operation.estado === 'CERRADA'}
                        className={cn(
                            "flex-1 h-14 rounded-xl font-semibold text-[15px] shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2",
                            operation.estado === 'CERRADA'
                                ? "bg-slate-200 text-slate-400 shadow-none cursor-not-allowed"
                                : "bg-accent-strong text-white shadow-accent-strong/30 hover:bg-accent-strong/90"
                        )}
                    >
                        <span className="material-symbols-outlined text-[20px]">check</span>
                        {updatingStatus ? 'Actualizando...' : operation.estado === 'PENDIENTE' ? 'Marcar Firmada' : operation.estado === 'FIRMADA' ? 'Marcar Cobrada' : operation.estado === 'COBRADA' ? 'Cerrar' : 'Cerrada'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function OperationDetailPage() {
    return (
        <Suspense fallback={<div className="p-8">Cargando operación...</div>}>
            <OperationDetailContent />
        </Suspense>
    )
}
