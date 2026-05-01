import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Download, MoreHorizontal, Trash2, Loader2, Clock, CheckCircle, Truck, PackageCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "قيد الانتظار", color: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100", icon: Clock },
  confirmed: { label: "تم التأكيد", color: "bg-blue-100 text-blue-800 hover:bg-blue-100", icon: CheckCircle },
  shipped: { label: "تم الشحن", color: "bg-purple-100 text-purple-800 hover:bg-purple-100", icon: Truck },
  delivered: { label: "تم التوصيل", color: "bg-green-100 text-green-800 hover:bg-green-100", icon: PackageCheck },
  cancelled: { label: "ملغي", color: "bg-red-100 text-red-800 hover:bg-red-100", icon: XCircle },
};

export default function Orders() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");

  const { data: orders, isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: () => fetchApi("/orders"),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => fetchApi(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("تم تحديث حالة الطلب");
    },
    onError: (e: any) => toast.error(e.message || "حدث خطأ"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => fetchApi(`/orders/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("تم حذف الطلب بنجاح");
    },
    onError: (e: any) => toast.error(e.message || "حدث خطأ"),
  });

  const filteredOrders = orders?.filter((order: any) => {
    if (filter === "all") return true;
    return order.status === filter;
  }) || [];

  const handleExportCsv = () => {
    if (!orders || orders.length === 0) return;
    
    const headers = ["#", "الاسم", "الهاتف", "الولاية", "العنوان", "المنتجات", "السعر الإجمالي", "الحالة", "التاريخ"];
    const csvData = orders.map((o: any) => {
      const itemsStr = Array.isArray(o.items) 
        ? o.items.map((i: any) => `${i.product?.name} (${i.quantity})`).join(' | ')
        : "N/A";
      const statusLabel = STATUS_MAP[o.status || "pending"]?.label || o.status;
      const date = o.createdAt ? format(new Date(o.createdAt), "yyyy/MM/dd HH:mm") : "";
      
      return [
        o.id,
        `"${o.customerName}"`,
        `"${o.phone}"`,
        `"${o.wilaya}"`,
        `"${o.address}"`,
        `"${itemsStr}"`,
        o.totalPrice,
        `"${statusLabel}"`,
        `"${date}"`
      ].join(",");
    });

    const csvContent = [headers.join(","), ...csvData].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `orders_${format(new Date(), "yyyy-MM-dd")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">الطلبات</h1>
        <Button onClick={handleExportCsv} variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          تصدير CSV
        </Button>
      </div>

      <Tabs defaultValue="all" value={filter} onValueChange={setFilter} className="w-full">
        <TabsList className="mb-4 flex flex-wrap h-auto">
          <TabsTrigger value="all">الكل</TabsTrigger>
          <TabsTrigger value="pending">قيد الانتظار</TabsTrigger>
          <TabsTrigger value="confirmed">تم التأكيد</TabsTrigger>
          <TabsTrigger value="shipped">تم الشحن</TabsTrigger>
          <TabsTrigger value="delivered">تم التوصيل</TabsTrigger>
          <TabsTrigger value="cancelled">ملغي</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right w-16">#</TableHead>
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right">الهاتف</TableHead>
              <TableHead className="text-right">الولاية</TableHead>
              <TableHead className="text-right">المنتج</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="text-right">التاريخ</TableHead>
              <TableHead className="text-right w-[100px]">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center h-24">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                  لا توجد طلبات
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order: any) => {
                const status = STATUS_MAP[order.status || "pending"];
                const StatusIcon = status?.icon || Clock;
                const itemsStr = Array.isArray(order.items) 
                  ? order.items.map((i: any) => `${i.product?.name} (${i.quantity})`).join(', ')
                  : "N/A";

                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell>{order.customerName}</TableCell>
                    <TableCell dir="ltr" className="text-right">{order.phone}</TableCell>
                    <TableCell>{order.wilaya}</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={itemsStr}>{itemsStr}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className={`h-8 px-2 flex items-center gap-2 ${status?.color || ""}`}>
                            <StatusIcon className="w-3 h-3" />
                            {status?.label || order.status}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" dir="rtl">
                          {Object.entries(STATUS_MAP).map(([key, { label, icon: Icon, color }]) => (
                            <DropdownMenuItem 
                              key={key}
                              onClick={() => updateStatusMutation.mutate({ id: order.id, status: key })}
                              className="flex items-center gap-2 cursor-pointer"
                              disabled={updateStatusMutation.isPending || order.status === key}
                            >
                              <Icon className="w-4 h-4" />
                              {label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                    <TableCell>{order.createdAt ? format(new Date(order.createdAt), "yyyy/MM/dd") : "-"}</TableCell>
                    <TableCell>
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
                              هذا الإجراء لا يمكن التراجع عنه. سيتم حذف الطلب نهائياً.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-row-reverse sm:flex-row-reverse sm:justify-start">
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteMutation.mutate(order.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              حذف
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
