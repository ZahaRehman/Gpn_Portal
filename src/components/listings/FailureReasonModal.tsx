import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, ChevronDown, ChevronUp, Info } from "lucide-react";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface FailureReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  listingId?: string;
  listingTitle: string;
  feedbackMessage?: string;
  sanityPriceValidation?: string;
}

export const FailureReasonModal = ({
  isOpen,
  onClose,
  listingId,
  listingTitle,
  feedbackMessage,
  sanityPriceValidation,
}: FailureReasonModalProps) => {
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);

  const hasContent = feedbackMessage || sanityPriceValidation;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Failure Reason
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <div className="mb-4">
            <p className="text-sm text-muted-foreground">Property</p>
            <p className="font-medium text-foreground line-clamp-2">{listingTitle}</p>
          </div>

          {hasContent ? (
            <ScrollArea className="max-h-[50vh] pr-4">
              {feedbackMessage && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-muted-foreground mb-2">Reason</p>
                  <div className="p-3 bg-muted rounded-md border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{feedbackMessage}</p>
                  </div>
                </div>
              )}

              {sanityPriceValidation && (
                <Collapsible open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-between text-muted-foreground hover:text-foreground mb-2"
                    >
                      <span className="text-sm font-medium">Detailed Analysis</span>
                      {isDetailsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="p-3 bg-muted rounded-md border">
                      <p className="text-sm text-foreground whitespace-pre-wrap">{sanityPriceValidation}</p>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )}
            </ScrollArea>
          ) : (
            <div className="p-4 bg-muted rounded-md border text-center">
              <p className="text-sm text-muted-foreground">No failure details available for this listing.</p>
            </div>
          )}

          <Alert className="mt-4 border-primary/20 bg-primary/5">
            <Info className="h-4 w-4 text-primary" />
            <AlertDescription className="text-sm text-muted-foreground">
              If all the data looks correct to you, click <span className="font-semibold text-foreground">Edit</span> from the Actions menu to review and resubmit. You can make changes to the listing data and then click the <span className="font-semibold text-foreground">Save & Submit</span> button to try again.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FailureReasonModal;
