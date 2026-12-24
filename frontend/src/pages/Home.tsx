import { lazy, Suspense, useEffect } from "react";
import { ChristmasNotice, Snowfall } from "@/components/site/Christmas";
import Header from "@/components/site/Header";
import Hero from "@/components/site/Hero";
import { Services, Story } from "@/components/site/StoryServices";
import MenuSection from "@/components/site/MenuSection";
import BookingSection from "@/components/site/BookingSection";
import ContactSection from "@/components/site/ContactSection";
import { Footer, MobileBar } from "@/components/site/Footer";
import { useCart } from "@/features/orders/CartProvider";
import { queryClient } from "@/lib/queryClient";
import { fetchMenu } from "@/lib/data";
import { fetchOrderConfig, orderKeys } from "@/features/orders/orderService";

const OrderSheet = lazy(() => import("@/features/orders/components/OrderSheet"));

function DeferredOrderSheet() {
  const { isOpen } = useCart();
  if (!isOpen) return null;
  return (
    <Suspense fallback={<OrderSheetLoading />}>
      <OrderSheet />
    </Suspense>
  );
}

function OrderSheetLoading() {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Abriendo pedidos"
      aria-busy="true"
      className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-6 backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#141923] px-5 py-4 text-sm font-semibold text-white shadow-2xl">
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-400" />
        Abriendo pedidos…
      </div>
    </div>
  );
}

export default function Home() {
  useEffect(() => {
    // Warm the order panel shortly after the first paint so a fast first tap
    // opens it without waiting for its JavaScript chunk to download.
    const timer = window.setTimeout(() => {
      void import("@/features/orders/components/OrderSheet");
      void queryClient.prefetchQuery({ queryKey: ["menu"], queryFn: fetchMenu, staleTime: 60_000 });
      void queryClient.prefetchQuery({ queryKey: orderKeys.config, queryFn: fetchOrderConfig, staleTime: 30_000 });
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-stone-100" data-testid="home-page">
      <Header />
      <main>
        <Hero />
        <Story />
        <Services />
        <MenuSection />
        <BookingSection />
        <ContactSection />
      </main>
      <Footer />
      <MobileBar />
      <DeferredOrderSheet />
      <Snowfall />
      <ChristmasNotice />
    </div>
  );
}

