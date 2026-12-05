import React, { useEffect, useMemo, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartAndCheckoutModal } from './components/CartAndCheckoutModal';
import { MyOrdersView } from './components/MyOrdersView';
import { RadialSidebar } from './components/RadialSidebar';
import { StorefrontView } from './components/StorefrontView';
import { TopBar } from './components/TopBar';
import {
  INITIAL_BANKS,
  INITIAL_CATEGORIES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_PROMOS,
} from './data/initialData';
import {
  AppView,
  BankAccount,
  CartItem,
  Category,
  DiscountPromo,
  Order,
  OrderStatus,
  Product,
} from './types';
import { formatRupiah, loadFromStorage, saveToStorage } from './utils/format';

const STORAGE_KEYS = {
  PRODUCTS: 'albarakah_products_v1',
  CATEGORIES: 'albarakah_categories_v1',
  BANKS: 'albarakah_banks_v1',
  PROMOS: 'albarakah_promos_v1',
  ORDERS: 'albarakah_orders_v1',
  CART: 'albarakah_cart_v1',
  LARGE_TEXT: 'albarakah_largetext_v1',
};

export function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.STORE);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const [largeText, setLargeText] = useState<boolean>(() =>
    loadFromStorage(STORAGE_KEYS.LARGE_TEXT, false)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    loadFromStorage(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES)
  );
  const [banks, setBanks] = useState<BankAccount[]>(() =>
    loadFromStorage(STORAGE_KEYS.BANKS, INITIAL_BANKS)
  );
  const [promos, setPromos] = useState<DiscountPromo[]>(() =>
    loadFromStorage(STORAGE_KEYS.PROMOS, INITIAL_PROMOS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage(STORAGE_KEYS.ORDERS, INITIAL_ORDERS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.CART, [])
  );

  useEffect(() => {
    const htmlEl = document.documentElement;
    if (largeText) {
      htmlEl.classList.add('large-text');
    } else {
      htmlEl.classList.remove('large-text');
    }
    saveToStorage(STORAGE_KEYS.LARGE_TEXT, largeText);
  }, [largeText]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);
  }, [products]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CATEGORIES, categories);
  }, [categories]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.BANKS, banks);
  }, [banks]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PROMOS, promos);
  }, [promos]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  const cartTotalQuantity = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const pendingOrdersCount = useMemo(
    () =>
      orders.filter((o) => o.status === OrderStatus.WAITING_CONFIRMATION)
        .length,
    [orders]
  );

  const handleNavigateStore = (categoryId?: string) => {
    setCurrentView(AppView.STORE);
    if (categoryId) {
      setActiveCategory(categoryId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (productId: string, quantity = 1) => {
    const targetProduct = products.find((p) => p.id === productId);
    if (!targetProduct || targetProduct.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((c) => c.productId === productId);
      if (existing) {
        return prev.map((c) =>
          c.productId === productId
            ? {
                ...c,
                quantity: Math.min(targetProduct.stock, c.quantity + quantity),
              }
            : c
        );
      }
      return [
        ...prev,
        { productId, quantity: Math.min(targetProduct.stock, quantity) },
      ];
    });
  };

  const handleUpdateCartQuantity = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((c) => c.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((c) =>
        c.productId === productId ? { ...c, quantity: newQty } : c
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  };

  const handleSaveOrder = (newOrder: Order) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.id === newOrder.id);
      if (exists) {
        return prev.map((o) => (o.id === newOrder.id ? newOrder : o));
      }
      return [newOrder, ...prev];
    });

    // Deduct stock when payment matches expected nominal and moves to waiting confirmation
    if (newOrder.status === OrderStatus.WAITING_CONFIRMATION) {
      setProducts((prev) =>
        prev.map((prd) => {
          const orderedItem = newOrder.items.find(
            (item) => item.productId === prd.id
          );
          if (!orderedItem) return prd;
          return {
            ...prd,
            stock: Math.max(0, prd.stock - orderedItem.quantity),
          };
        })
      );
    }
  };

  const handleResubmitOrderPayment = (
    orderId: string,
    newAmount: number,
    newProofUrl: string,
    senderName: string
  ): Order => {
    let updatedResult: Order | null = null;

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const isExact = newAmount === order.expectedTotal;
        const diff = newAmount - order.expectedTotal;
        const diffLabel =
          diff < 0
            ? `kurang ${formatRupiah(Math.abs(diff))}`
            : `lebih ${formatRupiah(Math.abs(diff))}`;

        const nextOrder: Order = {
          ...order,
          submittedAmount: newAmount,
          proofImageUrl: newProofUrl,
          senderAccountName: senderName,
          status: isExact
            ? OrderStatus.WAITING_CONFIRMATION
            : OrderStatus.PAYMENT_FAILED,
          failureReason: isExact
            ? undefined
            : `Pembayaran Gagal: Nominal yang dikirim (${formatRupiah(
                newAmount
              )}) berbeda dengan tagihan (${formatRupiah(
                order.expectedTotal
              )}), yaitu ${diffLabel}.`,
          adminNote: isExact
            ? 'Bukti pembayaran baru telah sesuai nominal dan menunggu pemeriksaan Admin.'
            : undefined,
        };
        updatedResult = nextOrder;
        return nextOrder;
      })
    );

    return (
      updatedResult ||
      (orders.find((o) => o.id === orderId) as Order)
    );
  };

  const handleUpdateOrderStatus = (
    orderId: string,
    status: OrderStatus,
    adminNote?: string
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status, adminNote: adminNote || o.adminNote } : o
      )
    );
  };

  const handleSaveProduct = (product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  };

  const handleSaveCategory = (category: Category) => {
    setCategories((prev) => {
      const exists = prev.some((c) => c.id === category.id);
      if (exists) {
        return prev.map((c) => (c.id === category.id ? category : c));
      }
      return [...prev, category];
    });
  };

  const handleDeleteCategory = (categoryId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
  };

  const handleSaveBank = (bank: BankAccount) => {
    setBanks((prev) => {
      const exists = prev.some((b) => b.id === bank.id);
      if (exists) {
        return prev.map((b) => (b.id === bank.id ? bank : b));
      }
      return [...prev, bank];
    });
  };

  const handleDeleteBank = (bankId: string) => {
    setBanks((prev) => prev.filter((b) => b.id !== bankId));
  };

  const handleSavePromo = (promo: DiscountPromo) => {
    setPromos((prev) => {
      const exists = prev.some((p) => p.id === promo.id);
      if (exists) {
        return prev.map((p) => (p.id === promo.id ? promo : p));
      }
      return [...prev, promo];
    });
  };

  const handleDeletePromo = (promoId: string) => {
    setPromos((prev) => prev.filter((p) => p.id !== promoId));
  };

  const handleResetSampleData = () => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setBanks(INITIAL_BANKS);
    setPromos(INITIAL_PROMOS);
    setOrders(INITIAL_ORDERS);
    setCart([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1917]">
      {/* Top 3-Zone Navigation Bar */}
      <TopBar
        currentView={currentView}
        activeCategoryFilter={activeCategory}
        cartTotalQuantity={cartTotalQuantity}
        pendingOrdersCount={pendingOrdersCount}
        onNavigateStore={handleNavigateStore}
        onNavigateOrders={() => {
          setCurrentView(AppView.MY_ORDERS);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateAdmin={() => {
          setCurrentView(AppView.ADMIN);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Left-Docked Radial Sidebar Navigation */}
      <RadialSidebar
        currentView={currentView}
        cartTotalQuantity={cartTotalQuantity}
        pendingOrdersCount={pendingOrdersCount}
        largeText={largeText}
        onToggleLargeText={() => setLargeText((prev) => !prev)}
        onNavigateStore={handleNavigateStore}
        onNavigateOrders={() => {
          setCurrentView(AppView.MY_ORDERS);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateAdmin={() => {
          setCurrentView(AppView.ADMIN);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === AppView.STORE && (
          <StorefrontView
            products={products}
            categories={categories}
            promos={promos}
            cart={cart}
            activeCategory={activeCategory}
            largeText={largeText}
            onSelectCategory={setActiveCategory}
            onToggleLargeText={() => setLargeText((prev) => !prev)}
            onAddToCart={handleAddToCart}
            onUpdateCartQuantity={handleUpdateCartQuantity}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}

        {currentView === AppView.MY_ORDERS && (
          <MyOrdersView
            orders={orders}
            banks={banks}
            onResubmitOrderPayment={handleResubmitOrderPayment}
            onNavigateStore={() => handleNavigateStore('all')}
          />
        )}

        {currentView === AppView.ADMIN && (
          <AdminDashboardView
            orders={orders}
            products={products}
            categories={categories}
            banks={banks}
            promos={promos}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onSaveCategory={handleSaveCategory}
            onDeleteCategory={handleDeleteCategory}
            onSaveBank={handleSaveBank}
            onDeleteBank={handleDeleteBank}
            onSavePromo={handleSavePromo}
            onDeletePromo={handleDeletePromo}
            onResetSampleData={handleResetSampleData}
          />
        )}
      </main>

      {/* Clean Store Footer */}
      <footer className="border-t border-[#E5E0D8] bg-white">
        <div className="max-w-[1280px] mx-auto pl-20 sm:pl-24 pr-5 sm:pr-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-sm text-[#57534E]">
          <div>
            <p className="font-display text-lg font-bold text-[#14532D]">
              Al-Barakah Oleh-Oleh Mekkah & Madinah
            </p>
            <p className="mt-1">
              Jl. KH. Abdullah Syafei No. 45, Jakarta Selatan · Layanan Telepon
              Keluarga: 021-8840-1922
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <button
              type="button"
              onClick={() => handleNavigateStore('all')}
              className="hover:text-[#14532D] cursor-pointer"
            >
              Katalog Produk
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(AppView.MY_ORDERS)}
              className="hover:text-[#14532D] cursor-pointer"
            >
              Cek Pesanan
            </button>
            <button
              type="button"
              onClick={() => setCurrentView(AppView.ADMIN)}
              className="hover:text-[#14532D] cursor-pointer"
            >
              Panel Admin
            </button>
          </div>
        </div>
      </footer>

      {/* Cart & Manual Payment Checkout Modal */}
      <CartAndCheckoutModal
        isOpen={isCartOpen}
        cart={cart}
        products={products}
        banks={banks}
        promos={promos}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onSaveOrder={handleSaveOrder}
        onNavigateOrders={() => {
          setCurrentView(AppView.MY_ORDERS);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}

export default App;
