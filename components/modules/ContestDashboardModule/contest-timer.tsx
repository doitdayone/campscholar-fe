"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/core/common/card"
import { differenceInSeconds, parseISO } from "date-fns"
import { AlertCircle } from "lucide-react"

export default function ContestTimer({ endTime }: { endTime: string }) {
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    percentage: 100,
    isEnding: false,
  })

  useEffect(() => {
    const calculateTimeLeft = () => {
      try {
        const now = new Date()
        const end = parseISO(endTime)
        const totalSeconds = differenceInSeconds(end, now)

        if (totalSeconds <= 0) {
          return { hours: 0, minutes: 0, seconds: 0, percentage: 0, isEnding: false }
        }

        // Assuming a typical contest is 3 hours
        const totalDuration = 3 * 60 * 60 // 3 hours in seconds
        const percentage = Math.min(100, Math.max(0, (totalSeconds / totalDuration) * 100))
        const isEnding = percentage < 10 // Less than 10% time remaining

        return {
          hours: Math.floor(totalSeconds / 3600),
          minutes: Math.floor((totalSeconds % 3600) / 60),
          seconds: totalSeconds % 60,
          percentage,
          isEnding,
        }
      } catch (error) {
        console.error("Error calculating time left:", error)
        return { hours: 0, minutes: 0, seconds: 0, percentage: 0, isEnding: false }
      }
    }

    setTimeLeft(calculateTimeLeft())

    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft()
      setTimeLeft(newTimeLeft)

      if (newTimeLeft.hours === 0 && newTimeLeft.minutes === 0 && newTimeLeft.seconds === 0) {
        clearInterval(timer)
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [endTime])

  const timerVariants = {
    pulse: {
      scale: timeLeft.isEnding ? [1, 1.03, 1] : [1, 1.01, 1],
      transition: {
        duration: timeLeft.isEnding ? 1 : 2,
        repeat: Number.POSITIVE_INFINITY,
        repeatType: "reverse" as const,
      },
    },
  }

  const getTimerColor = () => {
    if (timeLeft.percentage > 50) return "text-green-500 dark:text-green-400"
    if (timeLeft.percentage > 20) return "text-amber-500 dark:text-amber-400"
    return "text-red-500 dark:text-red-400"
  }

  const getProgressColor = () => {
    if (timeLeft.percentage > 50) return "bg-green-500 dark:bg-green-400"
    if (timeLeft.percentage > 20) return "bg-amber-500 dark:bg-amber-400"
    return "bg-red-500 dark:bg-red-400"
  }

  return (
    <motion.div variants={timerVariants} animate="pulse" className="w-full">
      <Card
        className={`border-2 ${timeLeft.isEnding ? "border-red-500/30 dark:border-red-400/30" : "border-primary/20"}`}
      >
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="text-lg font-medium flex items-center gap-2">
                Contest Ending In
                {timeLeft.isEnding && <AlertCircle className="h-4 w-4 text-red-500 dark:text-red-400" />}
              </h3>
              <p className="text-muted-foreground text-sm">
                {timeLeft.isEnding ? "Hurry up! Time is running out!" : "Stay focused and solve problems!"}
              </p>
            </div>

            <div className={`text-3xl font-bold font-mono ${getTimerColor()}`}>
              {String(timeLeft.hours).padStart(2, "0")}:{String(timeLeft.minutes).padStart(2, "0")}:
              {String(timeLeft.seconds).padStart(2, "0")}
            </div>
          </div>

          <div className="mt-4 w-full bg-secondary h-2 rounded-full overflow-hidden">
            <motion.div
              className={`h-full ${getProgressColor()}`}
              initial={{ width: `${timeLeft.percentage}%` }}
              animate={{ width: `${timeLeft.percentage}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

