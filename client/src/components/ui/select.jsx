"use client"

import React, { createContext, useContext, useEffect, useRef, useState } from "react"
import { cn } from "../../lib/utils"
import { Check, ChevronDown } from "lucide-react"

const SelectContext = createContext({})

const Select = ({ children, value, onValueChange, ...props }) => {
  return (
    <SelectContext.Provider value={{ value, onValueChange }}>
      <div {...props}>{children}</div>
    </SelectContext.Provider>
  )
}

const SelectTrigger = React.forwardRef(({ className, children, ...props }, ref) => {
  const { value, onValueChange } = useContext(SelectContext)
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)
  const contentRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        open &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target) &&
        contentRef.current &&
        !contentRef.current.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [open])

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDown className="h-4 w-4 opacity-50" />
      </button>
      {open && (
        <div
          ref={contentRef}
          className="absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-80 mt-1 w-full"
        >
          <div className="p-1">
            {React.Children.map(
              React.Children.toArray(
                React.Children.map(React.Children.toArray(children), (child) => {
                  if (child.type === SelectContent) {
                    return child.props.children
                  }
                  return null
                }),
              ).flat(),
              (child) => {
                if (child.type === SelectItem) {
                  return React.cloneElement(child, {
                    onSelect: (selectedValue) => {
                      onValueChange(selectedValue)
                      setOpen(false)
                    },
                    isSelected: child.props.value === value,
                  })
                }
                return child
              },
            )}
          </div>
        </div>
      )}
    </div>
  )
})
SelectTrigger.displayName = "SelectTrigger"

const SelectContent = ({ children }) => {
  return <>{children}</>
}

const SelectItem = React.forwardRef(({ className, children, value, onSelect, isSelected, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-accent hover:text-accent-foreground",
        className,
      )}
      onClick={() => onSelect && onSelect(value)}
      {...props}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        {isSelected && <Check className="h-4 w-4" />}
      </span>
      <span className="truncate">{children}</span>
    </div>
  )
})
SelectItem.displayName = "SelectItem"

const SelectValue = ({ placeholder, children }) => {
  const { value } = useContext(SelectContext)

  return <span>{value ? children : placeholder}</span>
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue }

