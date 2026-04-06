
import { useState } from 'react';
import { useSftpCredentials } from '@/hooks/useSftpCredentials';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Copy, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export function SftpCredentials() {
  const { data: credentials, isLoading } = useSftpCredentials();
  const [showPassword, setShowPassword] = useState(false);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success(`${label} copied to clipboard`);
    });
  };

  if (isLoading) {
    return <div className="text-center py-4">Loading credentials...</div>;
  }

  if (!credentials) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
        <h3 className="text-lg font-medium mb-2">SFTP Credentials Not Set Up</h3>
        <p className="text-gray-600 mb-4">
          You don't have SFTP credentials configured yet. Please contact support to set up your SFTP access.
        </p>
        <Button
          className="bg-rea-red hover:bg-rea-red/90 text-white"
          onClick={() => toast.info("Support has been notified of your request")}>
          Request SFTP Credentials
        </Button>
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-6">
      <h3 className="text-lg font-medium mb-6">Your SFTP Credentials</h3>
      
      <div className="grid grid-cols-1 gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <Label htmlFor="sftp-host" className="mb-2 block">Host</Label>
            <div className="relative">
              <Input 
                id="sftp-host" 
                value={credentials.host || 'Loading...'} 
                readOnly 
                className="pr-10"
              />
              <Button 
                type="button" 
                variant="ghost" 
                size="icon" 
                className="absolute right-0 top-0 h-full"
                onClick={() => copyToClipboard(credentials.host || '', 'Host')}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="sftp-username" className="mb-2 block">Username</Label>
            <div className="relative">
              <Input 
                id="sftp-username" 
                value={credentials.name} 
                readOnly 
                className="pr-10"
              />
              <Button 
                type="button" 
                variant="ghost" 
                size="icon" 
                className="absolute right-0 top-0 h-full"
                onClick={() => copyToClipboard(credentials.name, 'Username')}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="sftp-password" className="mb-2 block">Password</Label>
            <div className="relative">
              <Input 
                id="sftp-password" 
                type={showPassword ? "text" : "password"} 
                value={credentials.password} 
                readOnly 
                className="pr-10"
              />
              <Button 
                type="button" 
                variant="ghost" 
                size="icon" 
                className="absolute right-0 top-0 h-full"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <Label htmlFor="sftp-port" className="mb-2 block">Port</Label>
            <Input 
              id="sftp-port" 
              value={credentials.port || '22'} 
              readOnly
            />
          </div>
        </div>
      </div>
    </div>
  );
}
