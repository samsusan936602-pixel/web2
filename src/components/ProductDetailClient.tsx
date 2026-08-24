'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Sparkle, Truck } from 'lucide-react';
import { buildCartLine } from '@/lib/catalog';
import { CART_STORAGE_KEY, mergeCartLine } from '@/lib/storefront-commerce.mjs';
import type { CartLine, Product } from '@/lib/types';

type MaterialDisclosure = {
  title: string;
  text: string;
};

type ProductDetailClientProps = {
  product: Product;
  recommendations: Product[];
  materialDisclosures: MaterialDisclosure[];
};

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

function readStoredCartLines(): CartLine[] {
  try {
    const savedCart = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    return Array.isArray(savedCart) ? savedCart : [];
  } catch {
    return [];
  }
}

export default function ProductDetailClient({ product, recommendations, materialDisclosures }: ProductDetailClientProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState(product.variants[0].selectedOptions);
  const [openPanel, setOpenPanel] = useState('shipping');
  const [cartMessage, setCartMessage] = useState('');
  const [showStickyCart, setShowStickyCart] = useState(false);
  const purchaseRef = useRef<HTMLDivElement>(null);

  const selectedVariant = product.variants.find((variant) =>
    Object.entries(selectedOptions).every(([name, value]) => variant.selectedOptions[name] === value)
  ) ?? product.variants[0];
  const activeGalleryImage = product.gallery[activeImage] ?? product.gallery[0];
  const activeGalleryStandalone = isStandaloneProductImage(activeGalleryImage.src);
  const selectableOptions = product.options.filter(
    (option) => /^(size|length)$/i.test(option.name) && option.values.length > 1
  );
  const subtotal = selectedVariant.price * quantity;

  useEffect(() => {
    const node = purchaseRef.current;
    if (!node || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyCart(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0.35 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function selectOption(name: string, value: string) {
    setSelectedOptions((current) => ({ ...current, [name]: value }));
    setCartMessage('');
  }

  function addToCart() {
    const line = buildCartLine(product, selectedVariant.id, quantity);
    const nextCart = mergeCartLine(readStoredCartLines(), line);
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
    setCartMessage(`${quantity} ${product.title} added to cart. Review your order at checkout.`);
  }

  const accordionItems = [
    {
      id: 'shipping',
      title: 'Shipping & returns',
      icon: <Truck size={18} />,
      body: `${product.shippingNote} ${product.returnNote}`
    },
    {
      id: 'material',
      title: 'Material disclosure',
      icon: <ShieldCheck size={18} />,
      body: materialDisclosures
        .filter((item) => product.material.toLowerCase().includes(item.title.split(' ')[0].toLowerCase()))
        .map((item) => item.text)
        .join(' ') || product.material
    },
    {
      id: 'care',
      title: 'Care instructions',
      icon: <RotateCcw size={18} />,
      body: product.care
    }
  ];

  return (
    <section className="pdp-shell">
      <div className="pdp-main-grid">
        <div className="pdp-gallery" aria-label={`${product.title} gallery`}>
          <div
            className={`pdp-gallery-main ${activeGalleryStandalone ? 'standalone' : ''}`}
            role="img"
            aria-label={activeGalleryImage.alt}
            style={
              activeGalleryStandalone
                ? undefined
                : {
                    backgroundImage: `url(${activeGalleryImage.src})`,
                    backgroundPosition: activeGalleryImage.imagePosition,
                    backgroundSize: activeGalleryImage.backgroundSize
                  }
            }
          >
            {activeGalleryStandalone ? <img src={activeGalleryImage.src} alt="" loading="eager" decoding="async" /> : null}
            <span className="pdp-badge">{product.badges[0]}</span>
          </div>
          <div className="pdp-thumbs" aria-label="Choose product image">
            {product.gallery.map((image, index) => {
              const standalone = isStandaloneProductImage(image.src);

              return (
                <button
                  type="button"
                  key={`${image.alt}-${index}`}
                  className={index === activeImage ? 'active' : ''}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show ${image.alt}`}
                >
                  <span
                    className={standalone ? 'standalone' : ''}
                    role="img"
                    aria-label={image.alt}
                    style={
                      standalone
                        ? undefined
                        : {
                            backgroundImage: `url(${image.src})`,
                            backgroundPosition: image.imagePosition,
                            backgroundSize: image.backgroundSize
                          }
                    }
                  >
                    {standalone ? <img src={image.src} alt="" loading="lazy" decoding="async" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pdp-info">
          <div className="pdp-kicker">
            <span>{product.category}</span>
            <span>{selectedVariant.sku}</span>
          </div>
          <h1>{product.title}</h1>
          <p className="pdp-description">{product.description}</p>
          <div className="pdp-price-row">
            <strong>{formatPrice(selectedVariant.price)}</strong>
            <span>Subtotal {formatPrice(subtotal)}</span>
          </div>
          <div className="pdp-badges" aria-label="Product highlights">
            {product.badges.map((badge) => (
              <span key={badge}>{badge}</span>
            ))}
          </div>

          <div className="variant-selector">
            <div className="pdp-material-note">
              <span>Material</span>
              <p>{product.material}</p>
            </div>
            {selectableOptions.map((option) => (
              <fieldset key={option.name}>
                <legend>{option.name}</legend>
                <div>
                  {option.values.map((value) => (
                    <button
                      type="button"
                      key={value}
                      className={selectedOptions[option.name] === value ? 'active' : ''}
                      onClick={() => selectOption(option.name, value)}
                      aria-pressed={selectedOptions[option.name] === value}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="purchase-row" ref={purchaseRef}>
            <div className="quantity-selector" aria-label="Quantity selector">
              <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">
                <Minus size={16} />
              </button>
              <output aria-live="polite">{quantity}</output>
              <button type="button" onClick={() => setQuantity((value) => Math.min(6, value + 1))} aria-label="Increase quantity">
                <Plus size={16} />
              </button>
            </div>
            <button type="button" className="primary pdp-add-button" onClick={addToCart}>
              <ShoppingBag size={18} />
              Add to cart
            </button>
          </div>
          {cartMessage ? <p className="pdp-cart-message">{cartMessage}</p> : null}

          <div className="pdp-promises" aria-label="Store promises">
            <span>
              <Truck size={16} />
              Trackable shipping
            </span>
            <span>
              <RotateCcw size={16} />
              7-day eligible returns
            </span>
            <span>
              <ShieldCheck size={16} />
              Conservative material claims
            </span>
          </div>

          <div className="pdp-accordion">
            {accordionItems.map((item) => (
              <div className="pdp-accordion-item" key={item.id}>
                <button type="button" onClick={() => setOpenPanel((current) => (current === item.id ? '' : item.id))} aria-expanded={openPanel === item.id}>
                  <span>
                    {item.icon}
                    {item.title}
                  </span>
                  <ChevronDown size={17} />
                </button>
                {openPanel === item.id ? <p>{item.body}</p> : null}
              </div>
            ))}
          </div>

          <section className="review-summary" aria-label="Review summary">
            <Sparkle size={20} />
            <div>
              <h2>Reviews are being collected</h2>
              <p>No public rating is shown until verified customer review data is available.</p>
            </div>
          </section>
        </div>
      </div>

      <section className="complete-the-look" aria-label="Complete the look">
        <div>
          <h2>Complete the look</h2>
          <p>Pair with pieces that share the same easy layering language.</p>
        </div>
        <div className="pdp-recommendations">
          {recommendations.map((item) => {
            const standalone = isStandaloneProductImage(item.image);

            return (
              <a href={`/products/${item.slug}`} key={item.id} className="pdp-recommendation">
                <span
                  className={standalone ? 'standalone' : ''}
                  role="img"
                  aria-label={item.title}
                  style={
                    standalone
                      ? undefined
                      : {
                          backgroundImage: `url(${item.image})`,
                          backgroundPosition: item.imagePosition
                        }
                  }
                >
                  {standalone ? <img src={item.image} alt="" loading="lazy" decoding="async" /> : null}
                </span>
                <strong>{item.title}</strong>
                <em>{formatPrice(item.price)}</em>
              </a>
            );
          })}
        </div>
      </section>

      <div className={`sticky-add-to-cart ${showStickyCart ? 'visible' : ''}`} aria-hidden={!showStickyCart}>
        <div>
          <strong>{product.title}</strong>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <button type="button" onClick={addToCart}>
          <ShoppingBag size={17} />
          Add to cart
        </button>
      </div>
    </section>
  );
}
