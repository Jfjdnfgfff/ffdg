import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pencil, Trash2, Loader2, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

const productSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب"),
  nameEn: z.string().min(1, "الاسم بالانجليزية مطلوب"),
  description: z.string().optional().nullable(),
  price: z.coerce.number().min(0, "السعر يجب أن يكون 0 أو أكثر"),
  imageUrl: z.string().optional().nullable(),
  inStock: z.boolean().default(true),
  category: z.string().optional().nullable(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function Products() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetchApi("/products"),
  });

  const addMutation = useMutation({
    mutationFn: (data: ProductFormValues) => fetchApi("/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("تم إضافة المنتج بنجاح");
      setIsAddOpen(false);
    },
    onError: (e: any) => toast.error(e.message || "حدث خطأ"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<ProductFormValues> }) => fetchApi(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("تم تحديث المنتج بنجاح");
      setEditingProduct(null);
    },
    onError: (e: any) => toast.error(e.message || "حدث خطأ"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => fetchApi(`/products/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("تم حذف المنتج بنجاح");
    },
    onError: (e: any) => toast.error(e.message || "حدث خطأ"),
  });

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">المنتجات</h1>
        <ProductDialog 
          open={isAddOpen} 
          onOpenChange={setIsAddOpen}
          onSubmit={(data) => addMutation.mutate(data)}
          isPending={addMutation.isPending}
          trigger={
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              إضافة منتج
            </Button>
          }
        />
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right w-16">صورة</TableHead>
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right">السعر (دج)</TableHead>
              <TableHead className="text-right">المخزون</TableHead>
              <TableHead className="text-right w-[150px]">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : products?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                  لا توجد منتجات
                </TableCell>
              </TableRow>
            ) : (
              products?.map((product: any) => (
                <TableRow key={product.id}>
                  <TableCell>
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="w-10 h-10 rounded-md object-cover border" />
                    ) : (
                      <div className="w-10 h-10 rounded-md border bg-muted flex items-center justify-center">
                        <ImageIcon className="w-4 h-4 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    <div>{product.name}</div>
                    <div className="text-xs text-muted-foreground">{product.nameEn}</div>
                  </TableCell>
                  <TableCell>{product.price.toLocaleString('en-DZ')} دج</TableCell>
                  <TableCell>
                    <Switch
                      checked={product.inStock}
                      onCheckedChange={(checked) => updateMutation.mutate({ id: product.id, data: { inStock: checked } })}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ProductDialog
                        open={editingProduct?.id === product.id}
                        onOpenChange={(open) => setEditingProduct(open ? product : null)}
                        onSubmit={(data) => updateMutation.mutate({ id: product.id, data })}
                        isPending={updateMutation.isPending}
                        defaultValues={product}
                        trigger={
                          <Button variant="ghost" size="icon" className="text-blue-600">
                            <Pencil className="w-4 h-4" />
                          </Button>
                        }
                      />
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent dir="rtl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                            <AlertDialogDescription>
                              هذا الإجراء لا يمكن التراجع عنه. سيتم حذف المنتج نهائياً.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-row-reverse sm:flex-row-reverse sm:justify-start">
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteMutation.mutate(product.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              حذف
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ProductDialog({ 
  open, 
  onOpenChange, 
  onSubmit, 
  isPending, 
  trigger,
  defaultValues
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ProductFormValues) => void;
  isPending: boolean;
  trigger: React.ReactNode;
  defaultValues?: any;
}) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: defaultValues || {
      name: "",
      nameEn: "",
      description: "",
      price: 0,
      imageUrl: "",
      inStock: true,
      category: "",
    },
  });

  return (
    <Dialog open={open} onOpenChange={(val) => {
      onOpenChange(val);
      if (!val) form.reset();
    }}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent dir="rtl" className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{defaultValues ? "تعديل منتج" : "إضافة منتج جديد"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">الاسم بالعربية</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name && <span className="text-xs text-red-500">{form.formState.errors.name.message}</span>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="nameEn">الاسم بالانجليزية</Label>
              <Input id="nameEn" dir="ltr" className="text-left" {...form.register("nameEn")} />
              {form.formState.errors.nameEn && <span className="text-xs text-red-500">{form.formState.errors.nameEn.message}</span>}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">السعر (دج)</Label>
              <Input id="price" type="number" dir="ltr" className="text-left" {...form.register("price")} />
              {form.formState.errors.price && <span className="text-xs text-red-500">{form.formState.errors.price.message}</span>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">التصنيف</Label>
              <Input id="category" {...form.register("category")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">رابط الصورة (URL)</Label>
            <Input id="imageUrl" dir="ltr" className="text-left" {...form.register("imageUrl")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف</Label>
            <Textarea id="description" rows={3} {...form.register("description")} />
          </div>

          <div className="flex items-center justify-between border rounded-md p-3">
            <div className="space-y-0.5">
              <Label>حالة المخزون</Label>
              <div className="text-sm text-muted-foreground">هل المنتج متوفر حالياً؟</div>
            </div>
            <Controller
              control={form.control}
              name="inStock"
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          <DialogFooter className="sm:justify-start gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              حفظ
            </Button>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              إلغاء
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
