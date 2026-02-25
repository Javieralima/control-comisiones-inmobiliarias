import { createClient } from '@supabase/supabase-js'
import { MOCK_AGENTS, MOCK_OPERATIONS } from '../src/lib/mock-data'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Missing SUPABASE credentials in .env.local")
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function seed() {
    console.log('🌱 Starting DB Seeder...')

    // 1. Seed Agents
    console.log('Inserting Agents...')
    for (const agent of MOCK_AGENTS) {
        // Let Supabase auto-generate the UUID
        const { error } = await supabase.from('agents').insert({
            nombre: agent.nombre,
            email: agent.email,
            rol: agent.rol,
            tipo_contrato: agent.tipo_contrato,
            config_fiscal: agent.config_fiscal,
            estado: agent.estado,
            avatar_url: agent.avatar_url,
        })
        if (error) console.error('Error inserting agent:', error.message)
    }

    console.log('✅ Agents Seeding completed')

    // NOTE: Inserting operations and participants will require mapping the string IDs from mock to proper UUIDs. 
    // Since we only need visual data to ensure the connection works, let's fetch the inserted agents and assign them.
    const { data: dbAgents } = await supabase.from('agents').select('id, email')

    if (!dbAgents || dbAgents.length === 0) {
        console.log('No agents found to link operations')
        return;
    }

    console.log('Inserting Operations...')
    for (const op of MOCK_OPERATIONS) {
        const { data: newOp, error: opError } = await supabase.from('operations').insert({
            referencia: op.referencia,
            direccion_inmueble: op.direccion_inmueble,
            fecha_firma: op.fecha_firma,
            precio_venta: op.precio_venta,
            comision_total_agencia: op.comision_total_agencia,
            estado: op.estado,
        }).select('id').single()

        if (opError) {
            console.error('Error inserting operation:', opError.message)
            continue
        }

        // Insert Participants
        console.log(`Inserting Participants for operation ${op.referencia}...`)
        for (const part of op.participantes) {
            // Find corresponding dbAgent UUID. 
            // Our mock maps Agent "1" to Ana, Agent "2" to Carlos. Let's just pick a random agent or map by order.
            let agentId = dbAgents[0].id;
            if (part.agente_id === '2' && dbAgents.length > 1) agentId = dbAgents[1].id;
            if (part.agente_id === '3' && dbAgents.length > 2) agentId = dbAgents[2].id;

            const { error: partError } = await supabase.from('operation_participants').insert({
                operacion_id: newOp.id,
                agente_id: agentId,
                rol_en_venta: part.rol_en_venta,
                porcentaje_reparto: part.porcentaje_reparto
            })
            if (partError) console.error('Error inserting participant:', partError.message)
        }
    }

    console.log('✅ Operations Seeding completed')
}

seed().catch(console.error)
