"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { Agent, Operation } from "@/lib/types"
import { MOCK_AGENTS, MOCK_OPERATIONS } from "@/lib/mock-data"

interface AppState {
    agents: Agent[];
    operations: Operation[];
    addAgent: (agent: Agent) => void;
    updateAgent: (agent: Agent) => void;
    addOperation: (operation: Operation) => void;
    updateOperation: (operation: Operation) => void;
}

const AppContext = createContext<AppState | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [agents, setAgents] = useState<Agent[]>(MOCK_AGENTS)
    const [operations, setOperations] = useState<Operation[]>(MOCK_OPERATIONS)
    const [isLoaded, setIsLoaded] = useState(false)

    // Load from localStorage on mount
    useEffect(() => {
        const storedAgents = localStorage.getItem("app_agents")
        const storedOperations = localStorage.getItem("app_operations")

        if (storedAgents) setAgents(JSON.parse(storedAgents))
        if (storedOperations) setOperations(JSON.parse(storedOperations))

        setIsLoaded(true)
    }, [])

    // Persist to localStorage whenever state changes
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem("app_agents", JSON.stringify(agents))
            localStorage.setItem("app_operations", JSON.stringify(operations))
        }
    }, [agents, operations, isLoaded])

    const addAgent = (agent: Agent) => {
        setAgents((prev) => [...prev, agent])
    }

    const updateAgent = (updatedAgent: Agent) => {
        setAgents((prev) => prev.map((a) => (a.id === updatedAgent.id ? updatedAgent : a)))
    }

    const addOperation = (operation: Operation) => {
        setOperations((prev) => [...prev, operation])
    }

    const updateOperation = (updatedOperation: Operation) => {
        setOperations((prev) => prev.map((o) => (o.id === updatedOperation.id ? updatedOperation : o)))
    }

    return (
        <AppContext.Provider value={{ agents, operations, addAgent, updateAgent, addOperation, updateOperation }}>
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
