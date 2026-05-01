import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth, setAuthToken } from "@/hooks/use-auth";
import { fetchApi } from "@/lib/api";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

export default function Login() {
  const [, setLocation] = useLocation();
  const { isLoggedIn } = useAuth();
  const [password, setPassword] = useState("");

  if (isLoggedIn) {
    setLocation("/dashboard");
    return null;
  }

  const loginMutation = useMutation({
    mutationFn: async (password: string) => {
      return fetchApi("/auth/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
    },
    onSuccess: (data) => {
      setAuthToken(data.token);
      toast.success("تم تسجيل الدخول بنجاح");
      setLocation("/dashboard");
    },
    onError: () => {
      toast.error("كلمة السر غير صحيحة");
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    loginMutation.mutate(password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md shadow-lg border-0">
        <CardHeader className="space-y-3 text-center pb-6">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-2">
            <Lock className="w-8 h-8" />
          </div>
          <CardTitle className="text-2xl font-bold">لوحة التحكم</CardTitle>
          <CardDescription>أدخل كلمة السر للمتابعة</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6 text-right" dir="rtl">
            <div className="space-y-2">
              <Label htmlFor="password">كلمة السر</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                dir="ltr"
                className="text-center"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-11 text-base bg-primary hover:bg-primary/90"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "تسجيل الدخول"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
