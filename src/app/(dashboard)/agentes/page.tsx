'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, Mail, Plus, Pencil, X, Check, Phone } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";

export default function AgentesPage() {
    const supabase = createClient();
    const [agents, setAgents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editAgent, setEditAgent] = useState<any>({
        id: '',
        nombre: '',
        email: '',
        rol: 'COMERCIAL',
        tipo_contrato: 'AUTONOMO',
        telefono: '',
        estado: 'ACTIVO',
        config_fiscal: {
            retencion_irpf: 15,
            impuesto_indirecto: 21,
            nombre_impuesto_indirecto: 'IVA'
        }
    });

    const fetchAgents = async () => {
        setLoading(true);
        const { data } = await supabase.from('agents').select('*').order('created_at', { ascending: false });
        if (data) {
            setAgents(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchAgents();
    }, []);

    const handleEditClick = (agent: any) => {
        setEditAgent({
            id: agent.id,
            nombre: agent.nombre || '',
            email: agent.email || '',
            rol: agent.rol || 'COMERCIAL',
            tipo_contrato: agent.tipo_contrato || 'AUTONOMO',
            telefono: agent.telefono || '',
            estado: agent.estado || 'ACTIVO',
            config_fiscal: agent.config_fiscal || {
                retencion_irpf: 15,
                impuesto_indirecto: 21,
                nombre_impuesto_indirecto: 'IVA'
            }
        });
        setIsEditOpen(true);
    };

    const handleSaveAgent = async () => {
        if (!editAgent.nombre || !editAgent.email) return;
        setSaving(true);

        const updateData: any = {
            nombre: editAgent.nombre,
            email: editAgent.email,
            rol: editAgent.rol,
            tipo_contrato: editAgent.tipo_contrato,
            telefono: editAgent.telefono,
            estado: editAgent.estado,
            config_fiscal: editAgent.config_fiscal
        };

        const { error } = await supabase.from('agents').update(updateData).eq('id', editAgent.id);

        if (error) {
            console.error('Error updating agent:', error);
        } else {
            await fetchAgents();
        }

        setSaving(false);
        setIsEditOpen(false);
    };

    return (
        <div className="flex flex-col min-h-screen p-4 md:p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white  p-6 rounded-[2rem] border border-slate-100  shadow-xl">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-primary  flex items-center gap-2">
                        <Users className="w-5 h-5 text-accent-blue" />
                        Gestión de Equipo
                    </h1>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                        Administración de usuarios y roles
                    </p>
                </div>
                <Link href="/agentes/new">
                    <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md border border-primary/20 font-bold px-6 py-4 h-auto transition-all hover:scale-[1.02] active:scale-[0.98]">
                        <Plus className="w-5 h-5 mr-2" />
                        Añadir Agente
                    </Button>
                </Link>
            </div>

            {/* Edit Agent Dialog */}
            <Dialog open={isEditOpen} onOpenChange={(open) => {
                setIsEditOpen(open);
                if (!open) setEditAgent({ id: '', nombre: '', email: '', rol: 'COMERCIAL', tipo_contrato: 'AUTONOMO', telefono: '', estado: 'ACTIVO', config_fiscal: { retencion_irpf: 15, impuesto_indirecto: 21, nombre_impuesto_indirecto: 'IVA' } });
            }}>
                <DialogContent className="sm:max-w-[500px] bg-white  text-slate-900  border-slate-100  rounded-[2rem] p-6 shadow-2xl shadow-primary/30">
                    <DialogHeader>
                        <DialogTitle className="font-black text-xl text-primary ">Editar Agente</DialogTitle>
                        <DialogDescription className="font-bold text-[10px] uppercase tracking-widest text-slate-400">
                            Modifica los datos del agente seleccionado.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-5 py-4 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
                        <div className="grid gap-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nombre Completo</Label>
                            <Input
                                value={editAgent.nombre}
                                onChange={(e) => setEditAgent({ ...editAgent, nombre: e.target.value })}
                                placeholder="Nombre del agente"
                                className="h-14 bg-slate-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email</Label>
                            <Input
                                value={editAgent.email}
                                onChange={(e) => setEditAgent({ ...editAgent, email: e.target.value })}
                                placeholder="email@empresa.com"
                                type="email"
                                className="h-14 bg-slate-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Teléfono</Label>
                            <Input
                                value={editAgent.telefono}
                                onChange={(e) => setEditAgent({ ...editAgent, telefono: e.target.value })}
                                placeholder="+34 600 000 000"
                                className="h-14 bg-slate-50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rol</Label>
                                <Select value={editAgent.rol} onValueChange={(val) => setEditAgent({ ...editAgent, rol: val })}>
                                    <SelectTrigger className="h-14 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 text-sm font-bold shadow-none">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-slate-100 shadow-xl">
                                        <SelectItem value="COMERCIAL" className="font-medium">Comercial</SelectItem>
                                        <SelectItem value="COORDINADOR" className="font-medium">Coordinador</SelectItem>
                                        <SelectItem value="ADMIN" className="font-medium">Administrador</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contrato</Label>
                                <Select value={editAgent.tipo_contrato} onValueChange={(val) => setEditAgent({ ...editAgent, tipo_contrato: val })}>
                                    <SelectTrigger className="h-14 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 text-sm font-bold shadow-none">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-slate-100 shadow-xl">
                                        <SelectItem value="AUTONOMO" className="font-medium">Autónomo</SelectItem>
                                        <SelectItem value="ASALARIADO" className="font-medium">Asalariado</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Fiscal Config */}
                        <div className="border-t border-slate-100 pt-4">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-accent-blue mb-3 block">Configuración Fiscal</Label>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="grid gap-1">
                                    <Label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">% IRPF</Label>
                                    <Input
                                        type="number"
                                        step="0.1"
                                        value={editAgent.config_fiscal?.retencion_irpf || 0}
                                        onChange={(e) => setEditAgent({ ...editAgent, config_fiscal: { ...editAgent.config_fiscal, retencion_irpf: parseFloat(e.target.value) } })}
                                        className="h-12 bg-slate-50 border-none rounded-xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                    />
                                </div>
                                <div className="grid gap-1">
                                    <Label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Impuesto</Label>
                                    <Select
                                        value={editAgent.config_fiscal?.nombre_impuesto_indirecto || 'IVA'}
                                        onValueChange={(val) => setEditAgent({ ...editAgent, config_fiscal: { ...editAgent.config_fiscal, nombre_impuesto_indirecto: val } })}
                                    >
                                        <SelectTrigger className="h-12 bg-slate-50 border-none rounded-xl text-sm font-bold shadow-none">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl">
                                            <SelectItem value="IVA">IVA</SelectItem>
                                            <SelectItem value="IGIC">IGIC</SelectItem>
                                            <SelectItem value="EXENTO">Exento</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-1">
                                    <Label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">% Imp.</Label>
                                    <Input
                                        type="number"
                                        step="0.1"
                                        value={editAgent.config_fiscal?.impuesto_indirecto || 0}
                                        onChange={(e) => setEditAgent({ ...editAgent, config_fiscal: { ...editAgent.config_fiscal, impuesto_indirecto: parseFloat(e.target.value) } })}
                                        className="h-12 bg-slate-50 border-none rounded-xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-bold"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <DialogFooter className="mt-4 border-t border-slate-100 pt-4">
                        <Button variant="ghost" onClick={() => setIsEditOpen(false)} className="rounded-xl font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100">Cancelar</Button>
                        <Button onClick={handleSaveAgent} disabled={saving} className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md font-bold px-8">
                            {saving ? 'Guardando...' : 'Guardar Cambios'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? <p className="text-center text-slate-400 py-10 font-bold text-sm tracking-wide col-span-full">Cargando agentes...</p> : agents.map((member) => (
                    <div key={member.id} className="group rounded-[2rem] bg-white  border border-slate-100  shadow-sm hover:shadow-xl hover:border-accent-blue/30 transition-all p-6 cursor-pointer flex items-center gap-4 relative">
                        <div className="h-14 w-14 rounded-full bg-primary flex items-center justify-center text-white font-black text-lg shadow-inner shadow-white/20 shrink-0">
                            {member.nombre ? member.nombre.substring(0, 2).toUpperCase() : 'AG'}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <h3 className="text-base font-black text-primary  truncate">{member.nombre || 'Agente'}</h3>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-[9px] font-bold bg-slate-50  border border-slate-200  text-slate-500 px-2 py-0.5 rounded-md uppercase tracking-widest">{member.rol || 'COMERCIAL'}</span>
                                <span className="text-[9px] font-bold bg-accent-blue/10 text-accent-blue px-2 py-0.5 rounded-md uppercase tracking-widest">{member.tipo_contrato || 'AUTONOMO'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest group-hover:text-accent-blue transition-colors truncate">
                                <Mail className="w-3.5 h-3.5 shrink-0" /> {member.email || 'Sin email'}
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditClick(member)}
                            className="absolute top-4 right-4 h-9 w-9 rounded-xl text-slate-300 hover:text-accent-blue hover:bg-accent-blue/10 transition-colors opacity-0 group-hover:opacity-100"
                        >
                            <Pencil className="w-4 h-4" />
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
}
