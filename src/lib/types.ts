export type UserRole = 'COORDINADOR' | 'COMERCIAL' | 'ADMIN';
export type ContractType = 'AUTONOMO' | 'ASALARIADO';

export interface FiscalConfig {
    retencion_irpf: number; // Porcentaje (ej. 15.0)
    impuesto_indirecto: number; // Porcentaje (ej. 7.0 para IGIC, 21.0 para IVA)
    nombre_impuesto_indirecto: string; // "IGIC", "IVA", etc.
}

export interface Agent {
    id: string;
    nombre: string;
    email: string;
    rol: UserRole;
    tipo_contrato: ContractType;
    config_fiscal: FiscalConfig;
    estado: 'ACTIVO' | 'INACTIVO';
    avatar_url?: string;
    telefono?: string;
}

export type OperationStatus = 'PENDIENTE' | 'FIRMADA' | 'COBRADA' | 'CERRADA' | 'CANCELADA';

export interface Operation {
    id: string;
    property_id?: string;
    referencia: string;
    direccion_inmueble: string;
    fecha_firma: string; // ISO Date
    precio_venta: number;
    comision_total_agencia: number; // Monto neto agencia (base imponible)
    estado: OperationStatus;
    observaciones?: string;
    participantes: OperationParticipant[];
}

export type OperationRole = 'CAPTADOR' | 'VENDEDOR' | 'COORDINADOR' | 'DIRECTOR_COMERCIAL';

export interface OperationParticipant {
    id: string; // ID único de la participación
    operacion_id: string;
    agente_id: string;
    rol_en_venta: OperationRole;
    porcentaje_reparto: number; // % sobre la comisión total de agencia (o sobre base repartible)
    monto_calculado?: number; // Valor calculado (lectura)
}

export type SettlementStatus = 'BORRADOR' | 'APROBADO' | 'PAGADO';

export interface Settlement {
    id: string;
    agente_id: string;
    periodo: string; // YYYY-MM
    fecha_generacion: string;
    detalles: SettlementDetail[];
    total_honorarios: number; // Suma de bases
    base_imponible_irpf: number;
    monto_irpf: number;
    base_imponible_iva_igic: number;
    monto_iva_igic: number;
    total_a_pagar: number;
    estado: SettlementStatus;
}

export interface SettlementDetail {
    operacion_id: string;
    referencia_operacion: string;
    rol: OperationRole;
    base_comision: number;
    porcentaje_aplicado: number;
}
