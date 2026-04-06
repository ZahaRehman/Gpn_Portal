import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAgencyStatus } from "@/hooks/useAgencyStatus";

interface AddAgentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAgentAdded: () => void;
  editingAgent?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    type?: string;
    agency_id: string;
  } | null;
}

interface FormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
}

export const AddAgentDialog = ({ open, onOpenChange, onAgentAdded, editingAgent }: AddAgentDialogProps) => {
  const [formData, setFormData] = useState<FormData>({
    first_name: "",
    last_name: "",
    email: "",
    phone: ""
  });

  // Update form data when editing agent changes
  useEffect(() => {
    console.log('AddAgentDialog editingAgent changed:', editingAgent);
    if (editingAgent) {
      setFormData({
        first_name: editingAgent.first_name,
        last_name: editingAgent.last_name,
        email: editingAgent.email,
        phone: editingAgent.phone
      });
    } else {
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        phone: ""
      });
    }
  }, [editingAgent]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { data: agencyData } = useAgencyStatus();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agencyData?.id) {
      toast({
        title: "Error",
        description: "Agency information not found",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      if (editingAgent) {
        // Update existing agent
        const { error } = await supabase
          .from('agents')
          .update({
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            phone: formData.phone
          })
          .eq('id', editingAgent.id);

        if (error) throw error;
      } else {
        // Create new agent
        const { error } = await supabase
          .from('agents')
          .insert({
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            phone: formData.phone,
            agency_id: agencyData.id,
            type: 'DEFAULT'
          });

        if (error) throw error;
      }

      onAgentAdded();
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        phone: ""
      });
    } catch (error) {
      console.error('Error adding agent:', error);
      toast({
        title: "Error",
        description: "Failed to add agent",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    if (field === 'phone') {
      // Format phone number: remove all non-digits except +
      let cleaned = value.replace(/[^\d+]/g, '');
      if (!cleaned.startsWith('+') && cleaned.length > 0) {
        cleaned = '+' + cleaned;
      }
      setFormData(prev => ({ ...prev, [field]: cleaned }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{editingAgent ? 'Edit Default Agent' : 'Add Default Agent'}</DialogTitle>
          <DialogDescription>
            {editingAgent 
              ? 'Update the default agent information.'
              : 'Add a default agent that will be used for your property listings when no specific agent contact is available.'
            }
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={(e) => handleChange('first_name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => handleChange('last_name', e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  placeholder="+1234567890"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Include country code (e.g., +1234567890)
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading 
                ? (editingAgent ? "Updating..." : "Adding...") 
                : (editingAgent ? "Update Agent" : "Add Agent")
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};