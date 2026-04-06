
import React from "react";
import { Button } from "@/components/ui/button";
import { Save, ExternalLink } from "lucide-react";

interface FormFooterProps {
  activeTab: string;
  previousTab?: string;
  nextTab?: string;
  onTabChange: (tab: string) => void;
  onSaveAsDraft: () => void;
  onPreview?: () => void;
  onSubmit?: () => void;
  showSubmitButton?: boolean;
}

const FormFooter = ({
  activeTab,
  previousTab,
  nextTab,
  onTabChange,
  onSaveAsDraft,
  onPreview,
  onSubmit,
  showSubmitButton = false,
}: FormFooterProps) => {
  return (
    <div className="flex justify-between pt-4 px-6 pb-6 border-t border-gray-200">
      <div className="flex gap-2">
        {previousTab && (
          <Button
            variant="outline"
            onClick={() => onTabChange(previousTab)}
            className="border-gray-200"
          >
            Back to {previousTab.charAt(0).toUpperCase() + previousTab.slice(1)}
          </Button>
        )}

        {onPreview && (
          <Button
            variant="outline"
            onClick={onPreview}
            className="border-gray-200 gap-2"
          >
            <ExternalLink className="h-4 w-4" />
            Preview
          </Button>
        )}

        <Button
          variant="outline"
          onClick={onSaveAsDraft}
          className="border-gray-200 gap-2"
        >
          <Save className="h-4 w-4" />
          Save Draft
        </Button>
      </div>

      {nextTab ? (
        <Button
          onClick={() => onTabChange(nextTab)}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Continue to {nextTab.charAt(0).toUpperCase() + nextTab.slice(1)}
        </Button>
      ) : showSubmitButton && onSubmit ? (
        <Button
          onClick={onSubmit}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Publish Property
        </Button>
      ) : null}
    </div>
  );
};

export default FormFooter;
