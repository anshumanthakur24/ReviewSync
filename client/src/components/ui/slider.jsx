"use client"

import React, { useState } from "react"
import { cn } from "../../lib/utils"

const Slider = React.forwardRef(
  ({ className, min = 0, max = 100, step = 1, defaultValue, value, onValueChange, ...props }, ref) => {
    const [localValue, setLocalValue] = useState(defaultValue || [min, max])
    const currentValue = value || localValue

    const handleChange = (index, newValue) => {
      const clampedValue = Math.max(min, Math.min(max, newValue))
      const newValues = [...currentValue]
      newValues[index] = clampedValue

      // Ensure min value doesn't exceed max value and vice versa
      if (index === 0 && clampedValue > newValues[1]) {
        newValues[0] = newValues[1]
      } else if (index === 1 && clampedValue < newValues[0]) {
        newValues[1] = newValues[0]
      }

      if (onValueChange) {
        onValueChange(newValues)
      } else {
        setLocalValue(newValues)
      }
    }

    const getPercentage = (value) => {
      return ((value - min) / (max - min)) * 100
    }

    return (
      <div ref={ref} className={cn("relative flex w-full touch-none select-none items-center", className)} {...props}>
        <div className="relative w-full h-2 bg-secondary rounded-full">
          <div
            className="absolute h-full bg-primary rounded-full"
            style={{
              left: `${getPercentage(currentValue[0])}%`,
              right: `${100 - getPercentage(currentValue[1])}%`,
            }}
          />
          {currentValue.map((val, index) => (
            <div
              key={index}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 bg-primary rounded-full cursor-pointer"
              style={{ left: `${getPercentage(val)}%` }}
              onMouseDown={(e) => {
                e.preventDefault()

                const startX = e.clientX
                const startValue = val
                const sliderRect = e.currentTarget.parentElement.getBoundingClientRect()
                const sliderWidth = sliderRect.width

                const handleMouseMove = (moveEvent) => {
                  const deltaX = moveEvent.clientX - startX
                  const deltaValue = (deltaX / sliderWidth) * (max - min)
                  const newValue = startValue + deltaValue
                  handleChange(index, Math.round(newValue / step) * step)
                }

                const handleMouseUp = () => {
                  document.removeEventListener("mousemove", handleMouseMove)
                  document.removeEventListener("mouseup", handleMouseUp)
                }

                document.addEventListener("mousemove", handleMouseMove)
                document.addEventListener("mouseup", handleMouseUp)
              }}
            />
          ))}
        </div>
      </div>
    )
  },
)
Slider.displayName = "Slider"

export { Slider }

