import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GlobeIcon, Workflow, Globe, BellIcon, Lock, Settings, Languages, Upload, BellRing, Bell, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AgencyDetailsSettings } from "@/components/settings/AgencyDetailsSettings";
import { useRequireAuth } from "@/hooks/useRequireAuth";

const SettingsPage = () => {
  const { isLoading: isAuthLoading } = useRequireAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      <Header toggleSidebar={toggleSidebar} isLoggedIn={true} />
      <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />
      <MainContent sidebarOpen={sidebarOpen}>
        <div className="mb-6">
          <h1 className="text-3xl font-medium text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-2">
            Manage your account preferences and configuration
          </p>
        </div>
        
        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-2 md:grid-cols-4 gap-1">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="international">International</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>
          
          <TabsContent value="general" className="space-y-6">
            <AgencyDetailsSettings />
            
            <Card className="border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle>Branding</CardTitle>
                <CardDescription>Customize your branding elements</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <Label className="mb-2 block">Logo</Label>
                      <div className="flex items-center gap-4">
                        <div className="h-20 w-20 rounded-md bg-gray-100 flex items-center justify-center">
                          <img 
                            src="https://placekitten.com/200/200" 
                            alt="Agency logo" 
                            className="h-16 w-16 object-contain"
                          />
                        </div>
                        <div className="space-y-2">
                          <Button variant="outline" size="sm">Upload New Logo</Button>
                          <p className="text-xs text-gray-500">Recommended size: 200x200px</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="primaryColor">Primary Color</Label>
                      <div className="flex gap-2">
                        <div className="w-10 h-10 rounded-md border border-gray-200 bg-blue-600"></div>
                        <Input id="primaryColor" defaultValue="#2563EB" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="mb-2 block">Email Signature</Label>
                      <Textarea 
                        defaultValue="Coastal Properties International\n123 Ocean Drive, Miami Beach\nwww.coastalproperties.com\n+1 (305) 555-1234"
                        className="min-h-[120px] font-mono text-sm"
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label htmlFor="whiteLabel">White Label Mode</Label>
                        <p className="text-xs text-gray-500">Hide REA branding in client-facing emails</p>
                      </div>
                      <Switch id="whiteLabel" />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-gray-200 pt-6 flex justify-between">
                <Button variant="outline">Reset to Default</Button>
                <Button>Save Changes</Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="international" className="space-y-6">
            <Card className="border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle>International Settings</CardTitle>
                <CardDescription>Configure your international property preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label className="mb-2 block">Primary Markets</Label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {['Australia', 'UK', 'Singapore', 'UAE', 'Hong Kong', 'USA'].map((market) => (
                        <Badge key={market} className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                          {market} <span className="ml-1 cursor-pointer">×</span>
                        </Badge>
                      ))}
                    </div>
                    <Button variant="outline" size="sm">Add Market</Button>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    <Label htmlFor="defaultCurrency">Default Currency</Label>
                    <Select defaultValue="USD">
                      <SelectTrigger>
                        <SelectValue placeholder="Select a currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Currencies</SelectLabel>
                          <SelectItem value="USD">USD - US Dollar</SelectItem>
                          <SelectItem value="EUR">EUR - Euro</SelectItem>
                          <SelectItem value="GBP">GBP - British Pound</SelectItem>
                          <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
                          <SelectItem value="SGD">SGD - Singapore Dollar</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="defaultLanguage">Default Language</Label>
                    <Select defaultValue="en">
                      <SelectTrigger>
                        <SelectValue placeholder="Select a language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Languages</SelectLabel>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="fr">French</SelectItem>
                          <SelectItem value="es">Spanish</SelectItem>
                          <SelectItem value="zh">Chinese (Simplified)</SelectItem>
                          <SelectItem value="ar">Arabic</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="measurementSystem">Measurement System</Label>
                    <Select defaultValue="metric">
                      <SelectTrigger>
                        <SelectValue placeholder="Select a measurement system" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="metric">Metric (m², km)</SelectItem>
                          <SelectItem value="imperial">Imperial (sq ft, miles)</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="pt-2">
                    <h4 className="font-medium text-gray-900 mb-3">Portal Distribution</h4>
                    <div className="space-y-3">
                      {[
                        { name: "REA Australia", enabled: true },
                        { name: "Domain", enabled: true },
                        { name: "Rightmove (UK)", enabled: true },
                        { name: "Zoopla (UK)", enabled: false },
                        { name: "Property Finder (UAE)", enabled: true },
                        { name: "Juwai (China)", enabled: true }
                      ].map((portal) => (
                        <div key={portal.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4 text-gray-500" />
                            <span>{portal.name}</span>
                          </div>
                          <Switch checked={portal.enabled} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-gray-200 pt-6 flex justify-between">
                <Button variant="outline">Cancel</Button>
                <Button>Save Changes</Button>
              </CardFooter>
            </Card>
            
            <Card className="border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle>Translation Settings</CardTitle>
                <CardDescription>Configure automatic translation for property listings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="autoTranslate">Auto-translate Listings</Label>
                    <p className="text-xs text-gray-500">Automatically translate property descriptions to target markets</p>
                  </div>
                  <Switch id="autoTranslate" checked={true} />
                </div>
                
                <div className="space-y-2">
                  <Label className="mb-2 block">Translation Languages</Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {['Chinese', 'Arabic', 'French', 'German', 'Spanish'].map((lang) => (
                      <Badge key={lang} className="bg-gray-100 text-gray-800 hover:bg-gray-200">
                        {lang} <span className="ml-1 cursor-pointer">×</span>
                      </Badge>
                    ))}
                  </div>
                  <Button variant="outline" size="sm">Add Language</Button>
                </div>
                
                <div className="pt-2">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label htmlFor="humanReview">Human Review</Label>
                      <p className="text-xs text-gray-500">Have translations reviewed by a human before publishing</p>
                    </div>
                    <Switch id="humanReview" />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-gray-200 pt-6 flex justify-end">
                <Button>Save Changes</Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="notifications" className="space-y-6">
            <Card className="border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>Configure how and when you receive notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Email Notifications</h4>
                  
                  {[
                    { name: "New property inquiries", desc: "When a potential buyer inquires about a property" },
                    { name: "Listing status changes", desc: "When your listings are published, pending, or have errors" },
                    { name: "Billing and subscription", desc: "Invoices, payment confirmations, and subscription updates" },
                    { name: "Portal distribution", desc: "Updates on the status of your listings on partner portals" },
                    { name: "Error reports", desc: "Daily digest of listing errors that need attention" },
                  ].map((notification, i) => (
                    <div key={i} className="flex items-start justify-between py-2">
                      <div className="space-y-1">
                        <p className="font-medium text-gray-800">{notification.name}</p>
                        <p className="text-sm text-gray-600">{notification.desc}</p>
                      </div>
                      <Switch checked={i < 3} />
                    </div>
                  ))}
                  
                  <Separator className="my-4" />
                  
                  <h4 className="font-medium text-gray-900">In-App Notifications</h4>
                  
                  {[
                    { name: "Real-time alerts", desc: "Receive notifications in real-time within the platform" },
                    { name: "Daily digest", desc: "Receive a daily summary of all notifications" },
                    { name: "System updates", desc: "Platform updates, maintenance, and feature announcements" },
                  ].map((notification, i) => (
                    <div key={i} className="flex items-start justify-between py-2">
                      <div className="space-y-1">
                        <p className="font-medium text-gray-800">{notification.name}</p>
                        <p className="text-sm text-gray-600">{notification.desc}</p>
                      </div>
                      <Switch checked={i !== 1} />
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="border-t border-gray-200 pt-6 flex justify-between">
                <Button variant="outline">Turn Off All</Button>
                <Button>Save Preferences</Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="security" className="space-y-6">
            <Card className="border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Manage your account security preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Password Management</h4>
                  
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input id="currentPassword" type="password" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input id="newPassword" type="password" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input id="confirmPassword" type="password" />
                    </div>
                  </div>
                  
                  <Button className="mt-2">Update Password</Button>
                  
                  <Separator className="my-4" />
                  
                  <h4 className="font-medium text-gray-900">Two-Factor Authentication</h4>
                  
                  <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                    <div className="space-y-1">
                      <p className="font-medium text-gray-800">Two-Factor Authentication</p>
                      <p className="text-sm text-gray-600">Add an extra layer of security to your account</p>
                    </div>
                    <Button variant="outline">Enable 2FA</Button>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <h4 className="font-medium text-gray-900">API Access</h4>
                  
                  <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                    <div className="space-y-1">
                      <p className="font-medium text-gray-800">API Key</p>
                      <p className="text-sm text-gray-600">
                        For developers to access and integrate with our platform
                      </p>
                    </div>
                    <Button variant="outline">Generate API Key</Button>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <h4 className="font-medium text-gray-900">Session Management</h4>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="font-medium text-gray-800">Session Timeout</p>
                        <p className="text-sm text-gray-600">
                          Automatically log out after period of inactivity
                        </p>
                      </div>
                      <Select defaultValue="30">
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="15">15 minutes</SelectItem>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="60">1 hour</SelectItem>
                          <SelectItem value="120">2 hours</SelectItem>
                          <SelectItem value="240">4 hours</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                      <h5 className="font-medium text-gray-800">Active Sessions</h5>
                      
                      {[
                        {
                          device: "MacBook Pro",
                          location: "Miami, USA",
                          ip: "192.168.1.1",
                          lastActive: "Now (Current session)"
                        },
                        {
                          device: "iPhone 12",
                          location: "Miami, USA",
                          ip: "192.168.1.2",
                          lastActive: "2 hours ago"
                        }
                      ].map((session, i) => (
                        <div key={i} className="flex items-start justify-between py-2">
                          <div className="space-y-1">
                            <p className="font-medium text-gray-800">{session.device}</p>
                            <p className="text-sm text-gray-600">
                              {session.location} • {session.ip}
                            </p>
                            <p className="text-xs text-gray-500">{session.lastActive}</p>
                          </div>
                          {i !== 0 && (
                            <Button variant="ghost" size="sm" className="text-red-600">
                              Revoke
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-gray-200 pt-6 flex justify-end">
                <Button>Save Security Settings</Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </MainContent>
    </div>
  );
};

export default SettingsPage;
