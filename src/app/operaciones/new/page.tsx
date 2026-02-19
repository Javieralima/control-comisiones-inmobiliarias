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
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Nueva Operación</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Datos de la Propiedad</CardTitle>
                        <CardDescription>Selecciona una propiedad existente o crea una nueva.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex gap-4 items-end">
                            <div className="flex-1 space-y-2">
                                <Label>Propiedad Vinculada</Label>
                                <Select value={selectedPropertyId} onValueChange={handleSelectProperty}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar propiedad..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {properties.map(p => (
                                            <SelectItem key={p.id} value={p.id.toString()}>
                                                {p.title} - {p.address}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <Dialog open={isPropDialogOpen} onOpenChange={setIsPropDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button type="button" variant="secondary" className="mb-0.5">
                                        <Plus className="w-4 h-4 mr-2" /> Nueva Propiedad
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[500px]">
                                    <DialogHeader>
                                        <DialogTitle>Registrar Nueva Propiedad</DialogTitle>
                                        <DialogDescription>
                                            Ingresa la URL para autocompletar la foto.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        {/* URL Scraper Section */}
                                        <div className="grid gap-2">
                                            <Label>URL del Portal</Label>
                                            <div className="flex gap-2">
                                                <Input
                                                    value={newProp.url}
                                                    onChange={e => setNewProp({ ...newProp, url: e.target.value })}
                                                    placeholder="https://idealista.com/..."
                                                    onBlur={scrapeImage}
                                                />
                                                <Button type="button" size="icon" variant="outline" onClick={scrapeImage} disabled={isScraping}>
                                                    {isScraping ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Preview Image & Manual URL Override */}
                                        <div className="space-y-2">
                                            {newProp.image_url && (
                                                <div className="relative h-32 w-full rounded-md overflow-hidden bg-gray-100 border">
                                                    <img src={newProp.image_url} alt="Preview" className="w-full h-full object-cover" />
                                                </div>
                                            )}
                                            <div className="grid gap-2">
                                                <Label>URL de la Foto</Label>
                                                <Input
                                                    value={newProp.image_url}
                                                    onChange={e => setNewProp({ ...newProp, image_url: e.target.value })}
                                                    placeholder="https://example.com/image.jpg"
                                                    className="text-xs"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-2">
                                            <Label>Título</Label>
                                            <Input value={newProp.title} onChange={e => setNewProp({ ...newProp, title: e.target.value })} placeholder="Ej: Atico Centro" />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label>Dirección</Label>
                                            <Input value={newProp.address} onChange={e => setNewProp({ ...newProp, address: e.target.value })} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="grid gap-2">
                                                <Label>Precio (€)</Label>
                                                <Input type="number" value={newProp.price} onChange={e => setNewProp({ ...newProp, price: e.target.value })} />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label>Habitaciones</Label>
                                                <Input type="number" value={newProp.bedrooms} onChange={e => setNewProp({ ...newProp, bedrooms: e.target.value })} />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label>Baños</Label>
                                                <Input type="number" value={newProp.bathrooms} onChange={e => setNewProp({ ...newProp, bathrooms: e.target.value })} />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label>Plazas de Garaje</Label>
                                                <Input type="number" value={newProp.parking} onChange={e => setNewProp({ ...newProp, parking: e.target.value })} />
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button type="button" onClick={handleCreateProperty}>Guardar Propiedad</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="referencia">Referencia Interna</Label>
                                <Input
                                    id="referencia"
                                    name="referencia"
                                    required
                                    placeholder="REF-2024-..."
                                    value={manualRef}
                                    onChange={e => setManualRef(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="fecha_firma">Fecha de Firma</Label>
                                <Input id="fecha_firma" name="fecha_firma" type="date" required />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="direccion">Dirección Inmueble</Label>
                            <Input
                                id="direccion"
                                name="direccion"
                                required
                                value={manualAddress}
                                onChange={e => setManualAddress(e.target.value)}
                                placeholder="Calle Ejemplo 123..."
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Datos Económicos</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="precio_venta">Precio Venta (€)</Label>
                            <Input
                                id="precio_venta"
                                name="precio_venta"
                                type="number"
                                step="0.01"
                                required
                                value={price}
                                onChange={handlePriceChange}
                                placeholder={formatCurrency(0)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="comision_total">Comisión Agencia (Neto) (€)</Label>
                            <Input
                                id="comision_total"
                                name="comision_total"
                                type="number"
                                step="0.01"
                                required
                                value={commission}
                                onChange={e => setCommission(e.target.value)}
                                className="font-bold border-green-200 bg-green-50"
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex justify-between items-center">
                            <span>Reparto de Comisiones</span>
                            <Button type="button" size="sm" variant="outline" onClick={addParticipant}>
                                <Plus className="h-4 w-4 mr-2" /> Añadir
                            </Button>
                        </CardTitle>
                        <CardDescription>Asigna los agentes implicados y sus porcentajes sobre la comisión de agencia.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {participants.map((p, idx) => (
                            <div key={idx} className="flex flex-col md:flex-row gap-4 items-end border p-4 rounded-lg bg-muted/20">
                                <div className="w-full md:flex-1 space-y-2">
                                    <Label>Agente</Label>
                                    <Select onValueChange={(val) => updateParticipant(idx, 'agente_id', val)} required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {agents.map(a => (
                                                <SelectItem key={a.id} value={a.id}>{a.nombre}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="w-full md:w-40 space-y-2">
                                    <Label>Rol</Label>
                                    <Select
                                        value={p.rol_en_venta}
                                        onValueChange={(val) => updateParticipant(idx, 'rol_en_venta', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="CAPTADOR">Captador</SelectItem>
                                            <SelectItem value="VENDEDOR">Vendedor</SelectItem>
                                            <SelectItem value="COORDINADOR">Coordinador</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="w-full md:w-24 space-y-2">
                                    <Label>% Reparto</Label>
                                    <Input
                                        type="number"
                                        value={p.porcentaje_reparto}
                                        onChange={(e) => updateParticipant(idx, 'porcentaje_reparto', parseFloat(e.target.value))}
                                        required
                                    />
                                </div>
                                <Button type="button" variant="ghost" size="icon" className="mb-0.5 text-destructive self-end" onClick={() => removeParticipant(idx)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <div className="flex justify-end gap-4">
                    <Button type="button" variant="outline" onClick={() => router.back()}>
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading ? "Guardando..." : "Crear Operación"}
                    </Button>
                </div>
            </form>
        </div>
    )
}
