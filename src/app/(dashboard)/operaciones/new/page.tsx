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
import { Trash2, Plus, Building, Link as LinkIcon, Image as ImageIcon, Loader2, RefreshCw, Upload } from "lucide-react"
import { Capacitor, CapacitorHttp } from '@capacitor/core'
import { createClient } from "@/lib/supabase/client"
import { formatCurrency, cn } from "@/lib/utils"

export default function NuevaOperacionPage() {
    const router = useRouter()
    const { agents, refreshData } = useApp()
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
            try {
                const { data, error } = await supabase.from('properties').select('*').order('created_at', { ascending: false })
                if (error) console.error("Error fetching properties:", error)
                if (data) setProperties(data)
            } catch (err) {
                console.error("Fetch properties exception:", err)
            }
        }
        fetchProps()
    }, [])

    const handleSelectProperty = (id: string) => {
        setSelectedPropertyId(id)
        const prop = properties.find(p => p.id === id) || properties.find(p => p.id === parseInt(id))
        if (prop) {
            setManualAddress(prop.address || prop.zone || "")
            // Auto-fill price and calculate estimated commission (5%)
            if (prop.price) {
                setPrice(prop.price.toString())
                setCommission((prop.price * 0.05).toFixed(2))
            }
        }
    }

    const scrapeImage = async () => {
        if (!newProp.url) return;
        setIsScraping(true);
        try {
            let htmlText = "";
            let urlToFetch = newProp.url;

            try {
                if (Capacitor.isNativePlatform()) {
                    const response = await CapacitorHttp.get({
                        url: urlToFetch,
                        headers: { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)' }
                    });
                    htmlText = typeof response.data === 'string' ? response.data : JSON.stringify(response.data || '');
                } else {
                    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(urlToFetch)}`;
                    const res = await fetch(proxyUrl);
                    const data = await res.json();
                    htmlText = data.contents || '';
                }
            } catch (fetchErr) {
                console.warn("Fetch failed, will use URL-based fallback", fetchErr);
            }

            let imageUrl = '';
            let title = '';
            let address = '';
            let price = '';
            let bedrooms = '';
            let bathrooms = '';
            let hasGarage = '0';

            if (htmlText && htmlText.length > 200) {
                const parser = new DOMParser();
                const doc = parser.parseFromString(htmlText, 'text/html');
                const is404 = doc.body?.id === 'notFound' || doc.title?.includes('404') || doc.querySelector('.error-404');

                if (!is404) {
                    imageUrl = doc.querySelector('meta[property="og:image"]')?.getAttribute('content') ||
                        doc.querySelector('meta[name="twitter:image"]')?.getAttribute('content') || '';
                    if (!imageUrl) {
                        const img = Array.from(doc.querySelectorAll('img')).find(el => {
                            const src = el.getAttribute('src') || el.getAttribute('data-src') || el.getAttribute('data-lazy-src') || '';
                            return src && !src.includes('logo') && !src.includes('icon') && !src.includes('svg') && !src.includes('bandera') && !src.includes('404');
                        });
                        imageUrl = img?.getAttribute('src') || img?.getAttribute('data-src') || '';
                    }
                    if (imageUrl && !imageUrl.startsWith('http')) {
                        try { imageUrl = new URL(imageUrl, newProp.url).toString(); } catch { }
                    }

                    const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
                    title = ogTitle || doc.title || '';
                    if (title.includes(' en ')) {
                        const parts = title.split(' en ');
                        address = parts[parts.length - 1].split(',')[0].trim();
                        title = parts[0].trim();
                    }

                    const textContent = doc.body?.textContent || '';
                    const priceMatch = textContent.match(/(?:Precio|Price)?[^\d]{0,20}(\d{1,3}(?:\.\d{3})*|\d+)\s*(?:€|eur|euros)/i);
                    price = priceMatch ? priceMatch[1].replace(/\./g, '') : '';
                    const bedsMatch = textContent.match(/(\d+)\s*(?:habici[oó]n|habitaciones|hab\.|dormitorio|dormitorios|beds?)/i);
                    bedrooms = bedsMatch ? bedsMatch[1] : '';
                    const bathsMatch = textContent.match(/(\d+)\s*(?:baño|baños|baths?)/i);
                    bathrooms = bathsMatch ? bathsMatch[1] : '';
                    hasGarage = /(?:garaje|parking|aparcamiento)/i.test(textContent) ? '1' : '0';
                }
            }

            // Fallback: extraer datos de la propia URL
            const urlPath = decodeURIComponent(new URL(newProp.url).pathname).toLowerCase().replace(/\//g, ' ').replace(/-/g, ' ').trim();

            if (!title) {
                const typePatterns = [
                    { pattern: /(?:casa|chalet)/, label: 'Casa / Chalet' },
                    { pattern: /(?:piso|apartamento|apto)/, label: 'Piso / Apartamento' },
                    { pattern: /(?:local|oficina|nave)/, label: 'Local / Oficina' },
                    { pattern: /(?:terreno|solar|parcela)/, label: 'Terreno / Solar' },
                    { pattern: /(?:ático|atico)/, label: 'Ático' },
                    { pattern: /(?:duplex|dúplex)/, label: 'Dúplex' },
                    { pattern: /(?:villa)/, label: 'Villa' },
                ];
                for (const tp of typePatterns) {
                    if (tp.pattern.test(urlPath)) {
                        const isVenta = urlPath.includes('venta');
                        const isAlquiler = urlPath.includes('alquiler');
                        title = `${isVenta ? 'Venta' : isAlquiler ? 'Alquiler' : ''} ${tp.label}`.trim();
                        break;
                    }
                }
                if (!title) title = 'Propiedad';
            }

            if (!address) {
                const enMatch = urlPath.match(/(?:en\s)([a-záéíóúñü\s]+?)(?:\s\d|\s*$)/i);
                if (enMatch) {
                    address = enMatch[1].trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                }
            }

            if (!price) {
                const urlPriceMatch = urlPath.match(/(\d{2,3})\s*(\d{3})(?:\s|$)/);
                if (urlPriceMatch) {
                    price = urlPriceMatch[1] + urlPriceMatch[2];
                } else {
                    const singlePriceMatch = urlPath.match(/(\d{4,7})(?:\s|$)/);
                    if (singlePriceMatch) price = singlePriceMatch[1];
                }
            }

            setNewProp(prev => ({
                ...prev,
                image_url: imageUrl || prev.image_url,
                title: prev.title || title.substring(0, 60),
                address: prev.address || address.substring(0, 60),
                price: prev.price || price,
                bedrooms: prev.bedrooms || bedrooms,
                bathrooms: prev.bathrooms || bathrooms,
                parking: prev.parking || (hasGarage === '1' ? '1' : prev.parking)
            }));

        } catch (e) {
            console.error("Scrape failed", e);
        } finally {
            setIsScraping(false);
        }
    };

    const handleCreateProperty = async () => {
        if (!newProp.title) return

        const newItem = {
            title: newProp.title,
            address: newProp.address,
            price: parseFloat(newProp.price) || 0,
            image_url: newProp.image_url
        }

        const { data, error } = await supabase.from('properties').insert(newItem).select().single()

        let createdProp = data
        if (error || !data) {
            console.error("DB Insert failed: ", error)
            // If it fails, we shouldn't act like it succeeded to avoid confusion later.
            return
        }

        // Fetch properties again to guarantee sync with DB state
        const { data: updatedProps } = await supabase.from('properties').select('*').order('created_at', { ascending: false })
        if (updatedProps) {
            setProperties(updatedProps)
        }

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

        const operationId = crypto.randomUUID()

        const newOpData = {
            id: operationId,
            property_id: selectedPropertyId || undefined,
            referencia: formData.get("referencia") as string,
            direccion_inmueble: formData.get("direccion") as string,
            fecha_firma: formData.get("fecha_firma") as string,
            precio_venta: parseFloat(formData.get("precio_venta") as string),
            comision_total_agencia: parseFloat(formData.get("comision_total") as string),
            estado: "PENDIENTE",
        }

        try {
            // 1. Insert Operation
            const { error: opError } = await supabase.from('operations').insert(newOpData)
            if (opError) throw opError

            // 2. Insert Participants
            if (validParticipants.length > 0) {
                const partsData = validParticipants.map(p => ({
                    operacion_id: operationId,
                    agente_id: p.agente_id,
                    rol_en_venta: p.rol_en_venta,
                    porcentaje_reparto: p.porcentaje_reparto
                }))

                const { error: partError } = await supabase.from('operation_participants').insert(partsData)
                if (partError) throw partError
            }

            // 3. Refresh Global Store
            await refreshData()

            // 4. Redirect
            router.push("/operaciones")

        } catch (err) {
            console.error("Error syncing to Supabase:", err)
            // Ideally show a toast notification here
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6 p-4 md:p-6 pb-24">
            <div className="flex items-center justify-between bg-white  p-6 rounded-[2rem] border border-slate-100  shadow-xl">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-primary  flex items-center gap-2">
                        Nueva Operación
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                        Registra una nueva venta o alquiler en el sistema
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Property Data Section */}
                <div className="bg-white  rounded-[2rem] p-6 border border-slate-100  shadow-xl space-y-6">
                    <div>
                        <h2 className="text-sm font-black text-primary  flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-accent-blue"></span>
                            Datos de la Propiedad
                        </h2>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Selecciona una propiedad existente o crea una nueva.</p>
                    </div>

                    <div className="grid gap-6">
                        <div className="flex flex-col md:flex-row gap-4 items-end">
                            <div className="flex-1 space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Propiedad Vinculada</Label>
                                <Select value={selectedPropertyId || undefined} onValueChange={handleSelectProperty}>
                                    <SelectTrigger className="h-14 bg-slate-50  border-none rounded-2xl focus:ring-2 focus:ring-primary/20 text-sm font-bold shadow-none">
                                        <SelectValue placeholder="Seleccionar propiedad..." />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-slate-100 shadow-xl z-50">
                                        {properties.length === 0 ? (
                                            <SelectItem value="empty" disabled className="font-medium text-slate-400">
                                                No hay propiedades disponibles
                                            </SelectItem>
                                        ) : (
                                            properties.map((p) => (
                                                <SelectItem key={p.id} value={p.id.toString()} className="font-medium cursor-pointer">
                                                    {p.title || p.type || "Sin título"} - {p.address || p.zone || ""}
                                                </SelectItem>
                                            ))
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>

                            <Dialog open={isPropDialogOpen} onOpenChange={setIsPropDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button type="button" variant="ghost" className="h-14 bg-slate-50  hover:bg-slate-100 :bg-slate-800 text-slate-600  rounded-2xl font-bold px-6 border border-slate-200 ">
                                        <Plus className="w-5 h-5 mr-2" /> Nueva
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[500px] bg-white  border-slate-100  rounded-[2rem] p-6 shadow-2xl shadow-primary/30">
                                    <DialogHeader>
                                        <DialogTitle className="font-black text-xl text-primary ">Registrar Nueva Propiedad</DialogTitle>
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
                                                    className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold w-full pr-14"
                                                />
                                                <Button type="button" size="icon" variant="ghost" onClick={scrapeImage} disabled={isScraping} className="absolute right-2 top-2 h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary">
                                                    {isScraping ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Preview Image & Manual Image Upload */}
                                        <div className="space-y-3">
                                            {newProp.image_url && (
                                                <div className="relative h-32 w-full rounded-2xl overflow-hidden bg-slate-100  border-2 border-transparent hover:border-primary/20 transition-colors">
                                                    <img src={newProp.image_url} alt="Preview" className="w-full h-full object-cover" />
                                                </div>
                                            )}
                                            <div className="pt-2">
                                                <Input
                                                    type="file"
                                                    accept="image/*"
                                                    id="photo-upload-prop-op"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) {
                                                            const url = URL.createObjectURL(file);
                                                            setNewProp({ ...newProp, image_url: url });
                                                        }
                                                    }}
                                                />
                                                <label
                                                    htmlFor="photo-upload-prop-op"
                                                    className="h-14 w-full flex items-center justify-center gap-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:bg-slate-100 hover:border-primary/30 transition-all text-slate-500 font-bold text-[10px] uppercase tracking-widest group"
                                                >
                                                    <div className="bg-white p-2 rounded-[10px] shadow-sm border border-slate-200 group-hover:text-primary transition-colors">
                                                        <Upload className="w-4 h-4" />
                                                    </div>
                                                    {newProp.image_url ? "Cambiar Imagen" : "Subir Foto desde galería"}
                                                </label>
                                            </div>
                                        </div>

                                        <div className="grid gap-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Título</Label>
                                            <Input className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" value={newProp.title} onChange={e => setNewProp({ ...newProp, title: e.target.value })} placeholder="Ej: Atico Centro" />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dirección</Label>
                                            <Input className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" value={newProp.address} onChange={e => setNewProp({ ...newProp, address: e.target.value })} placeholder="Calle Principal 123" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="grid gap-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Precio (€)</Label>
                                                <Input className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-lg font-black text-primary " type="number" value={newProp.price} onChange={e => setNewProp({ ...newProp, price: e.target.value })} />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Habitaciones</Label>
                                                <Input className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" type="number" value={newProp.bedrooms} onChange={e => setNewProp({ ...newProp, bedrooms: e.target.value })} />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Baños</Label>
                                                <Input className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" type="number" value={newProp.bathrooms} onChange={e => setNewProp({ ...newProp, bathrooms: e.target.value })} />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Garaje</Label>
                                                <Input className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold" type="number" value={newProp.parking} onChange={e => setNewProp({ ...newProp, parking: e.target.value })} />
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter className="mt-6 border-t border-slate-100  pt-6">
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
                                    className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="fecha_firma" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fecha de Firma</Label>
                                <Input
                                    id="fecha_firma"
                                    name="fecha_firma"
                                    type="date"
                                    required
                                    className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold uppercase"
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
                                className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                            />
                        </div>
                    </div>
                </div>

                {/* Economic Data Section */}
                <div className="bg-white  rounded-[2rem] p-6 border border-slate-100  shadow-xl space-y-6">
                    <div>
                        <h2 className="text-sm font-black text-primary  flex items-center gap-2">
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
                                className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-lg font-black text-primary  placeholder:text-slate-300"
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
                                className="h-14 bg-emerald-50/50  border border-emerald-200  rounded-2xl focus-visible:ring-2 focus-visible:ring-emerald-500/20 text-lg font-black text-emerald-700 "
                            />
                        </div>
                    </div>
                </div>

                {/* Commission Split Section */}
                <div className="bg-white  rounded-[2rem] p-6 border border-slate-100  shadow-xl space-y-6">
                    <div>
                        <h2 className="text-sm font-black text-primary  flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-accent-blue"></span>
                            Reparto de Comisiones
                        </h2>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Asigna los agentes implicados y sus porcentajes de comisión.</p>
                    </div>

                    <div className="space-y-4">
                        {participants.map((p, idx) => (
                            <div key={p.id || `participant-${idx}`} className="flex flex-col md:flex-row gap-4 items-center border border-slate-100  p-4 rounded-2xl bg-slate-50/50 ">
                                <div className="w-full md:flex-1 space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Agente</Label>
                                    <Select value={p.agente_id || undefined} onValueChange={(val) => updateParticipant(idx, 'agente_id', val)} required>
                                        <SelectTrigger className="h-14 bg-white  border-none rounded-xl focus:ring-2 focus:ring-primary/20 text-sm font-bold shadow-sm">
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
                                        value={p.rol_en_venta || undefined}
                                        onValueChange={(val) => updateParticipant(idx, 'rol_en_venta', val)}
                                    >
                                        <SelectTrigger className="h-14 bg-white  border-none rounded-xl focus:ring-2 focus:ring-primary/20 text-sm font-bold shadow-sm">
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
                                            className="h-14 bg-white  border-none rounded-xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold shadow-sm pr-8"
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

                    <div className="flex justify-center md:justify-start pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-12 px-6 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl font-bold border border-slate-200 border-dashed w-full md:w-auto"
                            onClick={(e) => {
                                e.preventDefault();
                                addParticipant();
                            }}
                        >
                            <Plus className="h-4 w-4 mr-2" /> Añadir Agente al Reparto
                        </Button>
                    </div>
                </div>

                <div className="flex flex-col-reverse md:flex-row justify-end gap-4 pt-6 border-t border-slate-200 ">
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
