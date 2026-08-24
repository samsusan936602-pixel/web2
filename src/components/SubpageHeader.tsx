import { Search, ShoppingBag, Sparkle, User } from 'lucide-react';
import { categoryLandings, categoryPath } from '@/lib/categories';

type SubpageHeaderProps = {
  activeCategory?: string;
};

export default function SubpageHeader({ activeCategory }: SubpageHeaderProps) {
  return (
    <header className="subpage-header">
      <a className="subpage-brand" href="/" aria-label="KAYVORA home">
        <span>KAYVORA</span>
        <Sparkle size={16} aria-hidden="true" />
      </a>

      <nav className="subpage-nav" aria-label="Primary product categories">
        {categoryLandings.map((category) => {
          const active = activeCategory === category.slug || activeCategory === category.productCategory;
          return (
            <a key={category.slug} href={categoryPath(category.slug)} className={active ? 'active' : undefined}>
              {category.label}
            </a>
          );
        })}
      </nav>

      <div className="subpage-actions" aria-label="Storefront actions">
        <a className="subpage-action" href="/#shop" aria-label="Search KAYVORA">
          <Search size={18} aria-hidden="true" />
        </a>
        <a className="subpage-action" href="/account" aria-label="Account">
          <User size={18} aria-hidden="true" />
        </a>
        <a className="subpage-action" href="/checkout" aria-label="Checkout">
          <ShoppingBag size={18} aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
