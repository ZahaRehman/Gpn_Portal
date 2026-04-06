import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Info } from "lucide-react";
import { AddAgentDialog } from "./AddAgentDialog";
import { AgentsList } from "./AgentsList";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Agent {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  type?: string;
  agency_id: string;
}

export const AgentsConfigurationTab = () => {
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [contactPreference, setContactPreference] = useState<'override' | 'append'>('append');
  const [agents, setAgents] = useState<Agent[]>([]);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchAgents();
    fetchContactPreference();
  }, []);

  const fetchAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('agents')
        .select('*')
        .eq('type', 'DEFAULT')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAgents((data as any) || []);
    } catch (error) {
      console.error('Error fetching agents:', error);
      toast({
        title: "Error",
        description: "Failed to load agents",
        variant: "destructive",
      });
    }
  };

  const fetchContactPreference = async () => {
    try {
      const { data, error } = await supabase
        .from('agency_users')
        .select('contact_preference')
        .eq('email', (await supabase.auth.getUser()).data.user?.email)
        .single();

      if (error) throw error;
      if (data?.contact_preference) {
        setContactPreference(data.contact_preference as 'override' | 'append');
      }
    } catch (error) {
      console.error('Error fetching contact preference:', error);
    }
  };

  const updateContactPreference = async (preference: 'override' | 'append') => {
    try {
      const { error } = await supabase
        .from('agency_users')
        .update({ contact_preference: preference })
        .eq('email', (await supabase.auth.getUser()).data.user?.email);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Contact preference updated",
      });
    } catch (error) {
      console.error('Error updating contact preference:', error);
      toast({
        title: "Error",
        description: "Failed to update contact preference",
        variant: "destructive",
      });
    }
  };

  const handleAgentAdded = () => {
    fetchAgents();
    setShowAddAgent(false);
    setEditingAgent(null);
    toast({
      title: "Success",
      description: editingAgent ? "Agent updated successfully" : "Agent added successfully",
    });
  };

  const handleEditAgent = (agent: Agent) => {
    console.log('Edit agent clicked:', agent);
    setEditingAgent(agent);
    setShowAddAgent(true);
  };

  const handleAddNewAgent = () => {
    setEditingAgent(null);
    setShowAddAgent(true);
  };

  const canAddAgent = agents.length < 2;

  const handleContactPreferenceChange = (type: 'override' | 'append') => {
    setContactPreference(type);
    updateContactPreference(type);
  };

  return (
    <div className="space-y-6">
      {/* Default Agent Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            Default Agent Configuration
          </CardTitle>
          <CardDescription>
            Configure default agents that will be used when no specific agent contact information is found in your listings.
            This ensures all your properties have proper contact details for potential buyers.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-medium">Default Agents</h3>
              <p className="text-sm text-muted-foreground">
                {agents.length === 0 
                  ? "No default agents configured yet"
                  : `${agents.length} agent${agents.length > 1 ? 's' : ''} configured (Maximum: 2)`
                }
                {!canAddAgent && (
                  <span className="text-destructive block mt-1">
                    Maximum of 2 default agents reached
                  </span>
                )}
              </p>
            </div>
            <Button 
              onClick={handleAddNewAgent}
              disabled={!canAddAgent}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Default Agent
            </Button>
          </div>

          {agents.length > 0 && (
            <AgentsList 
              agents={agents} 
              onAgentsChange={fetchAgents} 
              onEditAgent={handleEditAgent}
            />
          )}
        </CardContent>
      </Card>

      {/* Contact Preference Section */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information Handling</CardTitle>
          <CardDescription>
            Choose how you want to handle agent contact information in your listings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <Checkbox
                id="override"
                checked={contactPreference === 'override'}
                onCheckedChange={() => handleContactPreferenceChange('override')}
              />
              <div className="space-y-1">
                <label htmlFor="override" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Override all contact information
                </label>
                <p className="text-xs text-muted-foreground">
                  Replace any existing agent contact information in listings with your default agents only
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="append"
                checked={contactPreference === 'append'}
                onCheckedChange={() => handleContactPreferenceChange('append')}
              />
              <div className="space-y-1">
                <label htmlFor="append" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Add to existing contact information
                </label>
                <p className="text-xs text-muted-foreground">
                  Keep existing agent contacts and add your default agents as additional contacts
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <AddAgentDialog
        open={showAddAgent}
        onOpenChange={(open) => {
          setShowAddAgent(open);
          if (!open) setEditingAgent(null);
        }}
        onAgentAdded={handleAgentAdded}
        editingAgent={editingAgent}
      />
    </div>
  );
};