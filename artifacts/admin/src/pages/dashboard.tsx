import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ShoppingCart, Clock, CheckCircle, PackageCheck, Truck, XCircle } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "قيد الانتظار", color: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100", icon: Clock },
  confirmed: { label: "تم التأكيد", color: "bg-blue-100 text-blue-800 hover:bg-blue-100", icon: CheckCircle },
  shipped: { label: "تم الشحن", color: "bg-purple-100 text-purple-800 hover:bg-purple-100", icon: Truck },
  delivered: { label: "تم التوصيل", color: "bg-green-100 text-green-800 hover:bg-green-100", icon: PackageCheck },
  cancelled: { label: "ملغي", color: "bg-red-100 text-red-800 hover:bg-red-100", icon: XCircle },
};

export default function Dashboard() {
  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetchApi("/products"),
  });

  const { data: orders } = useQuery({
    queryKey: ["orders"],
    queryFn: () => fetchApi("/orders"),
  });

  const totalProducts = products?.length || 0;
  const totalOrders = orders?.length || 0;
  const pendingOrders = orders?.filter((o: any) => o.status === "pending").length || 0;
  const confirmedOrders = orders?.filter((o: any) => o.status === "confirmed").length || 0;

  const recentOrders = orders?.slice(0, 5) || [];

  return (
    <div className="space-y-8" dir="rtl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">لوحة القيادة</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي المنتجات</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الطلبات</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">طلبات قيد الانتظار</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingOrders}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">طلبات مؤكدة</CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{confirmedOrders}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle>أحدث الطلبات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border text-right">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">العميل</TableHead>
                    <TableHead className="text-right">الولاية</TableHead>
                    <TableHead className="text-right">المنتج</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        لا توجد طلبات بعد
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentOrders.map((order: any) => {
                      const status = STATUS_MAP[order.status || "pending"];
                      const StatusIcon = status?.icon || Clock;
                      const productStr = Array.isArray(order.items) 
                        ? order.items.map((i: any) => `${i.product?.name} (${i.quantity})`).join(', ')
                        : "N/A";
                        
                      return (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">{order.customerName}</TableCell>
                          <TableCell>{order.wilaya}</TableCell>
                          <TableCell className="max-w-[200px] truncate" title={productStr}>{productStr}</TableCell>
                          <TableCell>
                            <Badge className={`gap-1 flex items-center w-fit ${status?.color || ""}`} variant="outline">
                              <StatusIcon className="w-3 h-3" />
                              {status?.label || order.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {order.createdAt ? format(new Date(order.createdAt), "yyyy/MM/dd") : "-"}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
