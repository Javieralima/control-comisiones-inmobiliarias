'use client';

import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, MapPin, Bed, Bath, Car, Loader2, RefreshCw, Home, Upload, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import {
    Dialog,
    DialogContent,
    DialogTrigger,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from '@/components/ui/dialog';

export default function PropiedadesPage() {
    const supabase = createClient();
    const [properties, setProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddOpen, setIsAddOpen] = useState(false);

    // New Property State
    const [newProperty, setNewProperty] = useState({
        title: '',
        address: '',
        price: '',
        bedrooms: '',
        bathrooms: '',
        parking: '',
        url: '',
        image_url: ''
    });
    const [adding, setAdding] = useState(false);
    const [isScraping, setIsScraping] = useState(false);
    const [editingId, setEditingId] = useState<any>(null);
    const [deleteId, setDeleteId] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchProperties();
    }, []);

    async function fetchProperties() {
        setLoading(true);
        const { data } = await supabase
            .from('properties')
            .select('*')
            .order('created_at', { ascending: false });

        if (!data) {
            setProperties([]);
        } else {
            setProperties(data);
        }
        setLoading(false);
    }

    const scrapeImage = async () => {
        if (!newProperty.url) return;
        setIsScraping(true);
        try {
            let htmlText = "";
            let urlToFetch = newProperty.url;

            // ===== PASO 1: Intentar obtener el HTML =====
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

            // ===== PASO 2: Intentar Scraping de HTML si tenemos contenido útil =====
            if (htmlText && htmlText.length > 200) {
                const parser = new DOMParser();
                const doc = parser.parseFromString(htmlText, 'text/html');

                // Verificar que NO sea una página 404
                const is404 = doc.body?.id === 'notFound' || doc.title?.includes('404') || doc.querySelector('.error-404');

                if (!is404) {
                    // 1. Extraer Imagen
                    imageUrl = doc.querySelector('meta[property="og:image"]')?.getAttribute('content') ||
                        doc.querySelector('meta[name="twitter:image"]')?.getAttribute('content') || '';
                    if (!imageUrl) {
                        const img = Array.from(doc.querySelectorAll('img')).find(el => {
                            const src = el.getAttribute('src') || el.getAttribute('data-src') || el.getAttribute('data-lazy-src') || '';
                            return src && !src.includes('logo') && !src.includes('icon') && !src.includes('svg') && !src.includes('bandera') && !src.includes('flag') && !src.includes('404');
                        });
                        imageUrl = img?.getAttribute('src') || img?.getAttribute('data-src') || img?.getAttribute('data-lazy-src') || '';
                    }
                    if (imageUrl && !imageUrl.startsWith('http')) {
                        try { imageUrl = new URL(imageUrl, newProperty.url).toString(); } catch { }
                    }

                    // 2. Extraer Título
                    const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
                    title = ogTitle || doc.title || '';
                    if (title.includes(' en ')) {
                        const parts = title.split(' en ');
                        address = parts[parts.length - 1].split(',')[0].trim();
                        title = parts[0].trim();
                    }

                    // 3. Regex en texto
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

            // ===== PASO 3: Fallback inteligente basado en la URL =====
            // Muchas webs inmobiliarias (inmoweb, idealista, fotocasa) codifican datos en la URL
            // Ej: /casa-chalet-en-venta-en-vecindario-240-000/
            const urlPath = decodeURIComponent(new URL(newProperty.url).pathname).toLowerCase().replace(/\//g, ' ').replace(/-/g, ' ').trim();

            if (!title) {
                // Extraer tipo inmueble de la URL
                const typePatterns = [
                    { pattern: /(?:casa|chalet)/, label: 'Casa / Chalet' },
                    { pattern: /(?:piso|apartamento|apto)/, label: 'Piso / Apartamento' },
                    { pattern: /(?:local|oficina|nave)/, label: 'Local / Oficina' },
                    { pattern: /(?:terreno|solar|parcela)/, label: 'Terreno / Solar' },
                    { pattern: /(?:garaje|trastero)/, label: 'Garaje / Trastero' },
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
                // Intentar extraer zona de la URL: generalmente viene después de "en"
                const enMatch = urlPath.match(/(?:en\s)([a-záéíóúñü\s]+?)(?:\s\d|\s*$)/i);
                if (enMatch) {
                    address = enMatch[1].trim().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                }
            }

            if (!price) {
                // Buscar el precio en la URL: "240 000" o "240000"
                // Pattern: un número grande (>1000) en la URL que parezca un precio  
                const urlPriceMatch = urlPath.match(/(\d{2,3})\s*(\d{3})(?:\s|$)/);
                if (urlPriceMatch) {
                    price = urlPriceMatch[1] + urlPriceMatch[2];
                } else {
                    const singlePriceMatch = urlPath.match(/(\d{4,7})(?:\s|$)/);
                    if (singlePriceMatch) {
                        price = singlePriceMatch[1];
                    }
                }
            }

            setNewProperty(prev => ({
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

    const handleSaveProperty = async () => {
        if (!newProperty.title || !newProperty.price) return;
        setAdding(true);

        const newItem: any = {
            title: newProperty.title,
            address: newProperty.address,
            price: parseFloat(newProperty.price) || 0,
            image_url: newProperty.image_url,
            bedrooms: parseInt(newProperty.bedrooms) || 0,
            bathrooms: parseInt(newProperty.bathrooms) || 0,
            parking: parseInt(newProperty.parking) || 0
        };

        let result;
        if (editingId) {
            result = await supabase.from('properties').update(newItem).eq('id', editingId);
        } else {
            result = await supabase.from('properties').insert(newItem);
        }

        if (result.error) {
            console.error('Error saving property:', result.error);
            if (!editingId) {
                setProperties([{
                    id: Date.now(),
                    ...newItem,
                    status: 'Active',
                    title: newItem.type,
                    address: newItem.zone,
                }, ...properties]);
            }
        } else {
            fetchProperties();
        }
        setAdding(false);
        setIsAddOpen(false);
        setEditingId(null);
        setNewProperty({ title: '', address: '', price: '', bedrooms: '', bathrooms: '', parking: '', url: '', image_url: '' });
    };

    const handleEditProperty = (p: any) => {
        setNewProperty({
            title: p.title || p.type || '',
            address: p.address || p.zone || '',
            price: p.price ? p.price.toString() : '',
            bedrooms: p.bedrooms ? p.bedrooms.toString() : '',
            bathrooms: p.bathrooms ? p.bathrooms.toString() : '',
            parking: p.parking ? p.parking.toString() : '',
            url: p.url || '',
            image_url: p.image_url || p.photo_url || ''
        });
        setEditingId(p.id);
        setIsAddOpen(true);
    };

    const filteredProperties = properties.filter(p =>
        (p.title || p.type || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.address || p.zone || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDeleteProperty = async () => {
        if (!deleteId) return;
        setDeleting(true);
        const { error } = await supabase.from('properties').delete().eq('id', deleteId);
        if (error) {
            console.error('Error deleting property:', error);
        } else {
            await fetchProperties();
        }
        setDeleting(false);
        setDeleteId(null);
    };

    return (
        <div className="flex flex-col min-h-screen p-4 md:p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white  p-6 rounded-[2rem] border border-slate-100  shadow-xl">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-primary  flex items-center gap-2">
                        <Home className="w-5 h-5 text-accent-blue" />
                        Propiedades
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                        Gestión de inventario y captaciones
                    </p>
                </div>

                <Dialog open={isAddOpen} onOpenChange={(open) => {
                    setIsAddOpen(open);
                    if (!open) {
                        setEditingId(null);
                        setNewProperty({ title: '', address: '', price: '', bedrooms: '', bathrooms: '', parking: '', url: '', image_url: '' });
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md border border-primary/20 font-bold px-6 py-4 h-auto transition-all hover:scale-[1.02] active:scale-[0.98]">
                            <Plus className="w-5 h-5 mr-2" />
                            Añadir Propiedad
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px] bg-white  text-slate-900  border-slate-100  rounded-[2rem] p-6 shadow-2xl shadow-primary/30">
                        <DialogHeader>
                            <DialogTitle className="font-black text-xl text-primary ">
                                {editingId ? 'Editar Propiedad' : 'Nueva Propiedad'}
                            </DialogTitle>
                            <DialogDescription className="font-bold text-[10px] uppercase tracking-widest text-slate-400">
                                {editingId ? 'Modifica los detalles de esta propiedad.' : 'Añade los detalles básicos de la captación.'}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-6 py-4">
                            <div className="grid gap-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">URL del Portal (Opcional)</label>
                                <div className="flex gap-2 relative">
                                    <Input
                                        value={newProperty.url}
                                        onChange={(e) => setNewProperty({ ...newProperty, url: e.target.value })}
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
                                {newProperty.image_url && (
                                    <div className="relative h-32 w-full rounded-2xl overflow-hidden bg-slate-100  border-2 border-transparent hover:border-primary/20 transition-colors">
                                        <img src={newProperty.image_url} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <div className="pt-2">
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        id="photo-upload"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const url = URL.createObjectURL(file);
                                                setNewProperty({ ...newProperty, image_url: url });
                                            }
                                        }}
                                    />
                                    <label
                                        htmlFor="photo-upload"
                                        className="h-14 w-full flex items-center justify-center gap-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer hover:bg-slate-100 hover:border-primary/30 transition-all text-slate-500 font-bold text-[10px] uppercase tracking-widest group"
                                    >
                                        <div className="bg-white p-2 rounded-[10px] shadow-sm border border-slate-200 group-hover:text-primary transition-colors">
                                            <Upload className="w-4 h-4" />
                                        </div>
                                        {newProperty.image_url ? "Cambiar Imagen" : "Subir Foto desde galería"}
                                    </label>
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Título</label>
                                <Input
                                    value={newProperty.title}
                                    onChange={(e) => setNewProperty({ ...newProperty, title: e.target.value })}
                                    placeholder="Ej: Villa en Costa Adeje"
                                    className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dirección</label>
                                <Input
                                    value={newProperty.address}
                                    onChange={(e) => setNewProperty({ ...newProperty, address: e.target.value })}
                                    placeholder="Calle Principal 123"
                                    className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Precio (€)</label>
                                    <Input
                                        value={newProperty.price}
                                        onChange={(e) => setNewProperty({ ...newProperty, price: e.target.value })}
                                        placeholder="0.00"
                                        className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-lg font-black text-primary "
                                        type="number"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Habitaciones</label>
                                    <Input
                                        value={newProperty.bedrooms}
                                        onChange={(e) => setNewProperty({ ...newProperty, bedrooms: e.target.value })}
                                        placeholder="3"
                                        className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                        type="number"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Baños</label>
                                    <Input
                                        value={newProperty.bathrooms}
                                        onChange={(e) => setNewProperty({ ...newProperty, bathrooms: e.target.value })}
                                        placeholder="2"
                                        className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                        type="number"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Garaje</label>
                                    <Input
                                        value={newProperty.parking}
                                        onChange={(e) => setNewProperty({ ...newProperty, parking: e.target.value })}
                                        placeholder="1"
                                        className="h-14 bg-slate-50  border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                        type="number"
                                    />
                                </div>
                            </div>
                        </div>
                        <DialogFooter className="mt-6 border-t border-slate-100  pt-6">
                            <Button variant="ghost" onClick={() => {
                                setIsAddOpen(false);
                                setEditingId(null);
                                setNewProperty({ title: '', address: '', price: '', bedrooms: '', bathrooms: '', parking: '', url: '', image_url: '' });
                            }} className="rounded-xl font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100">Cancelar</Button>
                            <Button onClick={handleSaveProperty} disabled={adding} className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md font-bold px-8">
                                {adding ? 'Guardando...' : (editingId ? 'Guardar Cambios' : 'Guardar Propiedad')}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="bg-white  rounded-[2rem] shadow-xl border border-slate-100  p-6">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 pointer-events-none" />
                    <Input
                        className="pl-12 h-14 border-none bg-slate-50  rounded-2xl text-slate-900  placeholder:text-slate-400 font-bold focus-visible:ring-2 focus-visible:ring-primary/20"
                        placeholder="Buscar por título, dirección..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <p className="text-center col-span-full py-10 text-gray-400 font-body">Cargando propiedades...</p>
                ) : filteredProperties.map((property) => (
                    <div key={property.id} className="group overflow-hidden rounded-[2rem] bg-white  border border-slate-100  hover:border-accent-blue/30 shadow-sm hover:shadow-xl transition-all flex flex-col">
                        <div className="relative h-48 overflow-hidden bg-slate-100  shrink-0">
                            <img
                                src={property.image_url || property.photo_url || 'https://via.placeholder.com/400x300'}
                                alt={property.title || property.type || 'Propiedad'}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute top-4 right-4 px-3 py-1 bg-white/90  backdrop-blur rounded-full text-[10px] font-black text-primary  shadow-sm uppercase tracking-wider">
                                {property.status === 'Active' ? 'Activo' : property.status === 'Pending' ? 'Pendiente' : property.status || 'Vendido'}
                            </div>
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                            <div className="space-y-1 mb-4">
                                <h3 className="text-lg font-black text-primary  leading-tight truncate tracking-tight">{property.title || property.type || 'Sin título'}</h3>
                                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                                    <MapPin className="w-3.5 h-3.5" />
                                    <span className="truncate">{property.address || property.zone || 'Sin dirección'}</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between py-4 border-t border-slate-100  text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-auto">
                                <div className="flex items-center gap-1.5">
                                    <Bed className="w-4 h-4 text-slate-400" /> {property.bedrooms || 0}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Bath className="w-4 h-4 text-slate-400" /> {property.bathrooms || 0}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Car className="w-4 h-4 text-slate-400" /> {property.parking || 0}
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-slate-100 ">
                                <p className="text-xl font-black text-primary  tracking-tight">
                                    {formatCurrency(property.price || 0)}
                                </p>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="ghost"
                                        onClick={() => handleEditProperty(property)}
                                        className="h-8 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-accent-blue hover:bg-accent-blue/10 hover:text-accent-blue transition-colors"
                                    >
                                        Editar
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        onClick={() => setDeleteId(property.id)}
                                        className="h-8 w-8 p-0 rounded-xl text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Delete Confirmation Overlay */}
            {deleteId && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                    <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl space-y-4 text-center">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                            <Trash2 className="w-8 h-8 text-red-500" />
                        </div>
                        <h3 className="text-lg font-black text-slate-900">¿Eliminar propiedad?</h3>
                        <p className="text-sm text-slate-500">Se eliminará permanentemente del inventario.</p>
                        <div className="flex gap-3 pt-2">
                            <button onClick={() => setDeleteId(null)} className="flex-1 h-12 rounded-xl border border-slate-200 font-bold text-slate-500 hover:bg-slate-50 transition-colors">Cancelar</button>
                            <button onClick={handleDeleteProperty} disabled={deleting} className="flex-1 h-12 rounded-xl bg-red-500 text-white font-bold shadow-lg shadow-red-500/20 hover:bg-red-600 transition-colors">{deleting ? 'Eliminando...' : 'Sí, eliminar'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
