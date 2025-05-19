import * as React from "react";
import { cn } from "@/lib/utils";

interface StepsProps {
  currentStep: number;
  children: React.ReactNode;
  className?: string;
}

interface StepProps {
  status: "incomplete" | "current" | "complete";
  children: React.ReactNode;
  className?: string;
}

export function Steps({ currentStep, children, className }: StepsProps) {
  const steps = React.Children.toArray(children);
  
  return (
    <div className={cn("flex items-center w-full", className)}>
      {steps.map((step, index) => {
        // Add connector lines between steps
        const hasConnector = index < steps.length - 1;
        
        return (
          <React.Fragment key={index}>
            {React.cloneElement(step as React.ReactElement<StepProps>, {
              status: 
                index === currentStep
                  ? "current"
                  : index < currentStep
                    ? "complete"
                    : "incomplete"
            })}
            
            {hasConnector && (
              <div className="flex-1 h-0.5 mx-2 bg-neutral-200">
                <div 
                  className="h-full bg-blue-500 transition-all" 
                  style={{ 
                    width: 
                      index < currentStep 
                        ? "100%" 
                        : index === currentStep 
                          ? "50%" 
                          : "0%"
                  }}
                ></div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export function Step({ status, children, className }: StepProps) {
  return (
    <div className={cn("flex items-center", className)}>
      <div 
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-full mr-2 transition-colors", 
          status === "complete" && "bg-blue-500 text-white",
          status === "current" && "bg-blue-500 text-white border-2 border-blue-200",
          status === "incomplete" && "bg-neutral-200 text-neutral-500"
        )}
      >
        {status === "complete" ? (
          <svg 
            className="w-4 h-4" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        ) : (
          <span className="text-xs font-bold">{Array.from(children as any)[0]}</span>
        )}
      </div>
      <span 
        className={cn(
          "text-sm font-medium transition-colors", 
          status === "complete" && "text-blue-500",
          status === "current" && "text-blue-700",
          status === "incomplete" && "text-neutral-500"
        )}
      >
        {status === "complete" ? 
          <span className="text-blue-500">{children}</span> :
          children
        }
      </span>
    </div>
  );
}