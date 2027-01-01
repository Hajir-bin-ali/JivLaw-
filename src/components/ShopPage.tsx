import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Heart,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { apiFetch } from '../lib/api';
import type { ShopOrder, ShopProduct, UserProfile } from '../types/jivlaw';

interface ShopPageProps {
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
  onOpenSeller: (username: string) => void;
  onBack: () => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({
  currentUser,
  onRequireAuth,
  onOpenSeller,
  onBack,
}) => {
  const {
    t,
    fmt,
    formatCurrencyIdr,
    translateShopCategory,
    translateShopProduct,
    translateError,
  } = useI18n();
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [categories, setCategories] = useState<string[]>(['Semua']);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [query, setQuery] = useState('');
  const [paymentConfigured, setPaymentConfigured] = useState(false);

  const [tab, setTab] = useState<'catalog' | 'cart' | 'favorites' | 'orders'>('catalog');
  const [cart, setCart] = useState<{ product: ShopProduct; qty: number }[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [detailProduct, setDetailProduct] = useState<ShopProduct | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedCategory !== 'Semua') params.set('category', selectedCategory);
    const res = await apiFetch<{
      products: ShopProduct[];
      categories: string[];
      paymentGatewayConfigured: boolean;
    }>(`/api/shop/products?${params.toString()}`);
    setProducts(res.products);
    setCategories(res.categories);
    setPaymentConfigured(res.paymentGatewayConfigured);
  }, [query, selectedCategory]);

  const loadOrders = useCallback(async () => {
    if (!currentUser) return;
    const res = await apiFetch<{ orders: ShopOrder[] }>('/api/shop/orders');
    setOrders(res.orders);
  }, [currentUser]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const addToCart = (product: ShopProduct) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) => (c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { product, qty: 1 }];
    });
    const localized = translateShopProduct(product.title, product.description);
    setNotice(fmt(t.shop.addedToCartToast, { title: localized.title }));
    window.setTimeout(() => setNotice(null), 2200);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCheckout = async () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    try {
      const res = await apiFetch<{ order: ShopOrder; notice: string }>('/api/shop/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.product.id, qty: c.qty })),
        }),
      });
      setCart([]);
      setOrders((prev) => [res.order, ...prev]);
      setTab('orders');
      setNotice(translateError(res.notice));
    } catch (err) {
      setNotice(translateError((err as Error).message));
    }
  };

  const totalCartIdr = cart.reduce((sum, c) => sum + c.product.priceIdr * c.qty, 0);

  return (
    <div className="jivlaw-viewport-shell w-full m-0 p-0 flex flex-col overflow-hidden">
      <div className="shrink-0 pt-safe px-3 py-2 border-b border-white/10 bg-transparent jivlaw-transparent-bar flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label={t.shop.backAria}
          className="min-h-[44px] px-3 rounded-xl holo-glass text-xs font-medium text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {t.common.back}
        </button>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{t.shop.headerTitle}</h2>
        <button
          type="button"
          onClick={() => setTab('cart')}
          className="min-h-[44px] px-3 rounded-xl holo-glass text-xs font-semibold text-cyan-200 inline-flex items-center gap-1.5"
        >
          <ShoppingCart className="w-4 h-4" />
          <span className="tabular-nums">{cart.reduce((s, c) => s + c.qty, 0)}</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="shrink-0 grid grid-cols-4 gap-1 px-2 py-1.5 bg-transparent jivlaw-transparent-bar border-b border-white/10">
        {(
          [
            { id: 'catalog', label: t.shop.tabProducts },
            { id: 'cart', label: fmt(t.shop.tabCartCount, { count: cart.length }) },
            { id: 'favorites', label: fmt(t.shop.tabFavoritesCount, { count: favorites.length }) },
            { id: 'orders', label: fmt(t.shop.tabOrdersCount, { count: orders.length }) },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] rounded-xl text-xs font-semibold transition ${
              tab === item.id ? 'crystal-btn text-slate-950' : 'text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2.5 sm:px-4 pt-3 pb-12 pb-safe space-y-3">
        {!paymentConfigured && (
          <div className="rounded-2xl border border-amber-400/35 bg-amber-500/15 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-100">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <p>
              {t.shop.gatewayNoticePrefix}
              <strong>{t.shop.gatewayNoticeHighlight}</strong>
              {t.shop.gatewayNoticeSuffix}
            </p>
          </div>
        )}

        {notice && (
          <div className="rounded-xl bg-cyan-500/20 border border-cyan-400/30 px-4 py-2.5 text-xs text-cyan-100">
            {notice}
          </div>
        )}

      {tab === 'catalog' && (
        <>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-cyan-300 absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.shop.searchPlaceholder}
                className="w-full min-h-[44px] rounded-xl holo-glass ps-10 pe-4 text-sm text-white placeholder:text-slate-300"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                    selectedCategory === cat ? 'crystal-btn text-slate-950' : 'holo-glass text-slate-200'
                  }`}
                >
                  {translateShopCategory(cat)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((prod) => {
              const isFav = favorites.includes(prod.id);
              const localized = translateShopProduct(prod.title, prod.description);
              return (
                <div key={prod.id} className="rounded-3xl holo-glass holo-border overflow-hidden flex flex-col">
                  <button
                    type="button"
                    onClick={() => setDetailProduct(prod)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900"
                  >
                    <img
                      src={prod.imageUrl}
                      alt={localized.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </button>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                        <span>{translateShopCategory(prod.category)}</span>
                        <span className="inline-flex items-center gap-1 text-amber-300 tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {prod.rating}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-white">{localized.title}</h3>
                      <p className="mt-1 text-sm font-bold text-cyan-300 tabular-nums">
                        {formatCurrencyIdr(prod.priceIdr)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenSeller(prod.sellerUsername)}
                        className="mt-1 text-xs text-slate-300 hover:text-cyan-200"
                      >
                        {fmt(t.shop.sellerLabel, { username: prod.sellerUsername })}
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(prod)}
                        className="flex-1 min-h-[42px] rounded-xl crystal-btn text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        {t.shop.addBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(prod.id)}
                        aria-label={t.shop.favoriteProductAria}
                        className={`min-h-[42px] min-w-[42px] rounded-xl holo-glass flex items-center justify-center ${
                          isFav ? 'text-pink-400' : 'text-slate-200'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === 'cart' && (
        <div className="rounded-3xl holo-glass holo-border p-5 space-y-4">
          {cart.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-300">{t.shop.cartEmptySimple}</p>
          ) : (
            <>
              {cart.map((c) => {
                const localized = translateShopProduct(c.product.title, c.product.description);
                return (
                  <div key={c.product.id} className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-3">
                      <img src={c.product.imageUrl} alt={localized.title} referrerPolicy="no-referrer" className="w-14 h-14 rounded-xl object-cover" />
                      <div>
                        <p className="text-sm font-semibold text-white">{localized.title}</p>
                        <p className="text-xs text-cyan-200 tabular-nums">
                          {formatCurrencyIdr(c.product.priceIdr)} × {c.qty}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCart((prev) => prev.filter((x) => x.product.id !== c.product.id))}
                      className="text-xs text-rose-300"
                    >
                      {t.common.delete}
                    </button>
                  </div>
                );
              })}
              <div className="flex items-center justify-between pt-2">
                <span className="text-sm text-slate-200">{t.shop.totalSpendLabel}</span>
                <span className="text-lg font-bold text-white tabular-nums">{formatCurrencyIdr(totalCartIdr)}</span>
              </div>
              <button
                type="button"
                onClick={handleCheckout}
                className="w-full min-h-[48px] rounded-xl crystal-btn text-sm font-bold text-slate-950"
              >
                {t.shop.checkoutPendingBtn}
              </button>
            </>
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {products.filter((p) => favorites.includes(p.id)).length === 0 ? (
            <div className="col-span-full rounded-3xl holo-glass p-8 text-center text-sm text-slate-300">
              {t.shop.favoritesEmpty}
            </div>
          ) : (
            products
              .filter((p) => favorites.includes(p.id))
              .map((p) => {
                const localized = translateShopProduct(p.title, p.description);
                return (
                  <div key={p.id} className="rounded-2xl holo-glass p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src={p.imageUrl} alt={localized.title} referrerPolicy="no-referrer" className="w-14 h-14 rounded-xl object-cover" />
                      <div>
                        <p className="text-sm font-semibold text-white">{localized.title}</p>
                        <p className="text-xs text-cyan-300 tabular-nums">{formatCurrencyIdr(p.priceIdr)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      className="min-h-[40px] px-3 rounded-xl crystal-btn text-xs font-bold text-slate-950"
                    >
                      {t.shop.addToCartBtn}
                    </button>
                  </div>
                );
              })
          )}
        </div>
      )}

      {tab === 'orders' && (
        <div className="rounded-3xl holo-glass holo-border p-5 space-y-3">
          {orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-300">{t.shop.ordersEmpty}</p>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="rounded-2xl bg-white/5 p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Package className="w-4 h-4 text-cyan-300" />
                    {fmt(t.shop.orderNumberPrefix, { id: o.id.slice(0, 8) })}
                  </span>
                  <span className="text-xs text-amber-300">
                    {o.status === 'pending_gateway' ? t.shop.orderPendingGateway : t.shop.statusCancelled}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  {o.items
                    .map((i) => `${translateShopProduct(i.title, '').title} (${i.qty})`)
                    .join(', ')}
                </p>
                <p className="text-sm font-bold text-cyan-300 tabular-nums">{formatCurrencyIdr(o.totalIdr)}</p>
              </div>
            ))
          )}
        </div>
      )}

      {detailProduct && (() => {
        const localized = translateShopProduct(detailProduct.title, detailProduct.description);
        return (
          <div className="fixed inset-0 z-50 jivlaw-screen aurora-canvas-dark sm:bg-slate-950/75 sm:backdrop-blur-md flex flex-col sm:items-center sm:justify-center p-0 sm:p-4 overflow-y-auto">
            <div className="w-full min-h-full sm:min-h-0 sm:max-w-md rounded-none sm:rounded-3xl holo-glass sm:holo-border pt-safe pb-safe overflow-hidden text-slate-100 flex flex-col">
              <div className="relative aspect-[4/3]">
                <img src={detailProduct.imageUrl} alt={localized.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setDetailProduct(null)}
                  aria-label={t.common.close}
                  className="absolute top-3 end-3 min-h-[40px] min-w-[40px] rounded-xl holo-glass text-white flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 space-y-3">
                <h3 className="font-display text-xl font-bold text-white">{localized.title}</h3>
                <p className="text-lg font-bold text-cyan-300 tabular-nums">{formatCurrencyIdr(detailProduct.priceIdr)}</p>
                <p className="text-xs text-slate-200 leading-relaxed">{localized.description}</p>
                <p className="text-xs text-slate-300">
                  {fmt(t.shop.stockAvailableSeller, {
                    stock: detailProduct.stock,
                    username: detailProduct.sellerUsername,
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(detailProduct);
                    setDetailProduct(null);
                  }}
                  className="w-full min-h-[46px] rounded-xl crystal-btn text-xs font-bold text-slate-950"
                >
                  {t.shop.addToCartFullBtn}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      </div>
    </div>
  );
};
