import { useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

const settingsSchema = z.object({
  phone_1: z.string().optional().nullable(),
  phone_2: z.string().optional().nullable(),
  facebook_url: z.string().optional().nullable(),
  instagram_url: z.string().optional().nullable(),
  maps_url: z.string().optional().nullable(),
  banner_text: z.string().optional().nullable(),
  banner_enabled: z.boolean().default(false),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function Settings() {
  const queryClient = useQueryClient();
  const initRef = useRef(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: () => fetchApi("/settings"),
  });

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      phone_1: "",
      phone_2: "",
      facebook_url: "",
      instagram_url: "",
      maps_url: "",
      banner_text: "",
      banner_enabled: false,
    },
  });

  useEffect(() => {
    if (settings && !initRef.current) {
      form.reset({
        phone_1: settings.phone_1 || "",
        phone_2: settings.phone_2 || "",
        facebook_url: settings.facebook_url || "",
        instagram_url: settings.instagram_url || "",
        maps_url: settings.maps_url || "",
        banner_text: settings.banner_text || "",
        banner_enabled: settings.banner_enabled || false,
      });
      initRef.current = true;
    }
  }, [settings, form]);

  const updateMutation = useMutation({
    mutationFn: (data: SettingsFormValues) => fetchApi("/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
    onSuccess: (data) => {
      queryClient.setQueryData(["settings"], data);
      toast.success("تم حفظ التغييرات بنجاح");
    },
    onError: (e: any) => toast.error(e.message || "حدث خطأ أثناء حفظ التغييرات"),
  });

  const onSubmit = (data: SettingsFormValues) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">إعدادات الموقع</h1>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>معلومات الاتصال</CardTitle>
              <CardDescription>أرقام الهواتف التي تظهر في الموقع</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone_1">رقم الهاتف الأساسي</Label>
                  <Input id="phone_1" dir="ltr" className="text-left" {...form.register("phone_1")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone_2">رقم الهاتف الثانوي (اختياري)</Label>
                  <Input id="phone_2" dir="ltr" className="text-left" {...form.register("phone_2")} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>روابط التواصل الاجتماعي</CardTitle>
              <CardDescription>الروابط الخاصة بصفحات المتجر</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="facebook_url">رابط فيسبوك</Label>
                <Input id="facebook_url" dir="ltr" className="text-left" {...form.register("facebook_url")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="instagram_url">رابط انستغرام</Label>
                <Input id="instagram_url" dir="ltr" className="text-left" {...form.register("instagram_url")} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>الموقع على الخريطة</CardTitle>
              <CardDescription>رابط Google Maps لمتجرك</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="maps_url">رابط الخريطة</Label>
                <Input id="maps_url" dir="ltr" className="text-left" {...form.register("maps_url")} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>الشريط الإعلاني</CardTitle>
              <CardDescription>الشريط الذي يظهر أعلى الموقع للملاحظات والعروض</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between border rounded-md p-3">
                  <div className="space-y-0.5">
                    <Label>تفعيل الشريط الإعلاني</Label>
                    <div className="text-sm text-muted-foreground">عرض أو إخفاء الشريط في الموقع</div>
                  </div>
                  <Controller
                    control={form.control}
                    name="banner_enabled"
                    render={({ field }) => (
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="banner_text">نص الشريط الإعلاني</Label>
                  <Input id="banner_text" {...form.register("banner_text")} placeholder="مثال: توصيل مجاني للطلبات فوق 5000 دج" />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-start">
            <Button type="submit" size="lg" disabled={updateMutation.isPending} className="gap-2">
              {updateMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              حفظ التغييرات
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
