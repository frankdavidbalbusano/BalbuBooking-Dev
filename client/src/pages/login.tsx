import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { User, LogIn } from "lucide-react";

export default function Login() {
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login } = useAuth();

  // Get all users for demo selection
  const { data: users = [] } = useQuery({
    queryKey: ["/api/users"],
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("POST", "/api/auth/login", { userId });
      return response.json();
    },
    onSuccess: (data) => {
      // Generate a new session ID
      const sessionId = Math.random().toString(36).substring(2);
      localStorage.setItem('sessionId', sessionId);
      
      // Update auth state
      login(data.user);
      
      toast({
        title: "Logged in successfully",
        description: `Welcome back, ${data.user.nombre}!`,
      });
      
      // Clear cache and redirect to home
      queryClient.clear();
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleLogin = () => {
    if (!selectedUserId) {
      toast({
        title: "Please select a user",
        description: "Choose a demo user to login as",
        variant: "destructive",
      });
      return;
    }
    
    loginMutation.mutate(selectedUserId);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">Balbu Demo Login</CardTitle>
          <p className="text-gray-600">Select a demo user to continue</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Choose Demo User
            </label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a demo user" />
              </SelectTrigger>
              <SelectContent>
                {(users as any[]).map((user: any) => (
                  <SelectItem key={user.id} value={user.id}>
                    <div className="flex items-center gap-2">
                      <span>{user.nombre}</span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {user.rol}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Button 
            onClick={handleLogin} 
            disabled={!selectedUserId || loginMutation.isPending}
            className="w-full"
          >
            {loginMutation.isPending ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Logging in...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <LogIn className="w-4 h-4" />
                Login as Demo User
              </div>
            )}
          </Button>

          <div className="text-center text-sm text-gray-500 mt-4">
            <p>Demo users available:</p>
            <ul className="mt-2 space-y-1">
              <li>• Cliente: Can book appointments and follow barbers</li>
              <li>• Barbero: Independent barber with own business</li>
              <li>• Dueño: Business owner who can manage multiple locations</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}