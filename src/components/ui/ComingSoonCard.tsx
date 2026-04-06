import { cn } from "@/lib/utils";
import { Clock, Sparkles, LucideIcon } from "lucide-react";

interface ComingSoonCardProps {
  title?: string;
  description?: string;
  badge?: string;
  icon?: LucideIcon;
  className?: string;
}

export const ComingSoonCard = ({
  title = "Coming Soon",
  description = "This feature is currently under development.",
  badge = "In Development",
  icon: Icon = Clock,
  className,
}: ComingSoonCardProps) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 text-center w-full",
        className
      )}
    >
      <div className="bg-card border border-border rounded-2xl p-12 shadow-md w-full animate-fade-in relative overflow-hidden">
        {/* Subtle decorative background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-muted/30 pointer-events-none" />
        
        <div className="relative z-10">
          {/* Icon container with accent styling */}
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Icon className="w-7 h-7 text-primary" />
          </div>
          
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 bg-muted/80 border border-border rounded-full px-3 py-1 mb-4">
            <Sparkles className="w-3 h-3 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">{badge}</span>
          </div>
          
          <h2 className="text-2xl font-semibold text-foreground mb-3">{title}</h2>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-md mx-auto">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonCard;
