import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Bot, CheckCircle, XCircle, AlertTriangle, FileText, MapPin, Hash, Home } from "lucide-react";

interface XmlUploadGuideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function XmlUploadGuideDialog({ open, onOpenChange }: XmlUploadGuideDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <FileText className="h-6 w-6 text-primary" />
            XML Upload – How it works
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Intro */}
          <p className="text-muted-foreground">
            You can upload any XML format from your CRM or listing system. Our AI-powered ingestion engine is designed to flexibly extract and standardise listing data, so you do not need to follow a strict schema or REA-specific XML format.
          </p>

          {/* AI Handles */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Bot className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-blue-800">What our AI handles for you</h3>
            </div>
            <ul className="space-y-2 text-blue-700">
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-600 flex-shrink-0" />
                Different XML structures and field naming
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-600 flex-shrink-0" />
                Nested or custom data formats
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-600 flex-shrink-0" />
                Varying attribute names (e.g. price, listingPrice, amount)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-600 flex-shrink-0" />
                Inconsistent ordering of fields
              </li>
            </ul>
            <p className="mt-3 text-sm text-blue-600 italic">
              👉 If your XML already works for another portal or CRM export, it will usually work here as well.
            </p>
          </div>

          {/* Required Rules */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <h3 className="font-semibold text-amber-800">Required rules (must follow)</h3>
            </div>
            <p className="text-amber-700 mb-4 text-sm">
              Each upload must meet all of the following requirements:
            </p>

            <div className="space-y-4">
              {/* Rule 1 */}
              <div className="bg-white/60 rounded-md p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-amber-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">1</span>
                  <h4 className="font-medium text-amber-800">Full active listings only</h4>
                </div>
                <p className="text-amber-700 text-sm ml-7">
                  Every XML file must contain your complete list of active listings.
                </p>
                <ul className="text-amber-700 text-sm ml-7 mt-2 space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Listings included → published or updated
                  </li>
                  <li className="flex items-center gap-2">
                    <XCircle className="h-3 w-3 text-red-600" />
                    Listings not included → automatically removed
                  </li>
                </ul>
              </div>

              {/* Rule 2 */}
              <div className="bg-white/60 rounded-md p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-amber-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">2</span>
                  <Hash className="h-4 w-4 text-amber-700" />
                  <h4 className="font-medium text-amber-800">Unique Listing ID (mandatory)</h4>
                </div>
                <p className="text-amber-700 text-sm ml-7">
                  Each listing must include a stable, unique identifier. This allows us to:
                </p>
                <ul className="text-amber-700 text-sm ml-7 mt-1 list-disc list-inside">
                  <li>Detect updates</li>
                  <li>Track changes</li>
                  <li>Prevent duplicates</li>
                </ul>
              </div>

              {/* Rule 3 */}
              <div className="bg-white/60 rounded-md p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-amber-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">3</span>
                  <MapPin className="h-4 w-4 text-amber-700" />
                  <h4 className="font-medium text-amber-800">Complete address (mandatory)</h4>
                </div>
                <p className="text-amber-700 text-sm ml-7">
                  Each listing must include: <strong>City</strong> and <strong>Country</strong>
                </p>
                <p className="text-red-600 text-sm ml-7 mt-2 font-medium">
                  If any single listing is missing a Listing ID or a complete address, 👉 the listing will be rejected.
                </p>
              </div>

              {/* Rule 4 */}
              <div className="bg-white/60 rounded-md p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-amber-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">4</span>
                  <Home className="h-4 w-4 text-amber-700" />
                  <h4 className="font-medium text-amber-800">Supported properties only</h4>
                </div>
                <p className="text-amber-700 text-sm ml-7">
                  Listings must comply with GPN publishing rules:
                </p>
                <ul className="text-amber-700 text-sm ml-7 mt-1 list-disc list-inside">
                  <li>Properties located in sanctioned or unsupported countries must not be included</li>
                  <li>Only properties for sale are supported (no rentals or leases)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
