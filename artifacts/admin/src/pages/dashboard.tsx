import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ShoppingCart, Clock, CheckCircle, PackageCheck, Truck, XCircle } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending:   { label: "قيد الانتظار", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  confirmed: { label: "تم التأكيد",   color: "bg-blue-100 text-blue-800",   icon: CheckCircle },
  shipped:   { label: "تم الشحن",     color: "bg-purple-100 text-purple-800", icon: Truck },
  delivered: { label: "تم التوصيل",  color: "bg-green-100 text-green-800",  icon: PackageCheck },
  cancelled: { label: "ملغي",          color: "bg-red-100 text-red-800",     icon: XCircle },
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

  const totalProducts   = products?.length ?? 0;
  const totalOrders     = orders?.length ?? 0;
  const pendingOrders   = orders?.filter((o: any) => o.status === "pending").length ?? 0;
  const confirmedOrders = orders?.filter((o: any) => o.status === "confirmed").length ?? 0;

  const recentOrders = (orders ?? []).slice(0, 5);

  const stats = [
    { label: "إجمالي المنتجات",      value: totalProducts,   icon: Package,      color: "text-foreground" },
    { label: "إجمالي الطلبات",       value: totalOrders,      icon: ShoppingCart, color: "text-foreground" },
    { label: "طلبات قيد الانتظار",  value: pendingOrders,    icon: Clock,        color: "text-yellow-600" },
    { label: "طلبات مؤكدة",          value: confirmedOrders,  icon: CheckCircle,  color: "text-blue-600"   },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight">لوحة القيادة</h1>

      {/* Stats — 2 columns on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
              <CardTitle className="text-xs md:text-sm font-medium leading-tight">{label}</CardTitle>
              <Icon className={`h-4 w-4 shrink-0 ${color}`} />
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-base md:text-lg">أحدث الطلبات</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {recentOrders.length === 0 ? (
            <p className="text-center text-muted-foreground py-12 text-sm">لا توجد طلبات بعد</p>
          ) : (
            <div className="divide-y">
              {recentOrders.map((order: any) => {
                const st = STATUS_MAP[order.status] ?? STATUS_MAP["pending"];
                const StatusIcon = st.icon;
                return (
                  <div key={order.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 md:px-6 py-3">
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{order.fullName}</p>
                      <p className="text-xs text-muted-foreground">{order.wilaya} · {order.productName}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge className={`gap-1 flex items-center text-xs ${st.color}`} variant="outline">
                        <StatusIcon className="w-3 h-3" />
                        {st.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {order.createdAt ? format(new Date(order.createdAt), "MM/dd") : "-"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
