"use client"

import { cn } from "@/utils/cn"
import * as React from "react"

// Context for the stepper
type StepperContextValue = {
  activeStep: number
  orientation: "horizontal" | "vertical"
}

const StepperContext = React.createContext<StepperContextValue | null>(null)

function useStepperContext() {
  const context = React.useContext(StepperContext)
  if (!context) {
    throw new Error("Stepper compound components must be used within a Stepper")
  }
  return context
}

// Stepper component
interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  activeStep: number
  orientation?: "horizontal" | "vertical"
  children: React.ReactNode
}

const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(
  ({ activeStep, orientation = "horizontal", className, children, ...props }, ref) => {
    const contextValue = React.useMemo(
      () => ({ activeStep, orientation }),
      [activeStep, orientation]
    )

    return (
      <StepperContext.Provider value={contextValue}>
        <div
          ref={ref}
          className={cn(
            "flex",
            orientation === "vertical" ? "flex-col" : "flex-row",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </StepperContext.Provider>
    )
  }
)
Stepper.displayName = "Stepper"

// Step component
interface StepProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const Step = React.forwardRef<HTMLDivElement, StepProps>(
  ({ className, children, ...props }, ref) => {
    const { orientation } = useStepperContext()

    return (
      <div
        ref={ref}
        className={cn(
          "flex relative",
          orientation === "vertical" ? "flex-col" : "flex-row items-center",
          "flex-1",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
Step.displayName = "Step"

// StepIndicator component
interface StepIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const StepIndicator = React.forwardRef<HTMLDivElement, StepIndicatorProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-muted bg-background z-10",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
StepIndicator.displayName = "StepIndicator"

// StepStatus component
interface StepStatusProps {
  complete: React.ReactNode
  incomplete: React.ReactNode
  active: React.ReactNode
}

const StepStatus = ({ complete, incomplete, active }: StepStatusProps) => {
  const { activeStep } = useStepperContext()
  const index = React.useContext(StepIndexContext)

  if (index < activeStep) {
    return <>{complete}</>
  }
  if (index === activeStep) {
    return <>{active || incomplete}</>
  }
  return <>{incomplete}</>
}
StepStatus.displayName = "StepStatus"

// StepSeparator component
interface StepSeparatorProps extends React.HTMLAttributes<HTMLDivElement> {}

const StepSeparator = React.forwardRef<HTMLDivElement, StepSeparatorProps>(
  ({ className, ...props }, ref) => {
    const { orientation, activeStep } = useStepperContext()
    const index = React.useContext(StepIndexContext)

    return (
      <div
        ref={ref}
        className={cn(
          orientation === "vertical" 
            ? "w-px h-full absolute left-5 top-10" 
            : "h-px w-full absolute top-5",
          index < activeStep ? "bg-primary" : "bg-muted",
          className
        )}
        {...props}
      />
    )
  }
)
StepSeparator.displayName = "StepSeparator"

// StepLabel component
interface StepLabelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const StepLabel = React.forwardRef<HTMLDivElement, StepLabelProps>(
  ({ className, children, ...props }, ref) => {
    const { orientation } = useStepperContext()

    return (
      <div
        ref={ref}
        className={cn(
          "ml-4",
          orientation === "vertical" ? "mt-2" : "",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
StepLabel.displayName = "StepLabel"

// StepTitle component
interface StepTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode
}

const StepTitle = React.forwardRef<HTMLHeadingElement, StepTitleProps>(
  ({ className, children, ...props }, ref) => {
    const { activeStep } = useStepperContext()
    const index = React.useContext(StepIndexContext)

    return (
      <h3
        ref={ref}
        className={cn(
          "text-sm font-medium leading-none",
          index === activeStep ? "text-foreground" : "text-muted-foreground",
          className
        )}
        {...props}
      >
        {children}
      </h3>
    )
  }
)
StepTitle.displayName = "StepTitle"

// StepDescription component
interface StepDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode
}

const StepDescription = React.forwardRef<HTMLParagraphElement, StepDescriptionProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <p
        ref={ref}
        className={cn("text-xs text-muted-foreground", className)}
        {...props}
      >
        {children}
      </p>
    )
  }
)
StepDescription.displayName = "StepDescription"

// Step index context
const StepIndexContext = React.createContext<number>(0)

// Wrap children with index context
const ChildrenWithIndexProvider = ({ children }: { children: React.ReactNode }) => {
  const validChildren = React.Children.toArray(children).filter(React.isValidElement);

  return (
    <>
      {validChildren.map((child, index) => (
        <StepIndexContext.Provider value={index} key={index}>
          {child}
        </StepIndexContext.Provider>
      ))}
    </>
  );
};


// Override the Stepper component to provide index context
const StepperWithIndexProvider = React.forwardRef<HTMLDivElement, StepperProps>(
  (props, ref) => {
    return (
      <Stepper {...props} ref={ref}>
        <ChildrenWithIndexProvider>{props.children}</ChildrenWithIndexProvider>
      </Stepper>
    )
  }
)
StepperWithIndexProvider.displayName = "Stepper"

// Export the components
export {
  StepperWithIndexProvider as Stepper,
  Step,
  StepIndicator,
  StepStatus,
  StepSeparator,
  StepLabel,
  StepTitle,
  StepDescription,
}
