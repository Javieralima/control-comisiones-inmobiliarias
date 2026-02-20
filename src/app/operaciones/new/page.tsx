"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Operation, OperationParticipant } from "@/lib/types"
import { Trash2, Plus, Building, Link as LinkIcon, Image as ImageIcon, Loader2, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { formatCurrency, cn } from "@/lib/utils"

export default function NuevaOperacionPage() {
    const router = useRouter()
    const { addOperation, agents } = useApp()
    const supabase = createClient()

    const [loading, setLoading] = useState(false)
    const [participants, setParticipants] = useState<Partial<OperationParticipant>[]>([
        { id: 'temp-1', rol_en_venta: 'CAPTADOR', porcentaje_reparto: 25 },
        { id: 'temp-2', rol_en_venta: 'VENDEDOR', porcentaje_reparto: 25 }
    ])

    // Property Selection State
    const [properties, setProperties] = useState<any[]>([])
    const [selectedPropertyId, setSelectedPropertyId] = useState<string>("")
    const [manualAddress, setManualAddress] = useState("")
    const [manualRef, setManualRef] = useState("")

    // Controlled Economic Data
    const [price, setPrice] = useState("")
    const [commission, setCommission] = useState("")

    // New Property Modal State
    const [isPropDialogOpen, setIsPropDialogOpen] = useState(false)
    const [isScraping, setIsScraping] = useState(false)
    const [newProp, setNewProp] = useState({
        title: "",
        address: "",
        price: "",
        url: "",
        image_url: "",
        bedrooms: "",
        bathrooms: "",
        parking: ""
    })

    useEffect(() => {
        const fetchProps = async () => {
            const { data } = await supabase.from('properties').select('*').order('created_at', { ascending: false })
            if (data) setProperties(data)
        }
        fetchProps()
    }, [])

    const handleSelectProperty = (id: string) => {
        setSelectedPropertyId(id)
        const prop = properties.find(p => p.id === id) || properties.find(p => p.id === parseInt(id))
        if (prop) {
            setManualAddress(prop.address)
            // Auto-fill price and calculate estimated commission (5%)
            if (prop.price) {
                setPrice(prop.price.toString())
                setCommission((prop.price * 0.05).toFixed(2))
            }
        }
    }

    const scrapeImage = async () => {
        if (!newProp.url) return
        setIsScraping(true)
        try {
            const res = await fetch(`/api/scrape?url=${encodeURIComponent(newProp.url)}`)
            const data = await res.json()
            if (data.imageUrl) {
                setNewProp(prev => ({ ...prev, image_url: data.imageUrl }))
            }
        } catch (e) {
            console.error("Scrape failed", e)
        } finally {
            setIsScraping(false)
        }
    }

    const handleCreateProperty = async () => {
        if (!newProp.title) return

        // Optimistic update / Local mock fallback if DB fails
        const newItem = {
            title: newProp.title,
            address: newProp.address,
            price: parseFloat(newProp.price) || 0,
            image_url: newProp.image_url,
            status: 'Active',
            bedrooms: parseInt(newProp.bedrooms) || 0,
            bathrooms: parseInt(newProp.bathrooms) || 0,
            parking: parseInt(newProp.parking) || 0,
        }

        const { data, error } = await supabase.from('properties').insert(newItem).select().single()

        let createdProp = data
        if (error || !data) {
            console.error("DB Insert failed, using local mock", error)
            createdProp = { ...newItem, id: `temp-${Date.now()}` }
        }

        setProperties([createdProp, ...properties])
        handleSelectProperty(createdProp.id.toString())
        setIsPropDialogOpen(false)
        setNewProp({ title: "", address: "", price: "", url: "", image_url: "", bedrooms: "", bathrooms: "", parking: "" })
    }

    const addParticipant = () => {
        setParticipants([...participants, { id: `temp-${Date.now()}`, rol_en_venta: 'VENDEDOR', porcentaje_reparto: 0 }])
    }

    const removeParticipant = (index: number) => {
        setParticipants(participants.filter((_, i) => i !== index))
    }

    const updateParticipant = (index: number, field: keyof OperationParticipant, value: any) => {
        const newParticipants = [...participants]
        newParticipants[index] = { ...newParticipants[index], [field]: value }
        setParticipants(newParticipants)
    }

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        setPrice(val)
        // Auto-calc commission if price changes manually
        if (val) {
            const numVal = parseFloat(val)
            if (!isNaN(numVal)) {
                setCommission((numVal * 0.05).toFixed(2))
            }
        }
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)

        const formData = new FormData(e.currentTarget)
        const validParticipants = participants.filter(p => p.agente_id && p.rol_en_venta) as OperationParticipant[]

        const newOp: Operation = {
            id: crypto.randomUUID(),
            property_id: selectedPropertyId || undefined,
            referencia: formData.get("referencia") as string,
            direccion_inmueble: formData.get("direccion") as string,
            fecha_firma: formData.get("fecha_firma") as string,
            precio_venta: parseFloat(formData.get("precio_venta") as string),
            comision_total_agencia: parseFloat(formData.get("comision_total") as string),
            estado: "PENDIENTE",
            participantes: validParticipants
        }

        // 1. Update Local Store
        addOperation(newOp)

        // 2. Insert into Supabase
        try {
            await supabase.from('operations').insert({
                id: newOp.id,
                referencia: newOp.referencia,
                direccion_inmueble: newOp.direccion_inmueble,
                precio_venta: newOp.precio_venta,
                comision_total_agencia: newOp.comision_total_agencia,
                estado: newOp.estado,
                fecha_firma: newOp.fecha_firma,
            })
        } catch (err) {
            console.error("Error syncing to Supabase:", err)
        }

        setTimeout(() => {
            setLoading(false)
            router.push("/operaciones")
        }, 500)
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6 p-4 md:p-6 pb-24">
            <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-xl">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-primary dark:text-slate-100 flex items-center gap-2">
                        <Plus className="w-5 h-5 text-accent-blue" />
                        Nueva Operación
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                        Registra una nueva venta o alquiler en el sistema
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Property Data Section */}
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
                    <div>
                        <h2 className="text-sm font-black text-primary dark:text-slate-100 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-accent-blue"></span>
                            Datos de la Propiedad
                        </h2>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Selecciona una propiedad existente o crea una nueva.</p>
                    </div>

                    <div className="grid gap-6">
                        <div className="flex flex-col md:flex-row gap-4 items-end">
                            <div className="flex-1 space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Propiedad Vinculada</Label>
                                <Select value={selectedPropertyId} onValueChange={handleSelectProperty}>
                                    <SelectTrigger className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 text-sm font-bold shadow-none">
                                        <SelectValue placeholder="Seleccionar propiedad..." />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-slate-100 shadow-xl">
                                        {properties.map(p => (
                                            <SelectItem key={p.id} value={p.id.toString()} className="font-medium">
                                                {p.title} - {p.address}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <Dialog open={isPropDialogOpen} onOpenChange={setIsPropDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button type="button" variant="ghost" className="h-14 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold px-6 border border-slate-200 dark:border-slate-700">
                                        <Plus className="w-5 h-5 mr-2" /> Nueva
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[500px] bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 rounded-[2rem] p-6 shadow-2xl shadow-primary/30">
                                    <DialogHeader>
                                        <DialogTitle className="font-black text-xl text-primary dark:text-slate-100">Registrar Nueva Propiedad</DialogTitle>
                                        <DialogDescription className="font-bold text-[10px] uppercase tracking-widest text-slate-400">
                                            Ingresa la URL para autocompletar la foto.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-6 py-4 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
                                        {/* URL Scraper Section */}
                                        <div className="grid gap-2 relative">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">URL del Portal</Label>
                                            <div className="flex gap-2 relative">
                                                <Input
                                                    value={newProp.url}
                                                    onChange={e => setNewProp({ ...newProp, url: e.target.value })}
                                                    placeholder="https://idealista.com/..."
                                                    onBlur={scrapeImage}
                                                    className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold w-full pr-14"
                                                />
                                                <Button type="button" size="icon" variant="ghost" onClick={scrapeImage} disabled={isScraping} className="absolute right-2 top-2 h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary">
                                                    {isScraping ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Preview Image & Manual URL Override */}
                                        <div className="space-y-3">
                                            {newProp.image_url && (
                                                <div className="relative h-32 w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-transparent hover:border-primary/20 transition-colors">
                                                    <img src={newProp.image_url} alt="Preview" className="w-full h-full object-cover" />
                                                </div>
                                            )}
                                            <div className="grid gap-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">URL de la Foto</Label>
                                                <Input
                                                    value={newProp.image_url}
                                                    onChange={e => setNewProp({ ...newProp, image_url: e.target.value })}
                                                    placeholder="https://example.com/image.jpg"
                                                    className="h-12 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-xs font-medium"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Título</Label>
                                            <Input className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" value={newProp.title} onChange={e => setNewProp({ ...newProp, title: e.target.value })} placeholder="Ej: Atico Centro" />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dirección</Label>
                                            <Input className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" value={newProp.address} onChange={e => setNewProp({ ...newProp, address: e.target.value })} placeholder="Calle Principal 123" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="grid gap-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Precio (€)</Label>
                                                <Input className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-lg font-black text-primary dark:text-slate-100" type="number" value={newProp.price} onChange={e => setNewProp({ ...newProp, price: e.target.value })} />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Habitaciones</Label>
                                                <Input className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" type="number" value={newProp.bedrooms} onChange={e => setNewProp({ ...newProp, bedrooms: e.target.value })} />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Baños</Label>
                                                <Input className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" type="number" value={newProp.bathrooms} onChange={e => setNewProp({ ...newProp, bathrooms: e.target.value })} />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Garaje</Label>
                                                <Input className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" type="number" value={newProp.parking} onChange={e => setNewProp({ ...newProp, parking: e.target.value })} />
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-6">
                                        <Button variant="ghost" onClick={() => setIsPropDialogOpen(false)} className="rounded-xl font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100">Cancelar</Button>
                                        <Button type="button" onClick={handleCreateProperty} className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md font-bold px-8">Guardar Propiedad</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="referencia" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Referencia Interna</Label>
                                <Input
                                    id="referencia"
                                    name="referencia"
                                    required
                                    placeholder="REF-2024-..."
                                    value={manualRef}
                                    onChange={e => setManualRef(e.target.value)}
                                    className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="fecha_firma" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fecha de Firma</Label>
                                <Input
                                    id="fecha_firma"
                                    name="fecha_firma"
                                    type="date"
                                    required
                                    className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold uppercase"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="direccion" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dirección Inmueble</Label>
                            <Input
                                id="direccion"
                                name="direccion"
                                required
                                value={manualAddress}
                                onChange={e => setManualAddress(e.target.value)}
                                placeholder="Calle Ejemplo 123..."
                                className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                            />
                        </div>
                    </div>
                </div>

                {/* Economic Data Section */}
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
                    <div>
                        <h2 className="text-sm font-black text-primary dark:text-slate-100 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Datos Económicos
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="precio_venta" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Precio Venta (€)</Label>
                            <Input
                                id="precio_venta"
                                name="precio_venta"
                                type="number"
                                step="0.01"
                                required
                                value={price}
                                onChange={handlePriceChange}
                                placeholder={formatCurrency(0)}
                                className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-lg font-black text-primary dark:text-slate-100 placeholder:text-slate-300"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="comision_total" className="text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-md">Comisión Agencia (Neto) (€)</Label>
                            <Input
                                id="comision_total"
                                name="comision_total"
                                type="number"
                                step="0.01"
                                required
                                value={commission}
                                onChange={e => setCommission(e.target.value)}
                                className="h-14 bg-emerald-50/50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-2xl focus-visible:ring-2 focus-visible:ring-emerald-500/20 text-lg font-black text-emerald-700 dark:text-emerald-400"
                            />
                        </div>
                    </div>
                </div>

                {/* Commission Split Section */}
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 shadow-xl space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-sm font-black text-primary dark:text-slate-100 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-accent-blue"></span>
                                Reparto de Comisiones
                            </h2>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Asigna los agentes implicados y sus porcentajes de comisión.</p>
                        </div>
                        <Button type="button" size="sm" variant="ghost" className="h-10 px-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 text-slate-600 rounded-xl font-bold border border-slate-200" onClick={addParticipant}>
                            <Plus className="h-4 w-4 mr-2" /> Añadir
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {participants.map((p, idx) => (
                            <div key={idx} className="flex flex-col md:flex-row gap-4 items-center border border-slate-100 dark:border-slate-800 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20">
                                <div className="w-full md:flex-1 space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Agente</Label>
                                    <Select onValueChange={(val) => updateParticipant(idx, 'agente_id', val)} required>
                                        <SelectTrigger className="h-14 bg-white dark:bg-slate-900 border-none rounded-xl focus:ring-2 focus:ring-primary/20 text-sm font-bold shadow-sm">
                                            <SelectValue placeholder="Seleccionar..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                                            {agents.map(a => (
                                                <SelectItem key={a.id} value={a.id} className="font-medium">{a.nombre}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="w-full md:w-48 space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rol</Label>
                                    <Select
                                        value={p.rol_en_venta}
                                        onValueChange={(val) => updateParticipant(idx, 'rol_en_venta', val)}
                                    >
                                        <SelectTrigger className="h-14 bg-white dark:bg-slate-900 border-none rounded-xl focus:ring-2 focus:ring-primary/20 text-sm font-bold shadow-sm">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                                            <SelectItem value="CAPTADOR" className="font-medium">Captador</SelectItem>
                                            <SelectItem value="VENDEDOR" className="font-medium">Vendedor</SelectItem>
                                            <SelectItem value="COORDINADOR" className="font-medium">Coordinador</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="w-full md:w-32 space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">% Reparto</Label>
                                    <div className="relative">
                                        <Input
                                            type="number"
                                            value={p.porcentaje_reparto}
                                            onChange={(e) => updateParticipant(idx, 'porcentaje_reparto', parseFloat(e.target.value))}
                                            required
                                            className="h-14 bg-white dark:bg-slate-900 border-none rounded-xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold shadow-sm pr-8"
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
                                    </div>
                                </div>
                                <Button type="button" variant="ghost" size="icon" className="h-14 w-14 rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50 md:mt-6 shrink-0" onClick={() => removeParticipant(idx)}>
                                    <Trash2 className="h-5 w-5" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col-reverse md:flex-row justify-end gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
                    <Button type="button" variant="ghost" className="h-14 px-8 rounded-xl font-bold text-slate-500 hover:bg-slate-100" onClick={() => router.back()}>
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={loading} className="h-14 px-8 rounded-xl font-bold bg-primary hover:bg-primary/90 text-white shadow-md">
                        {loading ? "Guardando..." : "Crear Operación"}
                    </Button>
                </div>
            </form>
        </div>
    )
}
