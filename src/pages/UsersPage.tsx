
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  Search, 
  Plus, 
  UserPlus,
  Mail,
  Shield,
  MoreHorizontal,
  UserCheck,
  UserX,
  Settings
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const UsersPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  // Sample team members data
  const teamMembers = [
    {
      id: 1,
      name: "Sarah Johnson",
      email: "sarah.j@realestate.com.au",
      role: "Admin",
      status: "Active",
      avatar: "https://randomuser.me/api/portraits/women/32.jpg",
      lastActive: "Just now"
    },
    {
      id: 2,
      name: "David Chen",
      email: "david.c@realestate.com.au",
      role: "Agent",
      status: "Active",
      avatar: "https://randomuser.me/api/portraits/men/8.jpg",
      lastActive: "Today, 10:25 AM"
    },
    {
      id: 3,
      name: "Emma Williams",
      email: "emma.w@realestate.com.au",
      role: "Editor",
      status: "Active",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      lastActive: "Yesterday"
    },
    {
      id: 4,
      name: "Michael Davis",
      email: "michael.d@realestate.com.au",
      role: "Agent",
      status: "Inactive",
      avatar: "https://randomuser.me/api/portraits/men/36.jpg",
      lastActive: "2 days ago"
    },
    {
      id: 5,
      name: "Jessica Roberts",
      email: "jessica.r@realestate.com.au",
      role: "Viewer",
      status: "Pending",
      avatar: "https://randomuser.me/api/portraits/women/17.jpg",
      lastActive: "Never"
    }
  ];
  
  return (
    <div className="min-h-screen bg-gray-50">
      <Header toggleSidebar={toggleSidebar} isLoggedIn={true} />
      <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />
      <MainContent sidebarOpen={sidebarOpen}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-medium text-gray-900">Users & Permissions</h1>
            <p className="text-gray-600 mt-2">
              Manage team members and their access controls
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Search users..." 
                className="pl-10 w-full md:w-[250px] border-gray-300"
              />
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
              <UserPlus className="h-4 w-4" />
              Invite User
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <h3 className="text-2xl font-semibold text-gray-900">12</h3>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <UserCheck className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Users</p>
                <h3 className="text-2xl font-semibold text-gray-900">10</h3>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Shield className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending Invites</p>
                <h3 className="text-2xl font-semibold text-gray-900">2</h3>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle>Team Members</CardTitle>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-sm border-gray-200 gap-1"
                  onClick={() => window.location.href = "#roles"}
                >
                  <Shield className="h-3.5 w-3.5" />
                  Manage Roles
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="relative overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-800">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3">User</th>
                    <th scope="col" className="px-6 py-3">Role</th>
                    <th scope="col" className="px-6 py-3">Status</th>
                    <th scope="col" className="px-6 py-3">Last Active</th>
                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teamMembers.map((member) => (
                    <tr key={member.id} className="border-b border-gray-200">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={member.avatar} 
                            alt={`${member.name} avatar`}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div>
                            <div className="font-medium text-gray-900">{member.name}</div>
                            <div className="text-gray-500 flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {member.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          member.role === 'Admin' ? 'bg-blue-100 text-blue-800' :
                          member.role === 'Agent' ? 'bg-green-100 text-green-800' :
                          member.role === 'Editor' ? 'bg-purple-100 text-purple-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {member.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          member.status === 'Active' ? 'bg-green-100 text-green-800' :
                          member.status === 'Inactive' ? 'bg-gray-100 text-gray-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {member.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {member.lastActive}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Settings className="mr-2 h-4 w-4" /> View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Shield className="mr-2 h-4 w-4" /> Edit Permissions
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Mail className="mr-2 h-4 w-4" /> Send Message
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {member.status === 'Active' ? (
                              <DropdownMenuItem className="text-yellow-600">
                                <UserX className="mr-2 h-4 w-4" /> Deactivate User
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem className="text-green-600">
                                <UserCheck className="mr-2 h-4 w-4" /> Activate User
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="flex items-center justify-between mt-4 text-sm">
              <div className="text-gray-500">Showing 5 of 12 users</div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8 border-gray-200">
                  Previous
                </Button>
                <Button variant="outline" size="sm" className="h-8 border-gray-200">
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div id="roles" className="mt-8">
          <h2 className="text-xl font-medium text-gray-900 mb-4">User Roles & Permissions</h2>
          
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-6">
              <div className="space-y-4">
                {[
                  {
                    role: "Admin",
                    description: "Full access to all settings and features",
                    permissions: ["Manage users", "Create/edit properties", "Access billing", "Manage subscription", "Delete listings", "View all stats"]
                  },
                  {
                    role: "Agent",
                    description: "Can create and manage property listings",
                    permissions: ["Create/edit own properties", "Upload media", "View assigned leads", "View own stats", "Contact customers"]
                  },
                  {
                    role: "Editor",
                    description: "Can edit content but cannot create new listings",
                    permissions: ["Edit existing properties", "Upload media", "View stats", "Cannot delete listings", "Cannot access billing"]
                  },
                  {
                    role: "Viewer",
                    description: "Read-only access to the platform",
                    permissions: ["View properties", "View stats", "Cannot edit", "Cannot delete", "Cannot access billing"]
                  }
                ].map((role, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900">{role.role}</h3>
                        <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                      </div>
                      <Button variant="outline" size="sm" className="text-blue-600 border-blue-200">
                        Edit Role
                      </Button>
                    </div>
                    
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Permissions:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {role.permissions.map((permission, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                            <span className="text-sm text-gray-600">{permission}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Custom Role
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainContent>
    </div>
  );
};

export default UsersPage;
