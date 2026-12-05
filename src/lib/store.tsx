import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProduct, type Product } from "./catalog";
import { computeTotals } from "./pricing";
import { faultActive, simulateLatency } from "./faults";
import { ServiceError } from "./catalog-service";
import { reportServiceError } from "./sentinel/error-reporter";

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  id: string;
  createdAt: string;
  lines: { productId: string; name: string; price: number; quantity: number; image: string }[];
  totals: ReturnType<typeof computeTotals>;
  shipping: ShippingDetails;
  paymentLast4: string;
  notificationSent: boolean;
}

export interface DemoUser {
  name: string;
  email: string;
}

interface StoreValue {
  hydrated: boolean;
  cart: CartLine[];
  cartItems: { product: Product; quantity: number }[];
  cartCount: number;
  totals: ReturnType<typeof computeTotals>;
  addToCart: (productId: string, qty?: number) => Promise<void>;
  setQuantity: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => boolean;
  orders: Order[];
  placeOrder: (shipping: ShippingDetails, cardLast4: string) => Promise<Order>;
  user: DemoUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
}

const Ctx = createContext<StoreValue | null>(null);

function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, [key]);
  useEffect(() => {
    if (loaded) localStorage.setItem(key, JSON.stringify(value));
  }, [key, value, loaded]);
  return [value, setValue, loaded] as const;
}

interface Account extends DemoUser {
  password: string;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart, l1] = usePersisted<CartLine[]>("shop-cart", []);
  const [wishlist, setWishlist] = usePersisted<string[]>("shop-wishlist", []);
  const [orders, setOrders] = usePersisted<Order[]>("shop-orders", []);
  const [user, setUser] = usePersisted<DemoUser | null>("shop-user", null);
  const [accounts, setAccounts] = usePersisted<Account[]>("shop-accounts", []);

  const cartItems = useMemo(
    () =>
      cart.flatMap((l) => {
        const product = getProduct(l.productId);
        return product ? [{ product, quantity: l.quantity }] : [];
      }),
    [cart],
  );
  const totals = useMemo(
    () => computeTotals(cartItems.map((i) => ({ price: i.product.price, quantity: i.quantity }))),
    [cartItems],
  );

  const addToCart = useCallback(
    async (productId: string, qty = 1) => {
      await simulateLatency();
      if (faultActive("cart-api")) {
        const err = new ServiceError("cart-service", "Cart service returned HTTP 500.");
        void reportServiceError(err, { page: "/cart" });
        throw err;
      }
      setCart((c) => {
        const found = c.find((l) => l.productId === productId);
        if (found) return c.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(10, l.quantity + qty) } : l));
        return [...c, { productId, quantity: qty }];
      });
    },
    [setCart],
  );
  const setQuantity = useCallback(
    (productId: string, qty: number) =>
      setCart((c) => c.map((l) => (l.productId === productId ? { ...l, quantity: Math.max(1, Math.min(10, qty)) } : l))),
    [setCart],
  );
  const removeFromCart = useCallback((id: string) => setCart((c) => c.filter((l) => l.productId !== id)), [setCart]);
  const clearCart = useCallback(() => setCart([]), [setCart]);

  const toggleWishlist = useCallback(
    (id: string) => {
      const adding = !wishlist.includes(id);
      setWishlist((w) => (adding ? [...w, id] : w.filter((x) => x !== id)));
      return adding;
    },
    [wishlist, setWishlist],
  );

  const placeOrder = useCallback(
    async (shipping: ShippingDetails, cardLast4: string) => {
      await new Promise((r) => setTimeout(r, 1200));
      await simulateLatency();
      if (faultActive("payment-gateway")) {
        const err = new ServiceError("payment-gateway", "Payment was declined by the gateway. No money was taken.");
        void reportServiceError(err, { page: "/checkout", severity: "critical" });
        throw err;
      }
      if (faultActive("order-service")) {
        const err = new ServiceError("order-service", "Order service failed to create the order.");
        void reportServiceError(err, { page: "/checkout" });
        throw err;
      }
      if (faultActive("database")) {
        const err = new ServiceError("primary-database", "Database connection timed out.");
        void reportServiceError(err, { page: "/checkout", severity: "critical" });
        throw err;
      }
      const order: Order = {
        id: `SN-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        lines: cartItems.map((i) => ({ productId: i.product.id, name: i.product.name, price: i.product.price, quantity: i.quantity, image: i.product.image })),
        totals,
        shipping,
        paymentLast4: cardLast4,
        notificationSent: !faultActive("notification"),
      };
      if (faultActive("notification")) {
        void reportServiceError(
          new ServiceError("notification-service", "Order confirmation email could not be sent."),
          { page: "/checkout", severity: "medium" }
        );
      }
      setOrders((o) => [order, ...o]);
      setCart([]);
      return order;
    },
    [cartItems, totals, setOrders, setCart],
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      await simulateLatency();
      if (faultActive("auth")) {
        const err = new ServiceError("auth-service", "Authentication service is unreachable.");
        void reportServiceError(err, { page: "/login" });
        throw err;
      }
      const acc = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
      if (!acc || acc.password !== password) throw new Error("Email or password is incorrect.");
      setUser({ name: acc.name, email: acc.email });
    },
    [accounts, setUser],
  );
  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await simulateLatency();
      if (faultActive("auth")) {
        const err = new ServiceError("auth-service", "Authentication service is unreachable.");
        void reportServiceError(err, { page: "/login" });
        throw err;
      }
      if (accounts.some((a) => a.email.toLowerCase() === email.toLowerCase())) throw new Error("An account with this email already exists.");
      setAccounts((a) => [...a, { name, email, password }]);
      setUser({ name, email });
    },
    [accounts, setAccounts, setUser],
  );
  const signOut = useCallback(() => setUser(null), [setUser]);

  const value: StoreValue = {
    hydrated: l1,
    cart,
    cartItems,
    cartCount: cart.reduce((s, l) => s + l.quantity, 0),
    totals,
    addToCart,
    setQuantity,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    orders,
    placeOrder,
    user,
    signIn,
    register,
    signOut,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
