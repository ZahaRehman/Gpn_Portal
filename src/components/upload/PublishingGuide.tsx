import React from "react";
import { PlusCircle, Pencil, Trash2, ArrowRight, CheckCircle2 } from "lucide-react";

interface PublishingGuideProps {
  isCompact?: boolean;
}

const PublishingGuide = ({ isCompact = false }: PublishingGuideProps) => {
  return (
    <div className="space-y-4">
      {/* Add Listings */}
      <div className="group relative overflow-hidden rounded-lg border border-green-200 bg-green-50/50 p-4 transition-all hover:shadow-md hover:border-green-300">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 p-2 rounded-full bg-green-100 text-green-600 group-hover:scale-110 transition-transform">
            <PlusCircle className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-green-800 mb-1">Add New Listings</h4>
            <p className="text-sm text-green-700 mb-2">
              Include new properties in your XML file. They'll be published to REA automatically.
            </p>
            <div className="flex items-center gap-2 text-xs text-green-600 bg-green-100/60 rounded-md px-3 py-2">
              <span className="font-medium">Example:</span>
              <span>Upload XML with 50 listings</span>
              <ArrowRight className="h-3 w-3" />
              <span>All 50 go live on REA</span>
              <CheckCircle2 className="h-3 w-3 ml-1" />
            </div>
          </div>
        </div>
      </div>

      {/* Edit Listings */}
      <div className="group relative overflow-hidden rounded-lg border border-amber-200 bg-amber-50/50 p-4 transition-all hover:shadow-md hover:border-amber-300">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 p-2 rounded-full bg-amber-100 text-amber-600 group-hover:scale-110 transition-transform">
            <Pencil className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-amber-800 mb-1">Edit Existing Listings</h4>
            <p className="text-sm text-amber-700 mb-2">
              Update property details (price, description, photos, etc.) in your XML file. Our system will detect the changes and update them on REA accordingly.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-100/60 rounded-md px-3 py-2">
              <span className="font-medium">Example:</span>
              <span>Change price in any property</span>
              <ArrowRight className="h-3 w-3" />
              <span>REA detects & updates</span>
              <CheckCircle2 className="h-3 w-3 ml-1" />
            </div>
          </div>
        </div>
      </div>

      {/* Remove Listings */}
      <div className="group relative overflow-hidden rounded-lg border border-red-200 bg-red-50/50 p-4 transition-all hover:shadow-md hover:border-red-300">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 p-2 rounded-full bg-red-100 text-red-600 group-hover:scale-110 transition-transform">
            <Trash2 className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-red-800 mb-1">Remove Listings</h4>
            <p className="text-sm text-red-700 mb-2">
              Simply exclude properties from your next XML upload. They'll be removed from REA.
            </p>
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-100/60 rounded-md px-3 py-2">
              <span className="font-medium">Example:</span>
              <span>Upload XML without property #123</span>
              <ArrowRight className="h-3 w-3" />
              <span>#123 removed from REA</span>
              <CheckCircle2 className="h-3 w-3 ml-1" />
            </div>
          </div>
        </div>
      </div>

      {/* Key Reminder */}
      <div className="p-3 rounded-lg bg-blue-100/50 border border-blue-200">
        <p className="text-sm text-blue-800 font-medium text-center">
          💡 Always upload your <span className="underline decoration-blue-400">complete list of active properties</span> — 
          that's all you need to keep REA in sync.
        </p>
      </div>
    </div>
  );
};

export default PublishingGuide;
