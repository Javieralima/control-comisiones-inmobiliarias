import * as React from "react"
import { cn } from "@/lib/utils"

interface StepperProps {
    steps: {
        id: string | number
        label: string
        status: "active" | "completed" | "inactive"
    }[]
}

export function Stepper({ steps }: StepperProps) {
    return (
        <div className="relative flex justify-between items-center px-4 w-full">
            <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-gray-200 dark:bg-gray-700 -z-0 transform -translate-y-1/2"></div>
            {steps.map((step, index) => (
                <div key={step.id} className="relative z-10 flex flex-col items-center gap-1">
                    <div
                        className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ring-4 ring-white dark:ring-background-dark transition-all duration-300",
                            step.status === "active" && "bg-primary text-white shadow-lg shadow-primary/30 transform scale-110",
                            step.status === "completed" && "bg-primary text-white shadow-md",
                            step.status === "inactive" && "bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 text-gray-400"
                        )}
                    >
                        {step.status === "completed" ? (
                            <span className="material-icons-round text-sm">check</span>
                        ) : (
                            <span>{index + 1}</span>
                        )}
                    </div>
                    <span
                        className={cn(
                            "text-xs font-bold mt-1 uppercase tracking-wider",
                            step.status === "active" ? "text-primary" : "text-gray-400 dark:text-gray-500"
                        )}
                    >
                        {step.label}
                    </span>
                </div>
            ))}
        </div>
    )
}
