"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { Agent, Operation } from "@/lib/types"
import { MOCK_AGENTS, MOCK_OPERATIONS } from "@/lib/mock-data"

import { createClient } from "@/lib/supabase/client"

interface AppState {
    agents: Agent[];
    operations: Operation[];
    addAgent: (agent: Agent) => void;
    updateAgent: (agent: Agent) => void;
    addOperation: (operation: Operation) => void;
    updateOperation: (operation: Operation) => void;
    refreshData: () => Promise<void>;
}

const AppContext = createContext<AppState | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [agents, setAgents] = useState<Agent[]>([])
    const [operations, setOperations] = useState<Operation[]>([])
    const [isLoaded, setIsLoaded] = useState(false)
    const supabase = createClient()

    const refreshData = async () => {
        try {
            // Fetch Agents
            const { data: agentsData, error: agentsError } = await supabase
                .from('agents')
                .select('*')
                .order('created_at', { ascending: true })

            if (agentsError) throw agentsError
            if (agentsData) setAgents(agentsData as Agent[])

            // Fetch Operations with Participants
            const { data: opsData, error: opsError } = await supabase
                .from('operations')
                .select(`
                    *,
                    participantes:operation_participants (*)
                `)
                .order('created_at', { ascending: false })

            if (opsError) throw opsError
            if (opsData) setOperations(opsData as unknown as Operation[])

        } catch (error) {
            console.error("Error fetching data from Supabase:", error)
        } finally {
            setIsLoaded(true)
        }
    }

    // Load from Supabase on mount
    useEffect(() => {
        refreshData()
    }, [])

    const addAgent = (agent: Agent) => setAgents((prev) => [...prev, agent])
    const updateAgent = (updatedAgent: Agent) => setAgents((prev) => prev.map((a) => (a.id === updatedAgent.id ? updatedAgent : a)))
    const addOperation = (operation: Operation) => setOperations((prev) => [...prev, operation])
    const updateOperation = (updatedOperation: Operation) => setOperations((prev) => prev.map((o) => (o.id === updatedOperation.id ? updatedOperation : o)))

    return (
        <AppContext.Provider value={{ agents, operations, addAgent, updateAgent, addOperation, updateOperation, refreshData }}>
            {children}
        </AppContext.Provider>
    )
}

export function useApp() {
    const context = useContext(AppContext)
    if (context === undefined) {
        throw new Error("useApp must be used within an AppProvider")
    }
    return context
}
