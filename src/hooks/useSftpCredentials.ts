
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SftpCredentials {
  name: string;
  password: string;
  host?: string;
  port?: string;
}

export const useSftpCredentials = () => {
  return useQuery({
    queryKey: ['sftpCredentials'],
    queryFn: async (): Promise<SftpCredentials | null> => {
      try {
        // Get current authenticated user
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          console.log('No authenticated user found');
          return null;
        }

        // Get user data
        const { data: userdata, error: usererror } = await supabase
          .from('agency_users')
          .select('*')
          .eq('email', user.email)
          .maybeSingle();

        if (usererror) {
          console.error('Error fetching user data:', usererror);
          return null;
        }

        if (!userdata) {
          console.log('No user data found');
          return null;
        }

        // Get SFTP credentials
        const { data, error } = await supabase
          .from('sftp_users')
          .select('name, password')
          .eq('agency_id', userdata.id)
          .maybeSingle();

        console.log('SFTP credentials response:', data, error);

        if (error) {
          console.error('Error fetching SFTP credentials:', error);
          return null;
        }

        if (!data) {
          return null;
        }

        // Get SFTP host from edge function
        let host = 'sftp.realestate.com'; // fallback
        try {
          const { data: hostData, error: hostError } = await supabase.functions.invoke('get-sftp-host');
          if (hostError) {
            console.error('Error fetching SFTP host:', hostError);
          } else if (hostData?.host) {
            host = hostData.host;
          }
        } catch (hostError) {
          console.error('Error calling get-sftp-host function:', hostError);
        }

        // Return credentials with host from secrets
        return {
          name: data.name,
          password: data.password,
          host: host,
          port: '22'
        };
      } catch (error) {
        console.error('Error in SFTP credentials query:', error);
        return null;
      }
    }
  });
};
