import { Agent, Operation, OperationParticipant } from './types';

export interface CalculationResult {
    operation_id: string;
    total_agencia: number;
    reparto_agentes: AgentDistribution[];
    total_repartido_agentes: number;
    margen_agencia: number;
}

export interface AgentDistribution {
    agent_id: string;
    agent_name: string;
    rol: string;
    base_comision: number; // El monto bruto que le corresponde
    impuestos: {
        tipo_irpf: number;
        monto_irpf: number;
        tipo_indirecto: number; // IVA/IGIC
        nombre_indirecto: string;
        monto_indirecto: number;
    };
    total_a_pagar: number; // Base - IRPF + Indirecto
}

/**
 * Calcula el reparto de comisiones para una operación dada
 */
export function calculateCommissionDistribution(
    operation: Operation,
    agents: Agent[]
): CalculationResult {
    const { comision_total_agencia, participantes } = operation;

    let total_repartido = 0;
    const reparto_agentes: AgentDistribution[] = [];

    participantes.forEach((part) => {
        const agent = agents.find(a => a.id === part.agente_id);
        if (!agent) {
            console.warn(`Agente ${part.agente_id} no encontrado`);
            return;
        }

        // 1. Calcular Base (Bruta) del Agente
        const base_comision = (comision_total_agencia * part.porcentaje_reparto) / 100;

        // 2. Calcular Impuestos
        // IRPF (Reta)
        const monto_irpf = (base_comision * agent.config_fiscal.retencion_irpf) / 100;

        // Impuesto Indirecto (Suma)
        const monto_indirecto = (base_comision * agent.config_fiscal.impuesto_indirecto) / 100;

        // 3. Total a Pagar (Transferencia)
        const total_a_pagar = base_comision - monto_irpf + monto_indirecto;

        reparto_agentes.push({
            agent_id: agent.id,
            agent_name: agent.nombre,
            rol: part.rol_en_venta,
            base_comision,
            impuestos: {
                tipo_irpf: agent.config_fiscal.retencion_irpf,
                monto_irpf,
                tipo_indirecto: agent.config_fiscal.impuesto_indirecto,
                nombre_indirecto: agent.config_fiscal.nombre_impuesto_indirecto,
                monto_indirecto
            },
            total_a_pagar
        });

        total_repartido += base_comision;
    });

    return {
        operation_id: operation.id,
        total_agencia: comision_total_agencia,
        reparto_agentes,
        total_repartido_agentes: total_repartido,
        margen_agencia: comision_total_agencia - total_repartido
    };
}

export interface SettlementSummary {
    agent_id: string;
    agent_name: string;
    total_base: number;
    total_irpf: number;
    total_indirecto: number;
    total_pagar: number;
    operations_count: number;
}

export function calculateMonthlySettlements(
    operations: Operation[],
    agents: Agent[]
): SettlementSummary[] {
    // 1. Filtrar operaciones cobradas (para simplificar, usamos todas las cobradas del mock)
    const cobradas = operations.filter(op => op.estado === 'COBRADA');

    const settlementMap = new Map<string, SettlementSummary>();

    cobradas.forEach(op => {
        const calc = calculateCommissionDistribution(op, agents);

        calc.reparto_agentes.forEach(reparto => {
            const existing = settlementMap.get(reparto.agent_id) || {
                agent_id: reparto.agent_id,
                agent_name: reparto.agent_name,
                total_base: 0,
                total_irpf: 0,
                total_indirecto: 0,
                total_pagar: 0,
                operations_count: 0
            };

            existing.total_base += reparto.base_comision;
            existing.total_irpf += reparto.impuestos.monto_irpf;
            existing.total_indirecto += reparto.impuestos.monto_indirecto;
            existing.total_pagar += reparto.total_a_pagar;
            existing.operations_count += 1;

            settlementMap.set(reparto.agent_id, existing);
        });
    });

    return Array.from(settlementMap.values());
}
