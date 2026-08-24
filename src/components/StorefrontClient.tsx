'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  CreditCard,
  Heart,
  Mail,
  MapPin,
  Menu,
  Minus,
  Pause,
  Phone,
  Play,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkle,
  Trash2,
  User,
  X
} from 'lucide-react';
import type { CartLine, Product } from '@/lib/types';
import { buildCartLine, products } from '@/lib/catalog';
import { categoryLandings, categoryPath } from '@/lib/categories';
import { materialOptionsFromText } from '@/lib/material-options';
import {
  CART_STORAGE_KEY,
  RECENT_SEARCHES_STORAGE_KEY,
  WISHLIST_STORAGE_KEY,
  buildNewsletterPayload,
  filterProducts,
  mergeCartLine,
  parseFilterState,
  searchProducts,
  serializeFilterState,
  slugify,
  validateNewsletterPayload
} from '@/lib/storefront-commerce.mjs';
import {
  CONTACT_SUBJECTS,
  buildContactPayload,
  validateContactPayload
} from '@/lib/contact-contract.mjs';

const categories = categoryLandings.map((category) => category.label);
const freeShippingThreshold = 75;

const materialFilters = [
  { slug: 'gold-plating', label: 'Gold plating' },
  { slug: 'silver', label: 'Silver tone' },
  { slug: 'stainless-steel', label: 'Stainless steel' },
  { slug: 'pearls', label: 'Pearls' },
  { slug: 'cz', label: 'Cubic zirconia' },
  { slug: 'crystal', label: 'Crystal' },
  { slug: 'enamel', label: 'Enamel' }
];

const priceFilters = [
  { slug: 'under-60', label: 'Under $60' },
  { slug: '60-80', label: '$60-$80' },
  { slug: '80-plus', label: '$80+' }
];

const sortOptions = [
  { slug: 'featured', label: 'Featured' },
  { slug: 'best-sellers', label: 'Best sellers' },
  { slug: 'price-asc', label: 'Price: low to high' },
  { slug: 'price-desc', label: 'Price: high to low' },
  { slug: 'newest', label: 'Newest' }
];

const supportFooterLinks = [
  { label: 'Shipping Policy', href: '/policies/shipping' },
  { label: 'Returns & Exchanges', href: '/policies/returns' },
  { label: 'Customer Care', href: '/policies/customer-care' },
  { label: 'Contact Form', href: '/#contact' }
];

const learnFooterLinks = [
  { label: 'Material Disclosures', href: '/policies/material-disclosures' },
  { label: 'Care Guide', href: '/policies/care-guide' },
  { label: 'Size & Fit', href: '/policies/size-fit' },
  { label: 'About KAYVORA', href: '/policies/about' }
];

const legalFooterLinks = [
  { label: 'Privacy Policy', href: '/policies/privacy' },
  { label: 'Terms of Service', href: '/policies/terms' },
  { label: 'Accessibility Statement', href: '/policies/accessibility' },
  { label: 'California Proposition 65 Notice', href: '/policies/prop-65' },
  { label: 'Do Not Sell/Share My Personal Information', href: '/policies/do-not-sell-share' }
];

const paymentMethods = [
  { label: 'Visa', src: '/images/payment-methods/visa.svg', width: 72, height: 28 },
  { label: 'Mastercard', src: '/images/payment-methods/mastercard.svg', width: 72, height: 28 },
  { label: 'Amex', src: '/images/payment-methods/amex.svg', width: 72, height: 28 },
  { label: 'PayPal', src: '/images/payment-methods/paypal.svg', width: 72, height: 28 },
  { label: 'Apple Pay', src: '/images/payment-methods/apple-pay.svg', width: 72, height: 28 }
];

type FilterState = ReturnType<typeof parseFilterState>;
type ContactFormState = {
  name: string;
  email: string;
  subject: string;
  orderReference: string;
  message: string;
};

const defaultContactForm: ContactFormState = {
  name: '',
  email: '',
  subject: CONTACT_SUBJECTS[0],
  orderReference: '',
  message: ''
};

type VisualAsset = {
  src: string;
  alt: string;
  cropPosition: string;
  aspectRatio: 'square' | 'portrait' | 'landscape';
  role: 'new-in' | 'lookbook';
};

const lookbookAssets: VisualAsset[] = [
  {
    src: '/images/lookbook-contact.png',
    alt: 'Pearl earring styled on ear',
    cropPosition: '0% center',
    aspectRatio: 'portrait',
    role: 'lookbook'
  },
  {
    src: '/images/lookbook-contact.png',
    alt: 'Gold pearl ring styled on hand',
    cropPosition: '25% center',
    aspectRatio: 'portrait',
    role: 'lookbook'
  },
  {
    src: '/images/lookbook-contact.png',
    alt: 'Layered pearl and gold necklaces',
    cropPosition: '50% center',
    aspectRatio: 'portrait',
    role: 'new-in'
  },
  {
    src: '/images/lookbook-contact.png',
    alt: 'Gold bracelet stack with pearls on stone',
    cropPosition: '75% center',
    aspectRatio: 'portrait',
    role: 'new-in'
  },
  {
    src: '/images/lookbook-contact.png',
    alt: 'Pearl necklace flat lay with delicate drop',
    cropPosition: '100% center',
    aspectRatio: 'portrait',
    role: 'new-in'
  }
];

const newInSlides = lookbookAssets.filter((asset) => asset.role === 'new-in');

function formatPrice(value: number) {
  const hasCents = !Number.isInteger(value);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0
  }).format(value);
}

function isStandaloneProductImage(src: string) {
  return !src.includes('products-contact') && !src.includes('lookbook-contact');
}

function ProductImage({ product }: { product: Product }) {
  const standalone = isStandaloneProductImage(product.image);

  return (
    <div
      className={`product-image-frame ${standalone ? 'standalone' : ''}`}
      role="img"
      aria-label={product.title}
      style={
        standalone
          ? undefined
          : {
              backgroundImage: `url(${product.image})`,
              backgroundPosition: product.imagePosition
            }
      }
    >
      {standalone ? <img className="product-photo" src={product.image} alt="" loading="lazy" decoding="async" /> : null}
      <span className="sr-only">{product.title}</span>
    </div>
  );
}

function ProductThumb({ productId, title }: { productId: string; title: string }) {
  const product = products.find((item) => item.id === productId);
  if (!product) return <img src="/images/products-contact.png" alt="" />;
  const standalone = isStandaloneProductImage(product.image);

  return (
    <span
      className={`line-thumb ${standalone ? 'standalone' : ''}`}
      role="img"
      aria-label={title}
      style={
        standalone
          ? undefined
          : { backgroundImage: `url(${product.image})`, backgroundPosition: product.imagePosition }
      }
    >
      {standalone ? <img src={product.image} alt="" loading="lazy" decoding="async" /> : null}
    </span>
  );
}

function VisualFrame({
  asset,
  className = '',
  active = true
}: {
  asset: VisualAsset;
  className?: string;
  active?: boolean;
}) {
  return (
    <span
      className={`visual-frame ${asset.aspectRatio} ${active ? 'active' : ''} ${className}`}
      role="img"
      aria-label={asset.alt}
      style={{
        backgroundImage: `url(${asset.src})`,
        backgroundPosition: asset.cropPosition
      }}
    />
  );
}

function ProductCard({
  product,
  onAdd,
  onToggleWishlist,
  saved
}: {
  product: Product;
  onAdd: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  saved: boolean;
}) {
  const materialOptions = materialOptionsFromText(product.material);

  return (
    <article className="product-card">
      <a href={`/products/${product.slug}`} aria-label={`View ${product.title}`}>
        <ProductImage product={product} />
      </a>
      <div className="product-meta">
        <div>
          <h3>{product.title}</h3>
          <p>{product.description}</p>
        </div>
        <strong>{formatPrice(product.price)}</strong>
      </div>
      <div className="swatches" aria-label={`${product.title} materials`}>
        {materialOptions.map((option) => (
          <span key={option.label} className={`swatch material-${option.kind}`} title={option.label} aria-label={option.label} />
        ))}
      </div>
      <div className="card-actions">
        <button type="button" onClick={() => onAdd(product)}>
          Add to cart
        </button>
        <button
          type="button"
          className={`icon-button wishlist-button ${saved ? 'active' : ''}`}
          aria-label={`${saved ? 'Remove saved' : 'Save'} ${product.title}`}
          aria-pressed={saved}
          onClick={() => onToggleWishlist(product)}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
    </article>
  );
}

function SearchOverlay({
  open,
  query,
  results,
  recentSearches,
  onChange,
  onClose,
  onSubmit,
  onSelectRecent
}: {
  open: boolean;
  query: string;
  results: Product[];
  recentSearches: string[];
  onChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (value: string) => void;
  onSelectRecent: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <section className="search-overlay" role="dialog" aria-modal="true" aria-label="Search KAYVORA">
      <div className="search-panel">
        <div className="drawer-head">
          <div>
            <p>Search</p>
            <h2>Find your next piece</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close search">
            <X size={18} />
          </button>
        </div>
        <form
          className="search-form"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(query);
          }}
        >
          <Search size={19} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Search earrings, pearls, cubic zirconia..."
            aria-label="Search products"
          />
          <button type="submit">Search</button>
        </form>

        {query.trim() ? (
          <div className="search-results" aria-live="polite">
            {results.length === 0 ? (
              <div className="empty-state">
                <strong>No pieces found</strong>
                <span>Try pearls, earrings, gold plating, or cubic zirconia.</span>
              </div>
            ) : (
              results.slice(0, 8).map((product) => (
                <a href={`/products/${product.slug}`} className="search-result" key={product.id} onClick={() => onSubmit(query)}>
                  <ProductThumb productId={product.id} title={product.title} />
                  <span>
                    <strong>{product.title}</strong>
                    <em>{product.category} · {product.material}</em>
                  </span>
                  <b>{formatPrice(product.price)}</b>
                </a>
              ))
            )}
          </div>
        ) : (
          <div className="recent-searches">
            <span>Recent searches</span>
            {recentSearches.length === 0 ? (
              <p>No recent searches yet.</p>
            ) : (
              <div>
                {recentSearches.map((item) => (
                  <button type="button" key={item} onClick={() => onSelectRecent(item)}>
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function FilterDrawer({
  open,
  state,
  styleTags,
  resultCount,
  onClose,
  onChange,
  onApply,
  onClear
}: {
  open: boolean;
  state: FilterState;
  styleTags: string[];
  resultCount: number;
  onClose: () => void;
  onChange: (state: FilterState) => void;
  onApply: () => void;
  onClear: () => void;
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <aside className="filter-drawer open" role="dialog" aria-modal="true" aria-label="Filter products">
      <div className="drawer-head">
        <div>
          <p>Filter</p>
          <h2>Refine the edit</h2>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close filters">
          <X size={18} />
        </button>
      </div>

      <div className="filter-group">
        <span>Category</span>
        <div className="choice-grid">
          {categories.slice(0, 5).map((category) => {
            const slug = slugify(category);
            return (
              <button
                type="button"
                key={category}
                className={state.category === slug ? 'active' : ''}
                aria-label={`Filter category ${category}`}
                onClick={() => onChange({ ...state, category: state.category === slug ? '' : slug })}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="filter-group">
        <span>Material</span>
        <div className="choice-grid">
          {materialFilters.map((material) => (
            <button
              type="button"
              key={material.slug}
              className={state.material === material.slug ? 'active' : ''}
              aria-label={`Filter material ${material.label}`}
              onClick={() => onChange({ ...state, material: state.material === material.slug ? '' : material.slug })}
            >
              {material.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <span>Price</span>
        <div className="choice-grid">
          {priceFilters.map((price) => (
            <button
              type="button"
              key={price.slug}
              className={state.price === price.slug ? 'active' : ''}
              onClick={() => onChange({ ...state, price: state.price === price.slug ? '' : price.slug })}
            >
              {price.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <span>Style</span>
        <div className="choice-grid">
          {styleTags.map((tag) => {
            const slug = slugify(tag);
            return (
              <button
                type="button"
                key={tag}
                className={state.tag === slug ? 'active' : ''}
                aria-label={`Filter style ${tag}`}
                onClick={() => onChange({ ...state, tag: state.tag === slug ? '' : slug })}
              >
                {tag.replace(/-/g, ' ')}
              </button>
            );
          })}
        </div>
      </div>

      <label className="sort-field">
        <span>Sort</span>
        <select value={state.sort} onChange={(event) => onChange({ ...state, sort: event.target.value })}>
          {sortOptions.map((option) => (
            <option value={option.slug} key={option.slug}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="drawer-actions">
        <button type="button" onClick={onClear}>
          Clear
        </button>
        <button type="button" className="primary" onClick={onApply}>
          Show {resultCount} pieces
        </button>
      </div>
    </aside>
  );
}

function CartDrawer({
  open,
  lines,
  recommendedProducts,
  onClose,
  onAdd,
  onRemove,
  onUpdateQuantity
}: {
  open: boolean;
  lines: CartLine[];
  recommendedProducts: Product[];
  onClose: () => void;
  onAdd: (product: Product) => void;
  onRemove: (variantId: string) => void;
  onUpdateQuantity: (variantId: string, quantity: number) => void;
}) {
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const remainingForShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <aside className={`cart-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="cart-head">
        <div>
          <p>Shopping cart</p>
          <h2>Your KAYVORA stack</h2>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close cart">
          <X size={18} />
        </button>
      </div>
      <div className="shipping-progress">
        <span>
          {remainingForShipping > 0
            ? `${formatPrice(remainingForShipping)} until the free-shipping threshold`
            : 'Free-shipping threshold reached'}
        </span>
        <div>
          <i style={{ width: `${freeShippingProgress}%` }} />
        </div>
      </div>
      <div className="cart-lines">
        {lines.length === 0 ? (
          <p className="empty-cart">Your cart is ready for a first piece.</p>
        ) : (
          lines.map((line) => (
            <div className="cart-line" key={line.variantId}>
              <ProductThumb productId={line.productId} title={line.title} />
              <div>
                <strong>{line.title}</strong>
                <span>{Object.entries(line.selectedOptions).map(([name, value]) => `${name}: ${value}`).join(' · ')}</span>
                <span>{formatPrice(line.unitPrice)}</span>
                <div className="quantity-mini" aria-label={`Quantity for ${line.title}`}>
                  <button type="button" onClick={() => onUpdateQuantity(line.variantId, line.quantity - 1)} aria-label={`Decrease ${line.title}`}>
                    <Minus size={14} />
                  </button>
                  <output>{line.quantity}</output>
                  <button type="button" onClick={() => onUpdateQuantity(line.variantId, line.quantity + 1)} aria-label={`Increase ${line.title}`}>
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <button type="button" className="remove-line" onClick={() => onRemove(line.variantId)} aria-label={`Remove ${line.title}`}>
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="cart-recommendations">
        <span>Complete the stack</span>
        {recommendedProducts.map((product) => (
          <button type="button" key={product.id} onClick={() => onAdd(product)}>
            <ProductThumb productId={product.id} title={product.title} />
            <strong>{product.title}</strong>
            <em>{formatPrice(product.price)}</em>
          </button>
        ))}
      </div>

      <div className="cart-total">
        <span>Subtotal</span>
        <strong>{formatPrice(subtotal)}</strong>
      </div>
      <a href="/checkout" className="primary wide">
        Continue to checkout
      </a>
      <p className="cart-note">Review shipping, payment, and order details before submitting checkout.</p>
    </aside>
  );
}

export default function StorefrontClient() {
  const defaultFilterState = useMemo(() => parseFilterState(new URLSearchParams('category=earrings')), []);
  const [filterState, setFilterState] = useState<FilterState>(defaultFilterState);
  const [draftFilterState, setDraftFilterState] = useState<FilterState>(defaultFilterState);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerSolid, setHeaderSolid] = useState(false);
  const [motionReady, setMotionReady] = useState(false);
  const [newInIndex, setNewInIndex] = useState(0);
  const [newInPaused, setNewInPaused] = useState(false);
  const [lookbookPlaying, setLookbookPlaying] = useState(true);
  const [lookbookHoverPaused, setLookbookHoverPaused] = useState(false);
  const [lookbookIndex, setLookbookIndex] = useState(0);
  const [cartLines, setCartLines] = useState<CartLine[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [storageReady, setStorageReady] = useState(false);
  const [newsletter, setNewsletter] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [contactForm, setContactForm] = useState<ContactFormState>(defaultContactForm);
  const [contactMessage, setContactMessage] = useState('');
  const [contactState, setContactState] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');

  const styleTags = useMemo(
    () => Array.from(new Set(products.flatMap((product) => product.tags).filter((tag) => tag !== 'catalog-edit'))).sort(),
    []
  );
  const filteredProducts = useMemo(() => filterProducts(products, filterState), [filterState]);
  const draftResultCount = useMemo(() => filterProducts(products, draftFilterState).length, [draftFilterState]);
  const searchResults = useMemo(() => searchProducts(products, searchQuery), [searchQuery]);
  const selectedTab = filterState.tag === 'best-sellers' || filterState.sort === 'best-sellers'
    ? 'Best Sellers'
    : categories.find((category) => slugify(category) === filterState.category) ?? '';
  const cartSubtotal = cartLines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const recommendedProducts = useMemo(() => {
    const cartProductIds = new Set(cartLines.map((line) => line.productId));
    return products.filter((product) => !cartProductIds.has(product.id)).slice(0, 3);
  }, [cartLines]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextState = params.toString() ? parseFilterState(params) : defaultFilterState;
    setFilterState(nextState);
    setDraftFilterState(nextState);

    try {
      const savedCart = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
      const savedWishlist = JSON.parse(window.localStorage.getItem(WISHLIST_STORAGE_KEY) || '[]');
      const savedRecent = JSON.parse(window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY) || '[]');
      if (Array.isArray(savedCart)) setCartLines(savedCart);
      if (Array.isArray(savedWishlist)) setWishlistIds(new Set(savedWishlist.filter((item) => typeof item === 'string')));
      if (Array.isArray(savedRecent)) setRecentSearches(savedRecent.filter((item) => typeof item === 'string').slice(0, 5));
    } catch {
      setCartLines([]);
      setWishlistIds(new Set());
      setRecentSearches([]);
    } finally {
      setStorageReady(true);
    }
  }, [defaultFilterState]);

  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartLines));
  }, [cartLines, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(Array.from(wishlistIds)));
  }, [wishlistIds, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(recentSearches));
  }, [recentSearches, storageReady]);

  useEffect(() => {
    const updateHeader = () => setHeaderSolid(window.scrollY > 120);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMotionReady(!reducedMotion);
    if (reducedMotion) {
      setLookbookPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!motionReady || newInPaused) return undefined;
    const interval = window.setInterval(() => {
      setNewInIndex((index) => (index + 1) % newInSlides.length);
    }, 4600);
    return () => window.clearInterval(interval);
  }, [motionReady, newInPaused]);

  useEffect(() => {
    if (!motionReady || !lookbookPlaying || lookbookHoverPaused) return undefined;
    const interval = window.setInterval(() => {
      setLookbookIndex((index) => (index + 1) % lookbookAssets.length);
    }, 2600);
    return () => window.clearInterval(interval);
  }, [motionReady, lookbookPlaying, lookbookHoverPaused]);

  function persistRecentSearch(value: string) {
    const query = value.trim();
    if (!query) return;
    setRecentSearches((current) => [query, ...current.filter((item) => item.toLowerCase() !== query.toLowerCase())].slice(0, 5));
  }

  function updateUrlState(state: FilterState) {
    const params = serializeFilterState(state);
    const query = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
  }

  function applyFilterState(state: FilterState) {
    setFilterState(state);
    setDraftFilterState(state);
    updateUrlState(state);
  }

  function selectCategory(category: string) {
    if (category === 'Best Sellers') {
      applyFilterState({ ...filterState, category: '', tag: 'best-sellers', sort: 'best-sellers' });
      return;
    }
    applyFilterState({ ...filterState, category: slugify(category), tag: filterState.tag === 'best-sellers' ? '' : filterState.tag });
  }

  function addProduct(product: Product, quantity = 1) {
    const line = buildCartLine(product, product.variants[0].id, quantity);
    setCartLines((current) => mergeCartLine(current, line));
    setCartOpen(true);
  }

  function updateLineQuantity(variantId: string, quantity: number) {
    setCartLines((current) => {
      if (quantity < 1) return current.filter((line) => line.variantId !== variantId);
      return current.map((line) => (line.variantId === variantId ? { ...line, quantity: Math.min(9, quantity) } : line));
    });
  }

  function removeLine(variantId: string) {
    setCartLines((current) => current.filter((line) => line.variantId !== variantId));
  }

  function toggleWishlist(product: Product) {
    setWishlistIds((current) => {
      const next = new Set(current);
      if (next.has(product.id)) {
        next.delete(product.id);
      } else {
        next.add(product.id);
      }
      return next;
    });
  }

  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const localValidation = validateNewsletterPayload(buildNewsletterPayload(newsletter));
    if (!localValidation.ok) {
      setNewsletterState('error');
      setNewsletterMessage(localValidation.message);
      return;
    }

    setNewsletterState('loading');
    setNewsletterMessage('');

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildNewsletterPayload(newsletter))
      });
      const result = await response.json();
      setNewsletterState(result.ok ? 'success' : 'error');
      setNewsletterMessage(result.message || (result.ok ? 'Signup request accepted.' : 'Enter a valid email address.'));
      if (result.ok) setNewsletter('');
    } catch {
      setNewsletterState('error');
      setNewsletterMessage('Signup is temporarily unavailable. Please try again later.');
    }
  }

  function updateContactField(field: keyof ContactFormState, value: string) {
    setContactForm((current) => ({ ...current, [field]: value }));
    if (contactState !== 'loading') {
      setContactState('idle');
      setContactMessage('');
    }
  }

  async function submitContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = buildContactPayload(contactForm);
    const localValidation = validateContactPayload(payload);
    if (!localValidation.ok) {
      setContactState('error');
      setContactMessage(localValidation.message);
      return;
    }

    setContactState('loading');
    setContactMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      setContactState(result.ok ? 'success' : 'error');
      setContactMessage(result.message || (result.ok ? 'Customer care received your message.' : 'Message could not be sent.'));
      if (result.ok) setContactForm(defaultContactForm);
    } catch {
      setContactState('error');
      setContactMessage('Customer care is temporarily unavailable. Please email support instead.');
    }
  }

  return (
    <>
      <header className={`site-header ${headerSolid || menuOpen || searchOpen || filterOpen ? 'solid' : ''}`}>
        <a className="brand" href="/" aria-label="KAYVORA home">
          KAYVORA <Sparkle size={18} />
        </a>
        <nav className={`primary-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary product categories">
          {categoryLandings.map((category) => (
            <a
              key={category.slug}
              href={categoryPath(category.slug)}
              aria-label={`Shop ${category.label}`}
              aria-current={selectedTab === category.label ? 'page' : undefined}
              className={selectedTab === category.label ? 'active' : ''}
              onClick={() => {
                setMenuOpen(false);
              }}
            >
              {category.label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="ghost-icon" aria-label="Search" onClick={() => setSearchOpen(true)}>
            <Search size={19} />
            <span>Search</span>
          </button>
          <a href="/account" className="ghost-icon" aria-label="Account">
            <User size={19} />
            <span>Account</span>
          </a>
          <button type="button" className="bag-button" onClick={() => setCartOpen(true)} aria-label="Open cart">
            <ShoppingBag size={19} />
            <span>{cartLines.reduce((sum, line) => sum + line.quantity, 0)}</span>
          </button>
          <button type="button" className="menu-button" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle menu">
            <Menu size={20} />
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <img className="hero-image" src="/images/hero-jewelry.png" alt="KAYVORA layered jewelry worn with pearl earrings and stacking rings" />
          <div className="hero-content">
            <h1>KAYVORA</h1>
            <p>Lightweight luxury for every day. Gold-plated stainless steel, pearls & cubic zirconia.</p>
            <div className="hero-actions">
              <a className="primary" href="#shop">
                Shop the edit <ChevronRight size={18} />
              </a>
              <a className="secondary" href="#shop">
                Shop earrings
              </a>
            </div>
            <div className="trust-points" aria-label="Store promises">
              <span>Water-conscious care</span>
              <span>Everyday luxury</span>
              <span>Layer your way</span>
            </div>
          </div>
          <a className="scroll-cue" href="#collections" aria-label="Scroll to collections">
            <ChevronDown size={20} />
          </a>
        </section>

        <section className="collection-band" id="collections">
          <div className="collection-copy">
            <span>New in</span>
            <h2>Summer Light</h2>
          </div>
          <div
            className="new-in-rotator"
            onMouseEnter={() => setNewInPaused(true)}
            onMouseLeave={() => setNewInPaused(false)}
            onFocus={() => setNewInPaused(true)}
            onBlur={() => setNewInPaused(false)}
          >
            {newInSlides.map((asset, index) => (
              <VisualFrame
                key={asset.alt}
                asset={asset}
                className="new-in-slide"
                active={index === newInIndex}
              />
            ))}
            <div className="slide-dots" aria-label="Summer Light image rotation">
              {newInSlides.map((asset, index) => (
                <button
                  type="button"
                  key={asset.alt}
                  className={index === newInIndex ? 'active' : ''}
                  aria-label={`Show ${asset.alt}`}
                  onClick={() => setNewInIndex(index)}
                />
              ))}
            </div>
          </div>
          <a href="#lookbook">
            Shop the lookbook <ChevronRight size={18} />
          </a>
        </section>

        <section className="lookbook" id="lookbook">
          <div className="section-head">
            <span>KAYVORA Lookbook</span>
            <button type="button" onClick={() => setLookbookPlaying((value) => !value)}>
              {lookbookPlaying ? <Pause size={16} /> : <Play size={16} />}
              {lookbookPlaying ? 'Pause lookbook' : 'Play lookbook'}
            </button>
          </div>
          <div className="lookbook-viewport" onMouseEnter={() => setLookbookHoverPaused(true)} onMouseLeave={() => setLookbookHoverPaused(false)}>
            <div className="lookbook-rail">
              {lookbookAssets.map((asset, index) => (
                <button
                  type="button"
                  className={`lookbook-item ${index === lookbookIndex ? 'active' : ''}`}
                  key={asset.alt}
                  onClick={() => setLookbookIndex(index)}
                >
                  <VisualFrame asset={asset} />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="shop-section" id="shop">
          <div className="tabs" role="tablist" aria-label="Shop categories">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                role="tab"
                aria-selected={selectedTab === category}
                className={selectedTab === category ? 'active' : ''}
                onClick={() => selectCategory(category)}
              >
                {category}
              </button>
            ))}
            <button type="button" className="filter-button" onClick={() => {
              setDraftFilterState(filterState);
              setFilterOpen(true);
            }}>
              Filter <SlidersHorizontal size={16} />
            </button>
          </div>
          <div className="result-summary">
            <span>{filteredProducts.length} pieces</span>
            <button type="button" onClick={() => {
              const state = defaultFilterState;
              applyFilterState(state);
            }}>
              Reset edit
            </button>
          </div>
          <div className="product-grid">
            {filteredProducts.length === 0 ? (
              <div className="empty-grid">
                <strong>No pieces match these filters.</strong>
                <span>Try clearing one filter or choosing another material.</span>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={addProduct}
                  onToggleWishlist={toggleWishlist}
                  saved={wishlistIds.has(product.id)}
                />
              ))
            )}
          </div>
        </section>

        <section className="newsletter" id="reviews">
          <Sparkle size={42} />
          <div>
            <h2>Join the KAYVORA Circle</h2>
            <p>Be the first to know about new arrivals, styling tips, and exclusive offers.</p>
          </div>
          <form onSubmit={subscribe}>
            <input
              suppressHydrationWarning
              value={newsletter}
              onChange={(event) => {
                setNewsletter(event.target.value);
                if (newsletterState !== 'loading') {
                  setNewsletterState('idle');
                  setNewsletterMessage('');
                }
              }}
              placeholder="Email address"
              aria-label="Email address"
              disabled={newsletterState === 'loading'}
            />
            <button type="submit" disabled={newsletterState === 'loading'}>
              {newsletterState === 'loading' ? 'Submitting' : 'Subscribe'}
            </button>
            {newsletterState === 'error' ? <span className="form-message">{newsletterMessage || 'Enter a valid email.'}</span> : null}
            {newsletterState === 'success' ? <span className="form-message success">{newsletterMessage}</span> : null}
          </form>
        </section>

        <section className="contact-panel" id="contact">
          <div className="contact-copy">
            <Mail size={32} />
            <span>Customer Care</span>
            <h2>Contact Customer Care</h2>
            <p>
              Product questions, sizing help, order support, returns, and privacy requests route through the
              KAYVORA support desk.
            </p>
            <a href="#contact">Use the contact form</a>
          </div>
          <form className="contact-form" onSubmit={submitContact}>
            <label>
              Name
              <input
                value={contactForm.name}
                onChange={(event) => updateContactField('name', event.target.value)}
                autoComplete="name"
              />
            </label>
            <label>
              Email
              <input
                value={contactForm.email}
                onChange={(event) => updateContactField('email', event.target.value)}
                type="email"
                autoComplete="email"
                required
              />
            </label>
            <label>
              Topic
              <select
                value={contactForm.subject}
                onChange={(event) => updateContactField('subject', event.target.value)}
              >
                {CONTACT_SUBJECTS.map((subject) => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </label>
            <label>
              Order or reference
              <input
                value={contactForm.orderReference}
                onChange={(event) => updateContactField('orderReference', event.target.value)}
                autoComplete="off"
              />
            </label>
            <label className="wide">
              Message
              <textarea
                value={contactForm.message}
                onChange={(event) => updateContactField('message', event.target.value)}
                rows={5}
                required
              />
            </label>
            <button type="submit" disabled={contactState === 'loading'}>
              {contactState === 'loading' ? 'Sending' : 'Send message'}
            </button>
            {contactState === 'error' ? <span className="form-message">{contactMessage}</span> : null}
            {contactState === 'success' ? <span className="form-message success">{contactMessage}</span> : null}
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <strong>KAYVORA</strong>
          <p>Lightweight luxury for every day. Layer your story.</p>
        </div>
        <div className="footer-cols">
          <div>
            <h3>Shop</h3>
            {categoryLandings.map((category) => (
              <a
                key={category.slug}
                href={categoryPath(category.slug)}
              >
                {category.label}
              </a>
            ))}
          </div>
          <div>
            <h3>Support</h3>
            {supportFooterLinks.map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
          <div>
            <h3>Learn / Materials</h3>
            {learnFooterLinks.map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
          <div>
            <h3>Legal / Compliance</h3>
            {legalFooterLinks.map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <address className="footer-contact" aria-label="KAYVORA contact information">
          <div className="footer-contact-intro">
            <span>KAYVORA DBA</span>
            <strong>Contact</strong>
          </div>
          <a href="mailto:support@orscmakeyon.com">
            <Mail size={18} aria-hidden="true" />
            <span>
              <small>Email</small>
              support@orscmakeyon.com
            </span>
          </a>
          <a href="tel:+18602135468">
            <Phone size={18} aria-hidden="true" />
            <span>
              <small>Phone</small>
              860-213-5468
            </span>
          </a>
          <div className="footer-contact-address">
            <MapPin size={18} aria-hidden="true" />
            <span>
              <small>DBA address</small>
              1800 Wazee St STE 301, Denver, Colorado 80202
            </span>
          </div>
        </address>
        <div className="payment-methods" aria-label="Payment Methods">
          <div>
            <CreditCard size={18} />
            <h3>Payment Methods</h3>
            <p>Secure payment options connect when checkout services go live.</p>
          </div>
          <div className="payment-chips">
            {paymentMethods.map((method) => (
              <span key={method.label} className="payment-logo-frame">
                <img src={method.src} alt={method.label} width={method.width} height={method.height} loading="lazy" decoding="async" />
              </span>
            ))}
          </div>
        </div>
        <div className="legal-row">
          <span>&copy; 2026 KAYVORA. All rights reserved.</span>
          <span>No marketplace source links are displayed on public product pages.</span>
        </div>
      </footer>

      <SearchOverlay
        open={searchOpen}
        query={searchQuery}
        results={searchResults}
        recentSearches={recentSearches}
        onChange={setSearchQuery}
        onClose={() => setSearchOpen(false)}
        onSubmit={(value) => persistRecentSearch(value)}
        onSelectRecent={(value) => {
          setSearchQuery(value);
          persistRecentSearch(value);
        }}
      />
      <FilterDrawer
        open={filterOpen}
        state={draftFilterState}
        styleTags={styleTags}
        resultCount={draftResultCount}
        onClose={() => setFilterOpen(false)}
        onChange={setDraftFilterState}
        onClear={() => setDraftFilterState(defaultFilterState)}
        onApply={() => {
          applyFilterState(draftFilterState);
          setFilterOpen(false);
        }}
      />
      <CartDrawer
        open={cartOpen}
        lines={cartLines}
        recommendedProducts={recommendedProducts}
        onClose={() => setCartOpen(false)}
        onAdd={addProduct}
        onRemove={removeLine}
        onUpdateQuantity={updateLineQuantity}
      />
      {cartOpen || searchOpen || filterOpen ? (
        <button
          type="button"
          className="scrim"
          onClick={() => {
            setCartOpen(false);
            setSearchOpen(false);
            setFilterOpen(false);
          }}
          aria-label="Close overlay"
        />
      ) : null}
    </>
  );
}
