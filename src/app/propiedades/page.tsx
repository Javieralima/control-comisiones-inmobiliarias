'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, MapPin, Bed, Bath, Car, Loader2, RefreshCw, Home } from 'lucide-react';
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
            setProperties([
                { id: 1, title: 'Villa Moderna en la Playa', address: 'Costa Adeje, Tenerife', price: 1250000, status: 'Active', bedrooms: 4, bathrooms: 3, parking: 2, image_url: 'https://images.unsplash.com/photo-1613545325278-f24b0cae1224?q=80&w=2670&auto=format&fit=crop' },
                { id: 2, title: 'Apartamento Centro Ciudad', address: 'Santa Cruz, Tenerife', price: 450000, status: 'Pending', bedrooms: 2, bathrooms: 1, parking: 1, image_url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2670&auto=format&fit=crop' },
            ]);
        } else {
            setProperties(data);
        }
        setLoading(false);
    }

    const scrapeImage = async () => {
        if (!newProperty.url) return;
        setIsScraping(true);
        try {
            const res = await fetch(`/api/scrape?url=${encodeURIComponent(newProperty.url)}`);
            const data = await res.json();
            if (data.imageUrl) {
                setNewProperty(prev => ({ ...prev, image_url: data.imageUrl }));
            }
        } catch (e) {
            console.error("Scrape failed", e);
        } finally {
            setIsScraping(false);
        }
    };

    const handleAddProperty = async () => {
        if (!newProperty.title || !newProperty.price) return;
        setAdding(true);

        const newItem = {
            title: newProperty.title,
            address: newProperty.address,
            price: parseFloat(newProperty.price),
            bedrooms: parseInt(newProperty.bedrooms) || 0,
            bathrooms: parseInt(newProperty.bathrooms) || 0,
            parking: parseInt(newProperty.parking) || 0,
            status: 'Active',
            image_url: newProperty.image_url
        };

        const { error } = await supabase.from('properties').insert(newItem);

        if (error) {
            console.error('Error adding property:', error);
            // Fallback mock
            setProperties([{
                id: Date.now(),
                ...newItem,
                status: 'Active',
            }, ...properties]);
        } else {
            fetchProperties();
        }
        setAdding(false);
        setIsAddOpen(false);
        setNewProperty({ title: '', address: '', price: '', bedrooms: '', bathrooms: '', parking: '', url: '', image_url: '' });
    };

    const filteredProperties = properties.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.address.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col min-h-screen p-4 md:p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-xl">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-primary dark:text-slate-100 flex items-center gap-2">
                        <Home className="w-5 h-5 text-accent-blue" />
                        Propiedades
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                        Gestión de inventario y captaciones
                    </p>
                </div>

                <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md border border-primary/20 font-bold px-6 py-4 h-auto transition-all hover:scale-[1.02] active:scale-[0.98]">
                            <Plus className="w-5 h-5 mr-2" />
                            Añadir Propiedad
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px] bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-100 dark:border-slate-800 rounded-[2rem] p-6 shadow-2xl shadow-primary/30">
                        <DialogHeader>
                            <DialogTitle className="font-black text-xl text-primary dark:text-slate-100">Nueva Propiedad</DialogTitle>
                            <DialogDescription className="font-bold text-[10px] uppercase tracking-widest text-slate-400">
                                Añade los detalles básicos de la captación.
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
                                        className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold w-full pr-14"
                                    />
                                    <Button type="button" size="icon" variant="ghost" onClick={scrapeImage} disabled={isScraping} className="absolute right-2 top-2 h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary">
                                        {isScraping ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                                    </Button>
                                </div>
                            </div>

                            {/* Preview Image & Manual URL Override */}
                            <div className="space-y-3">
                                {newProperty.image_url && (
                                    <div className="relative h-32 w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-transparent hover:border-primary/20 transition-colors">
                                        <img src={newProperty.image_url} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <div className="grid gap-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">URL de la Foto</label>
                                    <Input
                                        value={newProperty.image_url}
                                        onChange={(e) => setNewProperty({ ...newProperty, image_url: e.target.value })}
                                        placeholder="https://example.com/image.jpg"
                                        className="h-12 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-xs font-medium"
                                    />
                                    <p className="text-[9px] font-bold text-accent-blue/70 uppercase tracking-widest">Si el scraping falla, pega enlace directo.</p>
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Título</label>
                                <Input
                                    value={newProperty.title}
                                    onChange={(e) => setNewProperty({ ...newProperty, title: e.target.value })}
                                    placeholder="Ej: Villa en Costa Adeje"
                                    className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dirección</label>
                                <Input
                                    value={newProperty.address}
                                    onChange={(e) => setNewProperty({ ...newProperty, address: e.target.value })}
                                    placeholder="Calle Principal 123"
                                    className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Precio (€)</label>
                                    <Input
                                        value={newProperty.price}
                                        onChange={(e) => setNewProperty({ ...newProperty, price: e.target.value })}
                                        placeholder="0.00"
                                        className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-lg font-black text-primary dark:text-slate-100"
                                        type="number"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Habitaciones</label>
                                    <Input
                                        value={newProperty.bedrooms}
                                        onChange={(e) => setNewProperty({ ...newProperty, bedrooms: e.target.value })}
                                        placeholder="3"
                                        className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                        type="number"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Baños</label>
                                    <Input
                                        value={newProperty.bathrooms}
                                        onChange={(e) => setNewProperty({ ...newProperty, bathrooms: e.target.value })}
                                        placeholder="2"
                                        className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                        type="number"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Garaje</label>
                                    <Input
                                        value={newProperty.parking}
                                        onChange={(e) => setNewProperty({ ...newProperty, parking: e.target.value })}
                                        placeholder="1"
                                        className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                        type="number"
                                    />
                                </div>
                            </div>
                        </div>
                        <DialogFooter className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-6">
                            <Button variant="ghost" onClick={() => setIsAddOpen(false)} className="rounded-xl font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100">Cancelar</Button>
                            <Button onClick={handleAddProperty} disabled={adding} className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md font-bold px-8">
                                {adding ? 'Guardando...' : 'Guardar Propiedad'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-xl border border-slate-100 dark:border-slate-800 p-6">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 pointer-events-none" />
                    <Input
                        className="pl-12 h-14 border-none bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 font-bold focus-visible:ring-2 focus-visible:ring-primary/20"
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
                    <div key={property.id} className="group overflow-hidden rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-accent-blue/30 shadow-sm hover:shadow-xl transition-all flex flex-col">
                        <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                            <img
                                src={property.image_url || 'https://via.placeholder.com/400x300'}
                                alt={property.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur rounded-full text-[10px] font-black text-primary dark:text-slate-100 shadow-sm uppercase tracking-wider">
                                {property.status === 'Active' ? 'Activo' : property.status === 'Pending' ? 'Pendiente' : 'Vendido'}
                            </div>
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                            <div className="space-y-1 mb-4">
                                <h3 className="text-lg font-black text-primary dark:text-slate-100 leading-tight truncate tracking-tight">{property.title}</h3>
                                <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                                    <MapPin className="w-3.5 h-3.5" />
                                    <span className="truncate">{property.address || 'Sin dirección'}</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between py-4 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-auto">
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

                            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                                <p className="text-xl font-black text-primary dark:text-slate-100 tracking-tight">
                                    {formatCurrency(property.price || 0)}
                                </p>
                                <Button variant="ghost" className="h-8 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-accent-blue hover:bg-accent-blue/10 hover:text-accent-blue transition-colors">
                                    Editar
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
