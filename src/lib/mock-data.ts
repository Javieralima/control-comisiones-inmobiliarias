import { Agent, Operation } from './types';

export const MOCK_AGENTS: Agent[] = [
    {
        id: '1',
        nombre: 'Ana García',
        email: 'ana.garcia@inmo.com',
        rol: 'COMERCIAL',
        tipo_contrato: 'AUTONOMO',
        config_fiscal: { retencion_irpf: 15.0, impuesto_indirecto: 7.0, nombre_impuesto_indirecto: 'IGIC' },
        estado: 'ACTIVO',
        avatar_url: 'https://i.pravatar.cc/150?u=ana'
    },
    {
        id: '2',
        nombre: 'Carlos Rodríguez',
        email: 'carlos.rod@inmo.com',
        rol: 'COMERCIAL',
        tipo_contrato: 'AUTONOMO',
        config_fiscal: { retencion_irpf: 7.0, impuesto_indirecto: 21.0, nombre_impuesto_indirecto: 'IVA' }, // Nuevo autónomo
        estado: 'ACTIVO',
        avatar_url: 'https://i.pravatar.cc/150?u=carlos'
    },
    {
        id: '3',
        nombre: 'Laura Martínez',
        email: 'laura.mar@inmo.com',
        rol: 'COORDINADOR',
        tipo_contrato: 'ASALARIADO',
        config_fiscal: { retencion_irpf: 0, impuesto_indirecto: 0, nombre_impuesto_indirecto: 'EXENTO' },
        estado: 'ACTIVO',
        avatar_url: 'https://i.pravatar.cc/150?u=laura'
    }
];

export const MOCK_OPERATIONS: Operation[] = [
    {
        id: 'op-101',
        referencia: 'REF-2023-001',
        direccion_inmueble: 'Calle Mayor 45, 3A',
        fecha_firma: '2023-10-15',
        precio_venta: 250000,
        comision_total_agencia: 12500,
        estado: 'COBRADA',
        participantes: [
            { id: 'p1', operacion_id: 'op-101', agente_id: '1', rol_en_venta: 'CAPTADOR', porcentaje_reparto: 20, monto_calculado: 2500 },
            { id: 'p2', operacion_id: 'op-101', agente_id: '2', rol_en_venta: 'VENDEDOR', porcentaje_reparto: 20, monto_calculado: 2500 }
        ]
    },
    {
        id: 'op-102',
        referencia: 'REF-2023-005',
        direccion_inmueble: 'Av. Marítima 12, 8B',
        fecha_firma: '2023-10-22',
        precio_venta: 480000,
        comision_total_agencia: 24000,
        estado: 'PENDIENTE',
        participantes: [
            { id: 'p3', operacion_id: 'op-102', agente_id: '1', rol_en_venta: 'VENDEDOR', porcentaje_reparto: 30, monto_calculado: 7200 }
        ]
    }
];
