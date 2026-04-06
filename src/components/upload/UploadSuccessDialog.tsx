import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Mail, FileCheck, Clock, History } from "lucide-react";

interface UploadSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UploadSuccessDialog({ open, onOpenChange }: UploadSuccessDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="text-center sm:text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <DialogTitle className="text-xl font-semibold text-foreground">
            Upload Successful
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Your XML file has been successfully uploaded and is now being processed.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">What happens next:</h4>
            
            <div className="space-y-4">
              {/* Within 24 hours */}
              <div className="flex gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                    <Mail className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Within 24 hours</p>
                  <p className="text-sm text-muted-foreground">
                    You will receive an email confirming that your file has been processed.
                  </p>
                </div>
              </div>

              {/* Within 72 hours */}
              <div className="flex gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100">
                    <FileCheck className="h-4 w-4 text-purple-600" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Within 72 hours</p>
                  <p className="text-sm text-muted-foreground mb-2">
                    You will receive a follow-up email with detailed results, including:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                      Listings that were successfully published
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                      Listings that require updates or corrections (if any)
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Processing note */}
          <div className="flex gap-3 rounded-lg bg-muted/50 p-3">
            <Clock className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              <span className="font-medium">Processing takes time</span> because all listings go through validation and transformation checks. No action is required from you during this period.
            </p>
          </div>

          {/* Upload history note */}
          <div className="flex gap-3 rounded-lg border border-border p-3">
            <History className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              You can track the status of your upload at any time in <span className="font-medium text-foreground">Upload History</span> below.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <Button onClick={() => onOpenChange(false)} className="px-8">
            Got it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
