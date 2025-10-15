import { Card } from "@heroui/react"
import type { ReactNode } from "react"


export interface MetricCardProps {
    title: string
    subtitle: string
    value: string | number
    hasButton?: boolean
    buttonColor?: "green" | "orange" | "blue" | "red" | "purple"
    isActive?: boolean
    onButtonClick?: () => void
    buttonTitle?: string
    valueColor?: "default" | "green" | "orange" | "blue" | "red" | "purple" | "custom"
    customValueColor?: string
    className?: string
    children?: ReactNode
}

const colorVariants = {
    green: {
        button:
            "border-gray-300 hover:border-green-400 hover:bg-green-50 focus:ring-green-300 dark:border-gray-600 dark:hover:border-green-500 dark:hover:bg-green-950",
        buttonActive: "bg-green-500",
        value: "text-green-600 dark:text-green-400",
    },
    orange: {
        button:
            "border-gray-300 hover:border-orange-400 hover:bg-orange-50 focus:ring-orange-300 dark:border-gray-600 dark:hover:border-orange-500 dark:hover:bg-orange-950",
        buttonActive: "bg-orange-500",
        value: "text-orange-600 dark:text-orange-400",
    },
    blue: {
        button:
            "border-gray-300 hover:border-blue-400 hover:bg-blue-50 focus:ring-blue-300 dark:border-gray-600 dark:hover:border-blue-500 dark:hover:bg-blue-950",
        buttonActive: "bg-blue-500",
        value: "text-blue-600 dark:text-blue-400",
    },
    red: {
        button:
            "border-gray-300 hover:border-red-400 hover:bg-red-50 focus:ring-red-300 dark:border-gray-600 dark:hover:border-red-500 dark:hover:bg-red-950",
        buttonActive: "bg-red-500",
        value: "text-red-600 dark:text-red-400",
    },
    purple: {
        button:
            "border-gray-300 hover:border-purple-400 hover:bg-purple-50 focus:ring-purple-300 dark:border-gray-600 dark:hover:border-purple-500 dark:hover:bg-purple-950",
        buttonActive: "bg-purple-500",
        value: "text-purple-600 dark:text-purple-400",
    },
}

const defaultValueColors = {
    default: "text-foreground",
    green: "text-green-600 dark:text-green-400",
    orange: "text-orange-600 dark:text-orange-400",
    blue: "text-blue-600 dark:text-blue-400",
    red: "text-red-600 dark:text-red-400",
    purple: "text-purple-600 dark:text-purple-400",
    custom: "",
}

export function MetricCard({
    title,
    subtitle,
    value,
    hasButton = false,
    buttonColor = "green",
    isActive = false,
    onButtonClick,
    buttonTitle,
    valueColor = "default",
    customValueColor,
    className,
    children,
}: MetricCardProps) {
    const buttonVariant = colorVariants[buttonColor]

    const getValueColorClass = () => {
        if (valueColor === "custom" && customValueColor) {
            return customValueColor
        }
        return defaultValueColors[valueColor]
    }

    return (
        <Card className={`relative ${className}`}>
            <div className="text-center p-4">
                {hasButton && (
                    <div className="absolute top-4 right-4">
                        <button
                            onClick={onButtonClick}
                            className={`w-6 h-6 rounded-full border-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 ${buttonVariant.button}`}
                            title={buttonTitle}
                        >
                            {isActive && <div className={`w-2 h-2 rounded-full mx-auto mt-1 ${buttonVariant.buttonActive}`} />}
                        </button>
                    </div>
                )}

                <div className="text-xs font-medium text-muted-foreground mb-2">{title}</div>

                <div className="text-lg font-medium text-muted-foreground mb-1">{subtitle}</div>

                <div className={`text-3xl font-bold ${getValueColorClass()}`}>{value}</div>

                {children}
            </div>
        </Card>
    )
}