import { useState, useEffect } from "react";
import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface HelpSection {
  title: string;
  content: string;
  icon?: React.ReactNode;
}

interface PageHelpButtonProps {
  pageTitle: string;
  pageDescription: string;
  sections?: HelpSection[];
  children?: React.ReactNode;
  className?: string;
  pulseOnMount?: boolean;
}

export const PageHelpButton = ({
  pageTitle,
  pageDescription,
  sections,
  children,
  className,
  pulseOnMount = false,
}: PageHelpButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPulsing, setIsPulsing] = useState(pulseOnMount);

  useEffect(() => {
    if (pulseOnMount) {
      const timer = setTimeout(() => {
        setIsPulsing(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [pulseOnMount]);

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        onClick={() => {
          setIsOpen(true);
          setIsPulsing(false);
        }}
        className={cn(
          "h-8 w-8 rounded-full border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 shadow-sm transition-all duration-200",
          isPulsing && "animate-pulse ring-2 ring-primary/40 ring-offset-2 ring-offset-background",
          className
        )}
        aria-label="Help"
      >
        <HelpCircle className={cn("h-4 w-4 text-primary", isPulsing && "animate-bounce")} />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className={cn(
          "overflow-hidden p-0",
          children ? "sm:max-w-2xl" : "sm:max-w-md"
        )}>
          {/* Header with gradient accent */}
          <div className="bg-gradient-to-r from-muted/80 to-muted/40 px-6 pt-6 pb-4 border-b border-border/50">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">{pageTitle}</DialogTitle>
              <DialogDescription className="mt-1">{pageDescription}</DialogDescription>
            </DialogHeader>
          </div>

          {/* Content */}
          <div className="px-6 py-5 max-h-[70vh] overflow-y-auto">
            {children ? (
              children
            ) : sections ? (
              <div className="space-y-3">
                {sections.map((section, index) => (
                  <div 
                    key={index} 
                    className="group bg-muted/30 hover:bg-muted/50 border border-border/50 hover:border-border rounded-xl p-4 transition-all duration-200"
                    style={{ 
                      animationDelay: `${index * 50}ms`,
                      animation: 'fade-in 0.3s ease-out forwards'
                    }}
                  >
                    <h4 className="font-medium text-sm text-foreground mb-1.5 group-hover:text-primary transition-colors">
                      {section.title}
                    </h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {section.content}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PageHelpButton;
