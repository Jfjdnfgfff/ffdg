import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Link } from "wouter";
import { 
  Truck, 
  Banknote, 
  ShieldCheck, 
  ChevronDown, 
  Dumbbell, 
  Instagram, 
  Facebook,
  Menu,
  X,
  MapPin,
  Phone
} from "lucide-react";

const STORE_LOCATION_URL = "https://maps.app.goo.gl/xucjzoRFYjSK6dUF6?g_st=aw";
const STORE_PHONES = ["0549195666", "0557113327"];
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { wilayas } from "@/lib/wilayas";

// --- Schema ---
const formSchema = z.object({
  name: z.string().min(2, "الاسم الكامل مطلوب"),
  phone: z.string().regex(/^(0|\+213)[567]\d{8}$/, "رقم هاتف جزائري غير صالح"),
  wilaya: z.string().min(1, "يرجى اختيار الولاية"),
  address: z.string().min(5, "العنوان الدقيق مطلوب"),
  product: z.string().optional(),
});

// --- Data ---
const products = [
  {
    id: "whey",
    name: "واي بروتين",
    enName: "Whey Protein",
    description: "تركيبة فائقة لبناء العضلات والتعافي السريع.",
    usage: "مغرفة واحدة بعد التمرين مباشرة",
    price: "7,500",
    image: "/images/whey.png"
  },
  {
    id: "creatine",
    name: "كرياتين",
    enName: "Creatine Monohydrate",
    description: "لزيادة القوة والقدرة على التحمل بأقصى درجات الفعالية.",
    usage: "5غ يومياً مع الماء",
    price: "3,200",
    image: "/images/creatine.png"
  },
  {
    id: "preworkout",
    name: "بري-وركاوت",
    enName: "Pre-Workout",
    description: "طاقة متفجرة وتركيز حديدي لتمارين تكسر كل الأرقام.",
    usage: "مغرفة قبل التمرين بـ20 دقيقة",
    price: "4,800",
    image: "/images/preworkout.png"
  }
];

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string | undefined>();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      wilaya: "",
      address: "",
      product: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const selectedProductData = products.find(p => p.id === values.product) ?? products[0];
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: values.name,
          phone: values.phone,
          wilaya: values.wilaya,
          address: values.address,
          productName: selectedProductData?.name ?? values.product ?? "غير محدد",
          productId: values.product ?? "",
        }),
      });
      if (!res.ok) throw new Error("Server error");
      toast.success("تم تأكيد طلبك بنجاح!", {
        description: "سيتصل بك فريقنا قريباً لتأكيد التوصيل.",
        duration: 5000,
      });
      form.reset();
    } catch {
      toast.error("حدث خطأ، يرجى المحاولة مرة أخرى.");
    }
  }

  const scrollToOrder = (productId?: string) => {
    if (productId) {
      setSelectedProduct(productId);
      form.setValue("product", productId);
    }
    document.getElementById("order-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary selection:text-white">
      
      {/* Top Contact Bar */}
      <div className="fixed top-0 left-0 right-0 z-[60] bg-primary text-primary-foreground text-xs md:text-sm">
        <div className="container mx-auto px-4 h-9 flex items-center justify-center md:justify-end gap-4 md:gap-6">
          <span className="hidden md:inline font-bold opacity-90">للطلب والاستفسار:</span>
          {STORE_PHONES.map((phone) => (
            <a
              key={phone}
              href={`tel:${phone}`}
              dir="ltr"
              className="flex items-center gap-1.5 font-bold hover:opacity-80 transition-opacity"
            >
              <Phone size={14} />
              {phone}
            </a>
          ))}
        </div>
      </div>

      {/* Navbar */}
      <nav className="fixed top-9 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-white/5">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <Dumbbell size={32} />
            <span className="font-serif text-xl tracking-wide pt-1 text-white">Compléments Alimentaires à Rouiba</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })} className="text-sm font-medium hover:text-primary transition-colors">المنتجات</button>
            <button onClick={() => document.getElementById("trust")?.scrollIntoView({ behavior: "smooth" })} className="text-sm font-medium hover:text-primary transition-colors">لماذا نحن</button>
            <a
              href={STORE_LOCATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-medium hover:text-primary transition-colors"
            >
              <MapPin size={16} />
              موقعنا
            </a>
            <Button onClick={() => scrollToOrder()} className="font-bold text-sm h-10 px-6 rounded-none">
              اطلب الآن
            </Button>
          </div>

          {/* Mobile Nav Toggle */}
          <button className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 right-0 bg-background border-b border-white/5 p-4 flex flex-col gap-4">
            <button onClick={() => { setIsMenuOpen(false); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }} className="text-right py-2 text-sm font-medium hover:text-primary">المنتجات</button>
            <button onClick={() => { setIsMenuOpen(false); document.getElementById("trust")?.scrollIntoView({ behavior: "smooth" }); }} className="text-right py-2 text-sm font-medium hover:text-primary">لماذا نحن</button>
            <a
              href={STORE_LOCATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-1.5 py-2 text-sm font-medium hover:text-primary"
            >
              <MapPin size={16} />
              موقعنا على الخريطة
            </a>
            <Button onClick={() => { setIsMenuOpen(false); scrollToOrder(); }} className="w-full font-bold">اطلب الآن</Button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/hero.png" 
            alt="Athlete training" 
            className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background/50" />
        </div>
        
        <div className="container relative z-10 mx-auto px-4">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-white mb-6 leading-[1.1] uppercase tracking-tight">
                أطلق العنان<br />
                <span className="text-primary drop-shadow-[0_0_15px_rgba(255,102,0,0.5)]">لقوتك الحقيقية</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl font-medium leading-relaxed">
                مكملات رياضية فاخرة مصممة للرياضيين الجادين. جودة لا تقبل المساومة، نتائج لا يمكن إنكارها.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  onClick={() => scrollToOrder()}
                  className="h-14 px-8 text-lg font-bold rounded-none shadow-[0_0_20px_rgba(255,102,0,0.3)] hover:shadow-[0_0_30px_rgba(255,102,0,0.5)] transition-all"
                >
                  أريد الطلب الآن
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
                  className="h-14 px-8 text-lg font-bold rounded-none border-white/20 hover:bg-white/5"
                >
                  اكتشف المنتجات
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section id="trust" className="py-12 bg-black/50 border-b border-white/5">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-4 bg-white/5 p-6 rounded-sm border border-white/5"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
                <Truck size={24} />
              </div>
              <p className="font-bold text-lg">توصيل سريع لـ 58 ولاية</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="flex items-center gap-4 bg-white/5 p-6 rounded-sm border border-white/5"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
                <Banknote size={24} />
              </div>
              <p className="font-bold text-lg">الدفع عند الاستلام</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-4 bg-white/5 p-6 rounded-sm border border-white/5"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
                <ShieldCheck size={24} />
              </div>
              <p className="font-bold text-lg">منتجات أصلية ومضمونة 100%</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl uppercase tracking-wider mb-4">
              الأساسيات <span className="text-primary">الصلبة</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              بدون حشو، بدون تفاهات. فقط المكملات التي تحتاجها لبناء بنية قوية وأداء استثنائي.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-card/50 border-white/10 overflow-hidden hover:border-primary/50 transition-all duration-300 rounded-sm group h-full flex flex-col">
                  <div className="aspect-square relative overflow-hidden bg-black/40 p-8">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-full h-full object-contain relative z-20 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute bottom-4 right-4 z-30">
                      <p className="font-serif text-sm text-primary tracking-widest uppercase">{product.enName}</p>
                      <h3 className="font-bold text-2xl text-white">{product.name}</h3>
                    </div>
                  </div>
                  <CardContent className="p-6 flex-grow">
                    <p className="text-muted-foreground mb-4 font-medium leading-relaxed">{product.description}</p>
                    <div className="bg-white/5 p-3 rounded-sm border border-white/5 mb-4">
                      <p className="text-xs text-muted-foreground mb-1">الاستخدام:</p>
                      <p className="text-sm font-semibold">{product.usage}</p>
                    </div>
                    <p className="text-3xl font-serif text-primary mt-auto">{product.price} <span className="text-lg text-muted-foreground font-sans">دج</span></p>
                  </CardContent>
                  <CardFooter className="p-6 pt-0 mt-auto">
                    <Button 
                      className="w-full rounded-none font-bold h-12" 
                      onClick={() => scrollToOrder(product.id)}
                    >
                      اطلب الآن
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Order Form Section */}
      <section id="order-section" className="py-24 bg-black/80 border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="font-serif text-4xl md:text-5xl uppercase tracking-wider mb-4">
                تأكيد <span className="text-primary">الطلب</span>
              </h2>
              <p className="text-muted-foreground">
                أدخل معلوماتك أدناه وسنقوم بشحن طلبك فوراً. الدفع عند الاستلام.
              </p>
            </div>

            <Card className="bg-card/50 border-white/10 rounded-sm backdrop-blur-sm">
              <CardContent className="p-6 md:p-8">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    
                    {/* Optional Product Selection */}
                    <FormField
                      control={form.control}
                      name="product"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80 font-bold">المنتج (اختياري)</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-black/50 border-white/10 rounded-none focus:ring-primary focus:border-primary">
                                <SelectValue placeholder="اختر المنتج الذي تريده..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-card border-white/10 rounded-none">
                              {products.map((p) => (
                                <SelectItem key={p.id} value={p.id} className="focus:bg-primary/20">
                                  {p.name} - {p.price} دج
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white/80 font-bold">الاسم واللقب</FormLabel>
                            <FormControl>
                              <Input placeholder="مثال: أحمد بن علي" className="h-12 bg-black/50 border-white/10 rounded-none focus:ring-primary focus:border-primary" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white/80 font-bold">رقم الهاتف</FormLabel>
                            <FormControl>
                              <Input dir="ltr" type="tel" placeholder="0555 00 00 00" className="h-12 bg-black/50 border-white/10 rounded-none focus:ring-primary focus:border-primary text-right" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="wilaya"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80 font-bold">الولاية</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-black/50 border-white/10 rounded-none focus:ring-primary focus:border-primary">
                                <SelectValue placeholder="اختر ولايتك" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-card border-white/10 rounded-none max-h-[300px]">
                              {wilayas.map((w) => (
                                <SelectItem key={w} value={w} className="focus:bg-primary/20">{w}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80 font-bold">البلدية أو العنوان الدقيق</FormLabel>
                          <FormControl>
                            <Input placeholder="العنوان لتسهيل التوصيل" className="h-12 bg-black/50 border-white/10 rounded-none focus:ring-primary focus:border-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" size="lg" className="w-full h-16 text-lg font-bold rounded-none mt-4 shadow-[0_0_15px_rgba(255,102,0,0.2)] hover:shadow-[0_0_25px_rgba(255,102,0,0.4)] transition-all">
                      تأكيد الطلب الآن
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black py-12 border-t border-white/10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2 text-primary">
              <Dumbbell size={24} />
              <span className="font-serif text-lg tracking-wide pt-1 text-white">Compléments Alimentaires à Rouiba</span>
            </div>
            
            <p className="text-muted-foreground text-sm">
              © {new Date().getFullYear()} بيور باور للمكملات الرياضية. جميع الحقوق محفوظة.
            </p>

            <div className="flex gap-4 items-center">
              <a
                href={STORE_LOCATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 h-10 px-4 rounded-sm bg-primary/10 border border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground transition-colors text-sm font-bold"
              >
                <MapPin size={16} />
                موقعنا على الخريطة
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                <Instagram size={20} />
              </a>
              <a
                href="https://www.facebook.com/share/1KTFBn2dV7/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              >
                <Facebook size={20} />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}