export type ProductCategory = 'Earrings' | 'Necklaces' | 'Rings' | 'Bracelets' | 'Pearls';

export type ProductOption = {
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  sku: string;
  price: number;
  selectedOptions: Record<string, string>;
};

export type ProductGalleryImage = {
  src: string;
  alt: string;
  imagePosition: string;
  backgroundSize: string;
};

export type ProductInventoryStatus = 'in_stock' | 'limited' | 'out_of_stock' | 'preorder' | 'review_pending';

export type ProductSourceReviewStatus = 'seed_product' | 'needs_review' | 'approved_import' | 'rejected_import';

export type Product = {
  id: string;
  slug: string;
  title: string;
  category: ProductCategory;
  price: number;
  currency: 'USD';
  image: string;
  imagePosition: string;
  description: string;
  gallery: ProductGalleryImage[];
  badges: string[];
  material: string;
  care: string;
  shippingNote: string;
  returnNote: string;
  inventoryStatus?: ProductInventoryStatus;
  sourceReviewStatus?: ProductSourceReviewStatus;
  materialNotes?: string;
  dimensions?: string;
  closureType?: string;
  stoneType?: string;
  platingType?: string;
  packageIncludes?: string;
  seoTitle?: string;
  seoDescription?: string;
  options: ProductOption[];
  variants: ProductVariant[];
  tags: string[];
};

export type CartLine = {
  productId: string;
  variantId: string;
  sku: string;
  title: string;
  quantity: number;
  unitPrice: number;
  currency: 'USD';
  image: string;
  selectedOptions: Record<string, string>;
};

export type CommerceContractStatus = 'action_required';

export type CommerceEndpoint = {
  method: 'GET' | 'POST' | 'PATCH';
  path: string;
};

export type CommerceContractResult = {
  status: CommerceContractStatus;
  endpoint: string;
  method: CommerceEndpoint['method'];
  message: string;
  canSubmit?: boolean;
};

export type Policy = {
  slug: string;
  title: string;
  summary: string;
  category?: string;
  meta?: string[];
  callout?: string;
  relatedSlugs?: string[];
  sections: Array<{
    heading: string;
    body: string;
    items?: string[];
  }>;
};
