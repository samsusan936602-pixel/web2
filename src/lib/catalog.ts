import type { CartLine, Policy, Product } from './types';
import importedProductsJson from '../../data/storefront/imported-products.json';

export const PREMIUM_PRICE_LIFT_USD = 35;
export const PROMOTIONAL_PRICE_OVERRIDES_USD: Record<string, number> = {
  'kayvora-rhodium-aqua-blue-petite-royal-oval-earrings-024': 6.99
};

function buildProductGallery(title: string, imagePosition: string, lookbookPosition: string) {
  return [
    {
      src: '/images/products-contact.png',
      alt: `${title} product view`,
      imagePosition,
      backgroundSize: '300% 200%'
    },
    {
      src: '/images/lookbook-contact.png',
      alt: `${title} styled on model`,
      imagePosition: lookbookPosition,
      backgroundSize: '500% 100%'
    },
    {
      src: '/images/products-contact.png',
      alt: `${title} material detail`,
      imagePosition,
      backgroundSize: '300% 200%'
    }
  ];
}

export const seedProducts: Product[] = [
  {
    id: 'pearl-drop-huggies',
    slug: 'pearl-drop-huggies',
    title: 'Pearl Drop Huggies',
    category: 'Earrings',
    price: 52,
    currency: 'USD',
    image: '/images/products-contact.png',
    imagePosition: '0% 0%',
    description: 'A softly polished huggie with a pearl drop made for everyday styling, gifting, and low-effort layering.',
    gallery: buildProductGallery('Pearl Drop Huggies', '0% 0%', '0% center'),
    badges: ['Best seller', 'Gift ready', 'Pearl detail'],
    material: 'Gold-plated stainless steel, cultured freshwater pearls',
    care: 'Wipe dry after wear and store away from perfume, chlorine, and salt water.',
    shippingNote: 'Prepared for trackable shipping after order confirmation.',
    returnNote: 'Eligible unworn items may be returned within 7 days with original packaging.',
    options: [{ name: 'Metal tone', values: ['Gold', 'Silver'] }],
    variants: [
      { id: 'var-pearl-huggies-gold', sku: 'MS-ER-PDH-GD', price: 52, selectedOptions: { 'Metal tone': 'Gold' } },
      { id: 'var-pearl-huggies-silver', sku: 'MS-ER-PDH-SV', price: 52, selectedOptions: { 'Metal tone': 'Silver' } }
    ],
    tags: ['new', 'pearls', 'best-sellers']
  },
  {
    id: 'starburst-studs',
    slug: 'starburst-studs',
    title: 'Starburst CZ Studs',
    category: 'Earrings',
    price: 38,
    currency: 'USD',
    image: '/images/products-contact.png',
    imagePosition: '50% 0%',
    description: 'Low-profile sparkle with a starburst setting that reads polished for workdays and evening plans.',
    gallery: buildProductGallery('Starburst CZ Studs', '50% 0%', '25% center'),
    badges: ['Best seller', 'Everyday sparkle', 'CZ detail'],
    material: 'Gold-plated stainless steel, cubic zirconia',
    care: 'Keep dry and polish with a soft cloth after wear.',
    shippingNote: 'Prepared for trackable shipping after order confirmation.',
    returnNote: 'Eligible unworn items may be returned within 7 days with original packaging.',
    options: [{ name: 'Metal tone', values: ['Gold'] }],
    variants: [{ id: 'var-starburst-gold', sku: 'MS-ER-SBS-GD', price: 38, selectedOptions: { 'Metal tone': 'Gold' } }],
    tags: ['everyday', 'best-sellers']
  },
  {
    id: 'twist-mini-hoops',
    slug: 'twist-mini-hoops',
    title: 'Twist Mini Hoops',
    category: 'Earrings',
    price: 44,
    currency: 'USD',
    image: '/images/products-contact.png',
    imagePosition: '100% 0%',
    description: 'A compact twisted hoop with enough texture to stand alone and enough restraint to layer easily.',
    gallery: buildProductGallery('Twist Mini Hoops', '100% 0%', '50% center'),
    badges: ['Best seller', 'Minimal profile', 'Textured finish'],
    material: 'Gold-plated stainless steel',
    care: 'Remove before showering and store in the pouch between wears.',
    shippingNote: 'Prepared for trackable shipping after order confirmation.',
    returnNote: 'Eligible unworn items may be returned within 7 days with original packaging.',
    options: [{ name: 'Metal tone', values: ['Gold'] }],
    variants: [{ id: 'var-twist-hoops-gold', sku: 'MS-ER-TMH-GD', price: 44, selectedOptions: { 'Metal tone': 'Gold' } }],
    tags: ['minimal', 'best-sellers']
  },
  {
    id: 'bezel-cz-studs',
    slug: 'bezel-cz-studs',
    title: 'Bezel CZ Studs',
    category: 'Earrings',
    price: 34,
    currency: 'USD',
    image: '/images/products-contact.png',
    imagePosition: '0% 100%',
    description: 'A clean bezel-set cubic zirconia stud for simple shine without a high-profile setting.',
    gallery: buildProductGallery('Bezel CZ Studs', '0% 100%', '75% center'),
    badges: ['Best seller', 'Low profile', 'CZ detail'],
    material: 'Gold-plated stainless steel, cubic zirconia',
    care: 'Clean with a dry microfiber cloth; avoid abrasive cleaners.',
    shippingNote: 'Prepared for trackable shipping after order confirmation.',
    returnNote: 'Eligible unworn items may be returned within 7 days with original packaging.',
    options: [{ name: 'Metal tone', values: ['Gold', 'Silver'] }],
    variants: [
      { id: 'var-bezel-gold', sku: 'MS-ER-BCZ-GD', price: 34, selectedOptions: { 'Metal tone': 'Gold' } },
      { id: 'var-bezel-silver', sku: 'MS-ER-BCZ-SV', price: 34, selectedOptions: { 'Metal tone': 'Silver' } }
    ],
    tags: ['best-sellers']
  },
  {
    id: 'link-drop-earrings',
    slug: 'link-drop-earrings',
    title: 'Link Drop Earrings',
    category: 'Earrings',
    price: 46,
    currency: 'USD',
    image: '/images/products-contact.png',
    imagePosition: '50% 100%',
    description: 'A light-catching drop earring with linked movement for dressier moments and simple hair-up days.',
    gallery: buildProductGallery('Link Drop Earrings', '50% 100%', '100% center'),
    badges: ['Best seller', 'Light movement', 'CZ detail'],
    material: 'Gold-plated stainless steel, cubic zirconia',
    care: 'Store flat to protect the link finish and stone setting.',
    shippingNote: 'Prepared for trackable shipping after order confirmation.',
    returnNote: 'Eligible unworn items may be returned within 7 days with original packaging.',
    options: [{ name: 'Metal tone', values: ['Gold'] }],
    variants: [{ id: 'var-link-drop-gold', sku: 'MS-ER-LDE-GD', price: 46, selectedOptions: { 'Metal tone': 'Gold' } }],
    tags: ['party', 'best-sellers']
  },
  {
    id: 'petite-paperclip-chain',
    slug: 'petite-paperclip-chain',
    title: 'Petite Paperclip Chain',
    category: 'Necklaces',
    price: 44,
    currency: 'USD',
    image: '/images/products-contact.png',
    imagePosition: '100% 100%',
    description: 'A petite paperclip chain designed for neckline layering, solo wear, and easy gift styling.',
    gallery: buildProductGallery('Petite Paperclip Chain', '100% 100%', '50% center'),
    badges: ['Best seller', 'Layering piece', 'Gift ready'],
    material: 'Gold-plated stainless steel',
    care: 'Fasten clasp before storing to reduce tangling.',
    shippingNote: 'Prepared for trackable shipping after order confirmation.',
    returnNote: 'Eligible unworn items may be returned within 7 days with original packaging.',
    options: [{ name: 'Length', values: ['16 in', '18 in'] }],
    variants: [
      { id: 'var-paperclip-16', sku: 'MS-NK-PPC-16', price: 44, selectedOptions: { Length: '16 in' } },
      { id: 'var-paperclip-18', sku: 'MS-NK-PPC-18', price: 48, selectedOptions: { Length: '18 in' } }
    ],
    tags: ['layering', 'best-sellers']
  }
];

function applyPremiumPricing(product: Product): Product {
  const promotionalPrice = PROMOTIONAL_PRICE_OVERRIDES_USD[product.id];
  if (typeof promotionalPrice === 'number') {
    return {
      ...product,
      price: promotionalPrice,
      variants: product.variants.map((variant) => ({
        ...variant,
        price: promotionalPrice
      }))
    };
  }

  return {
    ...product,
    price: product.price + PREMIUM_PRICE_LIFT_USD,
    variants: product.variants.map((variant) => ({
      ...variant,
      price: variant.price + PREMIUM_PRICE_LIFT_USD
    }))
  };
}

export const importedProducts = (importedProductsJson as Product[]).map(applyPremiumPricing);

export const products: Product[] = [...seedProducts.map(applyPremiumPricing), ...importedProducts];

export const materialDisclosures = [
  {
    title: 'Gold-Plated Stainless Steel',
    text: 'A stainless steel base finished with a gold-tone plating. Plating can naturally soften with friction, moisture, and time.'
  },
  {
    title: 'Cubic Zirconia',
    text: 'Used for everyday sparkle. We do not describe cubic zirconia as diamond, natural diamond, or precious stone.'
  },
  {
    title: 'Cultured Freshwater Pearls',
    text: 'Pearls vary naturally in shape, size, and surface. Keep them away from chemicals and prolonged moisture.'
  },
  {
    title: 'Nickel-Conscious Materials',
    text: 'We design with nickel-conscious materials where possible, but individual sensitivities vary and no medical guarantee is made.'
  },
  {
    title: 'Care & Longevity',
    text: 'Remove before bathing, swimming, exercising, or applying fragrance. Store dry in the included pouch.'
  }
];

export const policies: Policy[] = [
  {
    slug: 'shipping',
    title: 'Shipping Policy',
    summary: 'Clear shipping expectations for order processing, shipping rates, carrier transit, address changes, and delayed packages.',
    category: 'Support',
    meta: ['Shipping date clarity', 'Delay notices', 'Address review before packing'],
    callout: 'Shipping estimates are provided at checkout and in order communications. Delivery timing can change because of carrier handling, weather, address review, holidays, or service interruptions.',
    relatedSlugs: ['returns', 'customer-care', 'terms'],
    sections: [
      {
        heading: 'Processing',
        body: 'Eligible items are prepared after payment authorization and order review are complete. If a shipping date is stated, KAYVORA should have a reasonable basis for that date before presenting it to customers. If no shipping date is stated, orders should ship within 30 days or customers should receive a clear delay notice and any required refund or cancellation option.',
        items: ['Order details are reviewed before packing.', 'A promised ship date should be based on available stock, packing capacity, and carrier handoff timing.', 'Customers should check product options, address details, and contact information before submitting checkout details.', 'Orders are packed after the order is accepted.']
      },
      {
        heading: 'Shipping Rates',
        body: 'Shipping rates, taxes, and carrier methods are shown during checkout before the order is submitted. Rates may vary by destination, item count, service level, promotions, and carrier availability.',
        items: ['Rates may vary by destination and service level.', 'Promotional thresholds should appear before checkout submission when they apply.', 'Customers should review the final shipping method and cost before placing an order.']
      },
      {
        heading: 'Transit Estimates',
        body: 'Carrier transit estimates can shift because of address review, weather, service interruptions, holiday volume, or local handling. When a promised shipping date cannot be met, customer communication should explain the delay and offer the choice to wait or cancel for a refund where required by law.',
        items: ['Estimated delivery dates are not guaranteed unless expressly stated.', 'A delay notice should include the revised timing when available.', 'Carrier scans may take time to update after handoff.']
      },
      {
        heading: 'Address Changes',
        body: 'Customers should contact customer care quickly if an address needs review. Changes may not be possible once packing, label creation, or carrier handoff begins, so the cleanest experience is to confirm the shipping address before checkout submission.',
        items: ['Include the checkout email and destination ZIP code when asking for help.', 'Do not enter sensitive payment details into support messages.', 'Address changes are handled only through secure support channels.']
      },
      {
        heading: 'Missing Or Delayed Packages',
        body: 'Customers should review carrier scan history first, then contact customer care with the order email, destination ZIP code, and the product names involved. Support can help gather available information without representing a package outcome before carrier or fulfillment records confirm it.',
        items: ['Carrier scan gaps can happen during transfers.', 'Support may ask for the shipping address to verify the request.', 'Refund or replacement decisions depend on available records and applicable law.']
      }
    ]
  },
  {
    slug: 'returns',
    title: 'Returns & Exchanges',
    summary: 'A clear 7-day return and exchange policy with condition requirements, refund timing, and hygiene-sensitive jewelry exclusions.',
    category: 'Support',
    meta: ['7-day eligible window', 'Proof of purchase', 'Return authorization required'],
    callout: 'Returns must be requested before items are shipped back. Eligibility depends on delivery date, item condition, proof of purchase, and applicable law.',
    relatedSlugs: ['shipping', 'customer-care', 'terms'],
    sections: [
      {
        heading: 'Last Updated',
        body: 'This Returns & Exchanges Policy is effective July 6, 2026. It applies to purchases made directly from KAYVORA and should be reviewed before placing an order.',
        items: ['For help, contact Customer Care with your order number and the email used at checkout.', 'This policy does not reduce rights that cannot be waived under applicable law.', 'Different rules may apply to items purchased from another seller or marketplace.']
      },
      {
        heading: 'Return Window',
        body: 'Eligible items may be returned within 7 days after delivery. A return request must be started before the 7-day window expires, and items must be shipped back using the instructions provided by Customer Care.',
        items: ['Return timing is measured from the carrier delivery date when tracking is available.', 'Do not send items back without return instructions or a return authorization.', 'Keep packaging, tags, pouches, and proof of purchase until the return review is complete.']
      },
      {
        heading: 'Eligible Condition',
        body: 'Returned jewelry must be new, unworn, unused, clean, undamaged, and returned with all original packaging, tags, pouches, inserts, and accessories. Items are inspected when received before a refund or exchange is approved.',
        items: ['Jewelry must be free from fragrance, cosmetics, hair product, moisture marks, scratches, tarnish from use, or other wear marks.', 'Earrings and other hygiene-sensitive pieces must be unworn and returned with any hygiene seal or protective packaging intact when provided.', 'Items that arrive damaged because they were packed poorly may be declined or refunded at a reduced amount where permitted by law.']
      },
      {
        heading: 'Non Returnable Items',
        body: 'Final sale items, gift cards, personalized or custom items, items marked non-returnable before purchase, and items missing required packaging are not eligible for return unless required by law or approved by Customer Care because of a KAYVORA error.',
        items: ['Items showing wear, alteration, cleaning, repair, or damage after delivery are not eligible for a standard return.', 'Shipping protection, gift wrap, expedited shipping, and similar service charges are non-refundable unless required by law or caused by our error.', 'Non-returnable status should be visible before checkout whenever it applies to a product.']
      },
      {
        heading: 'Return Shipping',
        body: 'Customers are responsible for return shipping costs unless the item was incorrect, damaged on arrival, defective, or the return is required by law. We recommend using a trackable shipping method because the customer is responsible for the item until it is received by KAYVORA.',
        items: ['Original shipping charges are not refunded unless required by law or the return is caused by our error.', 'If a prepaid label is provided for a customer-choice return, the label cost may be deducted from the refund when allowed.', 'Keep return tracking details until the refund or exchange is completed.']
      },
      {
        heading: 'Damaged Or Incorrect Items',
        body: 'If an item arrives damaged, defective, or different from what was ordered, contact Customer Care within 7 days after delivery with the order number, a description of the issue, and clear photos of the item and packaging.',
        items: ['Do not discard packaging until the claim is reviewed.', 'Approved claims may be resolved with a replacement, exchange, refund, or other remedy required by law.', 'Normal wear, improper care, water exposure, fragrance exposure, and accidental damage are not treated as arrival defects.']
      },
      {
        heading: 'Refunds',
        body: 'After an approved return is received and inspected, refunds are issued to the original payment method when possible. Inspection is normally completed within 5 business days after receipt, and payment providers may take additional time to post the credit.',
        items: ['Refunds cover the approved item price and applicable taxes unless a different remedy is required by law.', 'Shipping fees and service charges are handled as stated in this policy and at checkout.', 'If the original payment method is unavailable, Customer Care may request another legally permitted refund method.']
      },
      {
        heading: 'Exchanges',
        body: 'Exchanges are subject to item eligibility, inspection approval, and product availability. If the requested replacement is unavailable, the return may be processed as a refund or the customer may place a new order.',
        items: ['Exchange requests must be started within the 7-day return window.', 'Price differences, taxes, and shipping charges may apply to replacement orders.', 'A replacement item may not be reserved until the return is approved.']
      },
      {
        heading: 'How To Start A Return',
        body: 'To start a return or exchange, contact Customer Care and include the order number, checkout email, item name, reason for return, and photos when the item is damaged or incorrect.',
        items: ['Customer Care will provide return instructions if the request is eligible.', 'Unauthorized returns may be refused or delayed.', 'Do not include card numbers, passwords, or unnecessary sensitive information in a return request.']
      }
    ]
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    summary: 'Privacy disclosures for storefront browsing, orders, customer care, marketing preferences, analytics, advertising choices, and rights requests.',
    category: 'Legal / Compliance',
    meta: ['Notice at collection', 'Customer rights', 'Opt-out choices'],
    callout: 'This policy explains what personal information KAYVORA collects, why it is used, when it may be disclosed, and how customers can exercise privacy choices.',
    relatedSlugs: ['do-not-sell-share', 'terms', 'accessibility'],
    sections: [
      {
        heading: 'Last Updated',
        body: 'This Privacy Policy is effective July 6, 2026. It applies to personal information collected by KAYVORA through this storefront, customer care, email signups, checkout, order support, and related online services.',
        items: ['Review this policy before submitting personal information.', 'Do not submit payment card numbers, passwords, or unnecessary sensitive information through customer care messages.', 'Additional notices may appear at checkout or inside tools provided by payment, shipping, analytics, or marketing partners.']
      },
      {
        heading: 'Personal Information We Collect',
        body: 'We may collect identifiers, contact details, shipping information, billing information, order and transaction records, account details, customer care messages, product preferences, marketing preferences, device information, browsing activity, approximate location, and fraud-prevention information.',
        items: ['Examples include name, email address, phone number, shipping address, billing address, order details, items viewed, cart activity, IP address, device identifiers, browser type, and communications with Customer Care.', 'Payment card details are handled by payment providers; KAYVORA should not request full card numbers through customer care.', 'We do not intentionally collect government ID numbers, health information, biometric information, or precise geolocation for ordinary storefront shopping.']
      },
      {
        heading: 'Sources Of Information',
        body: 'We collect information directly from customers, automatically from visits to the storefront, from order and checkout activity, from customer care communications, and from service providers that support payments, fraud review, fulfillment, analytics, advertising, email delivery, and site operations.',
        items: ['Customers provide information when browsing, joining email updates, creating an account, placing an order, or requesting support.', 'Cookies, pixels, log files, and similar technologies may collect device and browsing information.', 'Service providers may return order, payment status, fraud, delivery, or support information needed to operate the store.']
      },
      {
        heading: 'How We Use Information',
        body: 'We use personal information to operate the storefront, process orders, provide shipping and returns, respond to support requests, prevent fraud and misuse, maintain security, personalize product discovery, measure site performance, send permitted marketing, comply with legal obligations, and enforce our policies.',
        items: ['Order information is used for payment, fulfillment, delivery, returns, refunds, tax, accounting, and customer service.', 'Device and browsing information is used for security, analytics, troubleshooting, advertising measurement, and product experience improvements.', 'Marketing communications are sent only where permitted and can be unsubscribed from using the instructions in the message.']
      },
      {
        heading: 'How We Disclose Information',
        body: 'We may disclose personal information to service providers, processors, contractors, payment providers, shipping carriers, fraud-prevention tools, analytics and advertising partners, email and customer care platforms, professional advisors, authorities when required, and another organization involved in a business transfer.',
        items: ['Service providers should use information only for the services they perform for KAYVORA.', 'Payment, shipping, analytics, and advertising partners may process information under their own terms and privacy notices where applicable.', 'We may disclose information to protect rights, safety, security, and legal compliance.']
      },
      {
        heading: 'Sale Share And Advertising Choices',
        body: 'KAYVORA does not sell personal information for money. Some analytics or advertising tools may be considered a sale, sharing, targeted advertising, or cross-context behavioral advertising under certain privacy laws. Customers can use the Do Not Sell/Share page or recognized browser-based opt-out signals when available.',
        items: ['Opt-out choices may affect advertising personalization but do not stop all advertising.', 'We do not knowingly sell or share personal information of children under 16.', 'Where required, we honor valid opt-out preference signals in a frictionless manner.']
      },
      {
        heading: 'Cookies And Similar Technologies',
        body: 'Cookies, pixels, local storage, and similar technologies may be used for site function, cart behavior, security, analytics, advertising measurement, and preference storage.',
        items: ['Browser settings may allow customers to block or delete some cookies.', 'Blocking cookies can affect cart, checkout, account, or preference features.', 'Advertising partners may provide their own opt-out tools.']
      },
      {
        heading: 'Retention And Security',
        body: 'We keep personal information only as long as reasonably necessary for the purpose collected, including order fulfillment, customer care, returns, tax and accounting records, fraud prevention, security, legal compliance, dispute handling, and policy enforcement.',
        items: ['Retention periods differ by record type and legal requirement.', 'We use administrative, technical, and organizational safeguards designed to protect personal information.', 'No online system is perfectly secure, so customers should avoid sending sensitive information through unsecured or unnecessary channels.']
      },
      {
        heading: 'Your Privacy Rights',
        body: 'Depending on where you live, you may have the right to request access, portability, correction, deletion, opt-out of sale or sharing, opt-out of targeted advertising, limit certain sensitive information uses, withdraw consent, appeal a decision, or avoid discrimination for exercising privacy rights.',
        items: ['We may verify a request by matching information provided with information already associated with the customer.', 'Authorized agents may be required to show permission to act for the customer.', 'Some information may be retained where permitted for security, legal, tax, accounting, fraud-prevention, or transaction-completion reasons.']
      },
      {
        heading: 'Children Privacy',
        body: 'The storefront is intended for customers who are at least 13 years old. We do not knowingly collect personal information from children under 13, and we do not knowingly sell or share personal information from children under 16.',
        items: ['If you believe a child provided personal information, contact Customer Care so the request can be reviewed.', 'Parents or guardians may request deletion where required by law.', 'Products are intended for purchase by adults or with adult involvement.']
      },
      {
        heading: 'Contact And Changes',
        body: 'For privacy requests, contact Customer Care through the support channel published on the storefront and include enough information to verify and process the request. We may update this Privacy Policy from time to time, and the updated date will show when the policy changed.',
        items: ['Use the Do Not Sell/Share page for applicable opt-out requests.', 'Do not include full payment card numbers or passwords in a privacy request.', 'Material changes should be reflected before or when they take effect.']
      }
    ]
  },
  {
    slug: 'terms',
    title: 'Terms of Service',
    summary: 'Customer-facing terms for site use, product information, orders, payments, accounts, returns, third-party services, and legal limitations.',
    category: 'Legal / Compliance',
    meta: ['Site use', 'Order acceptance', 'Customer responsibilities'],
    callout: 'By using the storefront or placing an order, customers agree to these terms and the policies linked from checkout and the site footer.',
    relatedSlugs: ['privacy', 'returns', 'customer-care'],
    sections: [
      {
        heading: 'Last Updated',
        body: 'These Terms of Service are effective July 6, 2026. They apply to use of the KAYVORA storefront, product pages, account features, checkout, customer care, and related online services.',
        items: ['If you do not agree to these terms, do not use the storefront or place an order.', 'These terms do not limit rights that cannot be waived under applicable law.', 'Additional checkout, payment, shipping, return, or promotional terms may apply to specific transactions.']
      },
      {
        heading: 'Eligibility And Accounts',
        body: 'Customers must be old enough to form a binding contract in their location or use the storefront with involvement from a parent or legal guardian. Customers are responsible for keeping account credentials secure and for activity under their account.',
        items: ['Provide accurate, current, and complete information.', 'Do not share passwords or submit another person\'s information without authorization.', 'KAYVORA may restrict access where misuse, fraud, policy violations, or security risk is suspected.']
      },
      {
        heading: 'Product Information',
        body: 'We aim to present accurate product names, prices, materials, photos, measurements, care notes, availability, and descriptions. Minor variations in color, pearl shape, finish, scale, and screen display may occur, and care guidance should be reviewed before purchase.',
        items: ['Material claims are limited to the information shown on product pages and material disclosures.', 'Prices, promotions, availability, images, and descriptions may be corrected if displayed incorrectly.', 'Product care information is guidance and is not a promise of permanent finish, fit, sensitivity outcome, or wear pattern.']
      },
      {
        heading: 'Orders And Acceptance',
        body: 'An order is not accepted until payment authorization, fraud review, inventory review, and business review are complete. KAYVORA may reject or cancel an order where permitted by law, including for suspected fraud, incorrect pricing, unavailable inventory, address issues, quantity limits, or policy violations.',
        items: ['Customers should review product options, quantities, shipping address, billing details, and policies before submitting an order.', 'Order confirmation means the order request was received; it does not guarantee final acceptance or shipment.', 'If an order is canceled after payment authorization, KAYVORA will void or refund the charge as required.']
      },
      {
        heading: 'Payments Taxes And Promotions',
        body: 'Payments are processed by third-party payment providers. Customers agree to provide accurate payment information and authorize the total shown at checkout, including product price, shipping, taxes, and any approved service charges.',
        items: ['Payment provider rules may affect authorization, capture, fraud review, disputes, and refunds.', 'Promotions, discounts, and credits may have separate conditions and may not be combined unless stated.', 'KAYVORA may correct pricing or tax errors where permitted by law.']
      },
      {
        heading: 'Shipping Returns And Exchanges',
        body: 'Shipping, returns, refunds, and exchanges are governed by the policies published on the storefront and any transaction-specific terms shown before checkout. Customers are responsible for reading those policies before purchase.',
        items: ['Shipping dates are estimates unless expressly guaranteed at checkout.', 'Return eligibility depends on the Returns & Exchanges Policy, item condition, delivery date, and applicable law.', 'Customer care cannot override payment provider rules, carrier records, legal requirements, or published non-returnable terms.']
      },
      {
        heading: 'Use Of Site',
        body: 'Customers may use the storefront for lawful personal shopping, product review, account activity, and customer care. Customers may not misuse the site, interfere with checkout, scrape content, attempt unauthorized access, submit unlawful information, or use the storefront in a way that harms KAYVORA or other customers.',
        items: ['Do not bypass security, rate limits, fraud controls, or checkout controls.', 'Do not upload or send malicious code, abusive content, false information, or another person\'s information without permission.', 'Do not use the storefront for resale, competing listings, data harvesting, or unlawful activity.']
      },
      {
        heading: 'Intellectual Property',
        body: 'KAYVORA owns or is authorized to use the storefront photography, product copy, policy text, logos, page design, product presentation, and related customer-facing content shown on this site. All policy text and customer-facing policy materials are issued by KAYVORA and may not be copied, scraped, republished, or used commercially without written permission.',
        items: ['Customers may use the site for personal shopping and product review only.', 'No customer or third party receives ownership of KAYVORA policies, brand presentation, product copy, images, interface content, or customer-facing materials by using the storefront.', 'Brand names and marks remain the property of KAYVORA or their respective owners when a third-party owner is expressly identified.']
      },
      {
        heading: 'Third Party Services',
        body: 'The storefront may link to or use third-party services for payments, fraud prevention, shipping, analytics, advertising, email delivery, customer care, social media, or other business functions. Those services may have their own terms and privacy notices.',
        items: ['KAYVORA is not responsible for third-party websites or services that it does not control.', 'Customers should review third-party terms before using third-party tools.', 'Third-party service availability can affect checkout, delivery, account, and support experiences.']
      },
      {
        heading: 'Disclaimers And Liability Limits',
        body: 'To the fullest extent permitted by law, the storefront and products are provided without warranties beyond those expressly stated. KAYVORA is not liable for indirect, incidental, special, consequential, or punitive damages from site use, carrier delays, payment provider decisions, third-party services, or product care outcomes outside published guidance.',
        items: ['Nothing in these terms excludes liability that cannot be excluded by law.', 'Customers should stop using a product and contact Customer Care if a safety or defect concern arises.', 'Return and refund remedies are handled through the published Returns & Exchanges Policy and applicable law.']
      },
      {
        heading: 'Indemnity',
        body: 'To the extent permitted by law, customers agree to be responsible for claims, losses, liabilities, damages, costs, and expenses arising from their misuse of the storefront, violation of these terms, violation of law, or infringement of another person\'s rights.',
        items: ['This section does not require responsibility for KAYVORA misconduct where prohibited by law.', 'Customer obligations are limited by applicable consumer protection rules.', 'KAYVORA may control the defense of claims involving the storefront or brand.']
      },
      {
        heading: 'Changes Governing Law And Contact',
        body: 'KAYVORA may update these terms when business, legal, security, or operational needs change. The updated date will show when changes were made. Questions about these terms should be sent through the Customer Care channel published on the storefront.',
        items: ['Continued use after changes means acceptance of the updated terms where permitted by law.', 'Any governing law or venue rule applies only to the extent allowed by applicable consumer law.', 'If part of these terms is unenforceable, the remaining terms continue to apply.']
      }
    ]
  },
  {
    slug: 'accessibility',
    title: 'Accessibility Statement',
    summary: 'KAYVORA intends to provide a storefront that is usable with keyboard navigation, screen reader technology, readable layouts, and reduced-motion settings.',
    category: 'Legal / Compliance',
    meta: ['Keyboard-friendly', 'Screen reader aware', 'Reduced-motion support'],
    callout: 'Accessibility is part of the storefront review process. Customer feedback helps prioritize improvements across navigation, product pages, category pages, checkout, and policy content.',
    relatedSlugs: ['customer-care', 'privacy', 'terms'],
    sections: [
      {
        heading: 'Commitment',
        body: 'We work toward readable contrast, keyboard-friendly controls, descriptive links, useful alt text, clear focus states, and responsive layouts that stay usable on small screens.',
        items: ['Primary navigation should be reachable without a mouse.', 'Buttons and links should have understandable labels.', 'Text should remain readable without overlapping nearby content.']
      },
      {
        heading: 'Keyboard And Focus',
        body: 'Interactive elements such as menus, drawers, tabs, accordions, forms, and product actions should support keyboard navigation and visible focus. Storefront features should preserve that pattern across shopping, account, checkout, and policy pages.',
        items: ['Escape should close overlays where appropriate.', 'Focus should not be trapped in hidden UI.', 'Controls should use buttons or links according to their purpose.']
      },
      {
        heading: 'Screen Reader Support',
        body: 'Product images, form fields, navigation groups, policy indexes, and icon-only controls should provide names or supporting text that make sense to screen reader users.',
        items: ['Decorative images should not create noisy repeated announcements.', 'Product links should identify the product name.', 'Form errors should be written in plain language.']
      },
      {
        heading: 'Motion And Display',
        body: 'The storefront should respect reduced-motion settings for automatic visual effects and avoid layouts that require horizontal scrolling on common mobile viewports. Image presentation should avoid stretching product photography.',
        items: ['Motion should support pause or reduced-motion behavior.', 'Mobile layouts should fit a 390px wide viewport.', 'Product images should keep their proportions.']
      },
      {
        heading: 'Feedback',
        body: 'If you encounter an accessibility issue, contact customer care with the page URL, the device or browser used, and assistive technology details if comfortable sharing. Feedback is used to improve the experience rather than to request unnecessary personal information.',
        items: ['Include the page or product name.', 'Describe what blocked the task.', 'Avoid sharing payment or sensitive account details in a support note.']
      }
    ]
  },
  {
    slug: 'prop-65',
    title: 'California Proposition 65 Notice',
    summary: 'California customers may receive warnings before purchase where required for certain materials, components, or exposure categories.',
    category: 'Legal / Compliance',
    meta: ['California notice', 'Before purchase', 'Material review'],
    callout: 'If a California Proposition 65 warning applies, it should be shown clearly before purchase and kept aligned with current product information and material records.',
    relatedSlugs: ['material-disclosures', 'terms', 'customer-care'],
    sections: [
      {
        heading: 'Notice',
        body: 'Some jewelry products can contain trace substances that may require a California Proposition 65 warning. The notice is intended to provide California customers with information before purchase where required by law.',
        items: ['Warnings should be visible before checkout submission where required.', 'Language should stay aligned with the product and applicable exposure category.', 'The storefront should avoid broad claims that every item has the same warning status.']
      },
      {
        heading: 'Material Review',
        body: 'Product materials should be reviewed before sale for applicable warning language, component records, and testing needs. Material notes on product pages should be kept consistent with the policy content customers can read.',
        items: ['Review metal plating, stones, coatings, and findings.', 'Keep material descriptions specific and plain.', 'Update product pages if material information changes.']
      },
      {
        heading: 'California Customers',
        body: 'When a warning applies, it should be presented in a clear and accessible location before purchase. Customers can also review product material notes and the Material Disclosures page before making a decision.',
        items: ['Warnings should not be hidden behind decorative layout.', 'Policy links should be reachable from the footer.', 'Questions can be routed through customer care.']
      },
      {
        heading: 'Material Questions',
        body: 'Customers with questions about materials should review the product page, material disclosures, and care guide, then contact customer care for available product information. Customer care should not provide medical or legal advice.',
        items: ['Include the product name and page URL.', 'Mention the material or component that raised the question.', 'Avoid sending sensitive health or payment details.']
      },
      {
        heading: 'Policy Updates',
        body: 'Warning language may need to be updated as products, materials, laws, or business processes change. The storefront should keep the notice practical and visible rather than relying on vague statements after checkout.',
        items: ['Review notices when adding new materials.', 'Keep notices consistent with product data.', 'Remove outdated wording when product records change.']
      }
    ]
  },
  {
    slug: 'do-not-sell-share',
    title: 'Do Not Sell/Share My Personal Information',
    summary: 'California privacy choices for sale, sharing, targeted advertising, sensitive information limits, and related opt-out requests.',
    category: 'Legal / Compliance',
    meta: ['California privacy', 'Sale/share opt-out', 'Sensitive data limits'],
    callout: 'KAYVORA does not sell personal information for money. Some analytics or advertising tools may be treated as sale, sharing, or targeted advertising under certain privacy laws.',
    relatedSlugs: ['privacy', 'terms', 'customer-care'],
    sections: [
      {
        heading: 'Last Updated',
        body: 'This privacy choice notice is effective July 6, 2026. It should be read together with the Privacy Policy and applies where California privacy law or similar state privacy laws provide opt-out rights.',
        items: ['Opt-out requests are available without creating an account.', 'KAYVORA will not discriminate against customers for exercising privacy rights.', 'Do not include full payment card numbers or passwords in a privacy request.']
      },
      {
        heading: 'Opt-Out Requests',
        body: 'Customers may request to opt out of sale, sharing, targeted advertising, or cross-context behavioral advertising where those terms apply. The request tells KAYVORA not to use eligible personal information for those covered advertising or disclosure purposes.',
        items: ['Sale and sharing have specific legal meanings and can include some cookie, pixel, analytics, or advertising activity.', 'The opt-out does not stop disclosures needed for orders, payments, shipping, security, fraud prevention, or customer care.', 'A browser-based opt-out preference signal may be honored where legally required and technically recognized.']
      },
      {
        heading: 'Sensitive Information',
        body: 'Customers may request limits on sensitive personal information use where applicable. KAYVORA uses sensitive information only for limited business purposes such as payments, security, fraud prevention, delivery, account access, legal compliance, and customer-requested services.',
        items: ['Do not send unnecessary sensitive details through customer care.', 'Payment information should be entered only through secure checkout tools.', 'We do not intentionally collect government ID numbers, health information, biometric information, or precise geolocation for ordinary storefront shopping.']
      },
      {
        heading: 'Verification',
        body: 'We may need to verify a request before acting, especially for access, deletion, or correction. Verification protects customer information and helps make sure the request belongs to the right person.',
        items: ['Verification steps should be proportionate to the request.', 'Some opt-out requests may require less verification than account-specific requests.', 'Customers should not send passwords or payment details for verification.']
      },
      {
        heading: 'Authorized Agents',
        body: 'Where required by law, customers may use an authorized agent. Additional verification or proof of permission may still be needed to protect account, contact, and transaction information.',
        items: ['Agents may need written permission.', 'The customer may still need to confirm the request.', 'Requests should include only the information needed to process the privacy choice.']
      },
      {
        heading: 'How To Submit',
        body: 'To submit a privacy choice request, contact Customer Care through the support channel published on the storefront and state that the request concerns sale, sharing, targeted advertising, or sensitive information limits.',
        items: ['Include enough information to locate the request without oversharing.', 'Use the same email address associated with the order or account when possible.', 'Review the Privacy Policy for access, deletion, correction, retention, and additional rights.']
      }
    ]
  },
  {
    slug: 'material-disclosures',
    title: 'Material Disclosures',
    summary: 'Plain-language disclosures for plated metals, stainless steel, cubic zirconia, pearls, sensitivity notes, and realistic care expectations.',
    category: 'Learn / Materials',
    meta: ['Plated metals', 'Cubic zirconia', 'Pearl variation'],
    callout: 'Material notes help customers understand each piece before checkout. They are not medical advice, a sensitivity guarantee, or a promise of permanent finish.',
    relatedSlugs: ['care-guide', 'size-fit', 'prop-65'],
    sections: [
      {
        heading: 'Gold-Plated Stainless Steel',
        body: 'A stainless steel base may be finished with a gold-tone plating. Plating can naturally soften with friction, moisture, cosmetics, storage conditions, and time, especially on rings and bracelets that receive frequent contact.',
        items: ['Avoid water, fragrance, and abrasive cleaners.', 'Store pieces separately to reduce friction.', 'Review each product page for material-specific details.']
      },
      {
        heading: 'Cubic Zirconia',
        body: 'Cubic zirconia is used for everyday sparkle and should be described plainly. KAYVORA does not describe cubic zirconia as diamond, natural diamond, or precious stone.',
        items: ['Clean gently with a dry soft cloth.', 'Avoid harsh chemicals around stone settings.', 'Inspect prongs or settings before heavy wear.']
      },
      {
        heading: 'Cultured Freshwater Pearls',
        body: 'Cultured freshwater pearls can vary naturally in shape, size, color, and surface. That variation is part of their character and should be expected across pearl-accented jewelry.',
        items: ['Keep pearls away from chemicals and prolonged moisture.', 'Put pearls on after fragrance and hair products dry.', 'Store pearls where they will not rub against harder pieces.']
      },
      {
        heading: 'Sensitivity Notes',
        body: 'Some pieces use nickel-conscious materials where possible, but individual sensitivities vary. The storefront does not make medical claims, and customers with known sensitivities should review material information carefully before checkout.',
        items: ['Sensitivity outcomes can vary by person.', 'Material descriptions are informational.', 'Customers can contact care for available product details.']
      },
      {
        heading: 'Care And Longevity',
        body: 'Daily wear, moisture, storage, friction, and product type all affect how jewelry ages. Care guidance is written to help customers preserve appearance, not to promise a permanent finish.',
        items: ['Remove jewelry before bathing, swimming, exercising, or applying fragrance.', 'Use a dry soft cloth after wear.', 'Store pieces dry in the included pouch when available.']
      }
    ]
  },
  {
    slug: 'care-guide',
    title: 'Care Guide',
    summary: 'Care instructions that help customers preserve plated finishes, pearls, cubic zirconia, clasps, and everyday jewelry styling.',
    category: 'Learn / Materials',
    meta: ['Keep dry', 'Store separately', 'Soft cloth cleaning'],
    callout: 'Care can extend the life of plated and pearl jewelry, but wear naturally varies by moisture, storage, friction, skin chemistry, and frequency of use.',
    relatedSlugs: ['material-disclosures', 'size-fit', 'returns'],
    sections: [
      {
        heading: 'Daily Wear',
        body: 'Put jewelry on after fragrance, lotion, sunscreen, and hair products have dried. Remove pieces before bathing, swimming, exercising, cleaning, or sleeping when friction and moisture are more likely.',
        items: ['Apply body products first, then jewelry.', 'Remove rings before repeated hand washing when possible.', 'Avoid wearing plated pieces during high-friction activity.']
      },
      {
        heading: 'Moisture',
        body: 'Prolonged moisture can affect plating, pearls, stones, and adhesives used in some settings. If a piece becomes damp, dry it with a soft cloth before storing it.',
        items: ['Avoid pools, hot tubs, salt water, and steam.', 'Do not soak pearls or plated pieces.', 'Let jewelry dry fully before closing a pouch or box.']
      },
      {
        heading: 'Storage',
        body: 'Store pieces separately in a dry pouch or lined compartment to reduce scratching, tangling, and finish wear. Fasten necklace clasps before storage to help prevent knots.',
        items: ['Separate pearls from sharper metal pieces.', 'Keep chains fastened and flat.', 'Avoid storage in bathrooms or damp rooms.']
      },
      {
        heading: 'Cleaning',
        body: 'Use a dry soft cloth for routine cleaning. Avoid soaking, ultrasonic cleaning, abrasive polish, alcohol, bleach, and harsh jewelry dips unless the material is confirmed compatible.',
        items: ['Wipe after wear to remove oils and residue.', 'Do not scrub pearl surfaces.', 'Use gentle pressure around stones and settings.']
      },
      {
        heading: 'When To Ask For Help',
        body: 'If a clasp, setting, pearl, or plated surface changes unexpectedly, review the product page and return policy, then contact customer care with the product name and photos when relevant.',
        items: ['Include the product name and page URL.', 'Describe how the piece was worn and stored.', 'Do not send payment details in a care request.']
      }
    ]
  },
  {
    slug: 'customer-care',
    title: 'Customer Care',
    summary: 'A support entry point for product questions, policy help, material guidance, sizing review, orders, returns, and privacy requests.',
    category: 'Support',
    meta: ['Product questions', 'Policy help', 'Order support'],
    callout: 'Customer care helps with product information, order questions, shipping, returns, privacy requests, accessibility feedback, and policy clarification.',
    relatedSlugs: ['shipping', 'returns', 'terms'],
    sections: [
      {
        heading: 'Contact',
        body: 'Customer care can be reached through the support email or contact entry point published on the storefront. Customers should include enough information for the team to understand the request while avoiding unnecessary sensitive details.',
        items: ['Use the support channel shown on the live storefront.', 'Do not send card numbers or passwords.', 'Include the product or policy page that raised the question.']
      },
      {
        heading: 'What To Include',
        body: 'A clear request helps support respond with relevant information. Include the product name, page URL, email used at checkout when available, destination ZIP code for shipping questions, and a concise description of the issue.',
        items: ['Product name or page URL.', 'Selected size, length, or material if relevant.', 'Photos when they help explain damage, defects, fit, or material questions.']
      },
      {
        heading: 'Product Questions',
        body: 'Customer care can help explain material descriptions, size notes, product images, care guidance, and policy help using information available on the storefront. It should not create unverified claims or override product disclosures.',
        items: ['Material questions may be routed to Material Disclosures.', 'Fit questions may be routed to Size & Fit.', 'Care questions may be routed to the Care Guide.']
      },
      {
        heading: 'Policy Help',
        body: 'Support can help customers locate shipping, returns, privacy, accessibility, and California notice information. Policy help should be consistent with the published policy pages and applicable law.',
        items: ['Return questions should include proof of purchase when available.', 'Shipping questions should include the destination ZIP code.', 'Privacy requests should use the privacy workflow when enabled.']
      },
      {
        heading: 'Response Scope',
        body: 'Care guidance can help with product information, materials, sizing, return eligibility, checkout questions, and policy interpretation. It cannot override legal requirements, payment provider decisions, carrier records, or published policy terms.',
        items: ['Order questions should include order details when available.', 'Payment issues may require review by the payment provider.', 'Support timing depends on request volume and the complexity of the question.']
      }
    ]
  },
  {
    slug: 'account',
    title: 'Account Services',
    summary: 'Account guidance for sign-in, customer information, saved addresses, order history, privacy choices, and account security.',
    category: 'Support',
    meta: ['Account security', 'Customer records', 'Privacy choices'],
    callout: 'Customers are responsible for keeping account credentials secure and reviewing account information for accuracy.',
    relatedSlugs: ['privacy', 'customer-care', 'checkout'],
    sections: [
      {
        heading: 'Account Access',
        body: 'Account pages help customers review profile details, order information, saved preferences, and customer care activity where available. Customers should use accurate information and protect login credentials.',
        items: ['Use a strong password and keep it private.', 'Do not share account access with unauthorized users.', 'Contact Customer Care if account information appears incorrect.']
      },
      {
        heading: 'Authentication',
        body: 'Sign-in, registration, password reset, and account updates should protect customer information and verify identity before sensitive changes are made.',
        items: ['Password reset flows should use secure email verification.', 'Customers should not send passwords through customer care.', 'Suspicious account activity should be reported promptly.']
      },
      {
        heading: 'Saved Addresses',
        body: 'Saved addresses, default shipping details, and billing preferences should be accurate and used only as described in the Privacy Policy and checkout disclosures.',
        items: ['Review saved addresses before placing an order.', 'Remove outdated addresses when possible.', 'Payment card details should be handled only by payment providers.']
      },
      {
        heading: 'Order History',
        body: 'Order history, saved payments, returns, and customer service records should reflect actual customer activity. Customers should contact care if an order record appears incomplete or inaccurate.',
        items: ['Order history is based on accepted order records.', 'Returns are handled under the Returns & Exchanges Policy.', 'Saved payments should be handled only by payment providers.']
      },
      {
        heading: 'Privacy',
        body: 'Customers can review privacy choices and update preferences where applicable. Sensitive information should be shared only through appropriate secure account or checkout tools.',
        items: ['Review the Privacy Policy before using account features.', 'Use privacy request workflows for access or deletion requests.', 'Avoid sending passwords through customer care.']
      }
    ]
  },
  {
    slug: 'checkout',
    title: 'Checkout Help',
    summary: 'Checkout guidance for cart review, payment, taxes, shipping, order submission, and customer confirmation.',
    category: 'Support',
    meta: ['Order review', 'Secure payment', 'Shipping and tax'],
    callout: 'Customers should review product options, quantities, prices, shipping address, taxes, shipping fees, and policies before submitting an order.',
    relatedSlugs: ['shipping', 'terms', 'account'],
    sections: [
      {
        heading: 'Order Review',
        body: 'Checkout should show the cart summary, customer contact, shipping address, delivery method, payment step, and final review before order submission.',
        items: ['Review product names, quantities, and selected options.', 'Confirm the shipping address before submission.', 'Read return and shipping policies before purchase.']
      },
      {
        heading: 'Payment Methods',
        body: 'Payment methods may include card, wallet, or other provider-supported options shown during checkout. Payment provider rules may affect authorization, fraud review, capture, disputes, and refunds.',
        items: ['Enter payment details only through the checkout payment step.', 'Saved payments require customer consent and provider support.', 'Provider rules may affect authorizations and refunds.']
      },
      {
        heading: 'Tax And Shipping',
        body: 'Tax, shipping, and address validation are calculated during checkout. Customers should review the final cost, delivery method, and destination before submitting an order.',
        items: ['Shipping rates can vary by address and service level.', 'Tax calculation depends on destination and configuration.', 'A final checkout review should appear before purchase submission.']
      },
      {
        heading: 'Customer Review',
        body: 'Customers should review prices, shipping, taxes, payment details, delivery information, and policy links before submitting an order.',
        items: ['Review product names, quantities, and options.', 'Check the shipping address before submission.', 'Read return and shipping policies before purchase.']
      },
      {
        heading: 'Order Confirmation',
        body: 'After submission, customers should receive confirmation information that identifies the order request, customer contact, purchased items, shipping details, and next steps.',
        items: ['Order confirmation does not waive fraud, payment, inventory, or address review.', 'Customers should keep confirmation information for support requests.', 'Declined or incomplete submissions may require another payment attempt.']
      }
    ]
  },
  {
    slug: 'size-fit',
    title: 'Size & Fit',
    summary: 'A jewelry sizing guide for reviewing necklace lengths, rings, earrings, bracelets, measurements, and styling preferences before checkout.',
    category: 'Learn / Materials',
    meta: ['Length review', 'Measurements matter', 'Fit varies'],
    callout: 'Measurements help customers choose, but fit can vary by styling preference, body proportions, layering, temperature, and how each piece is worn.',
    relatedSlugs: ['material-disclosures', 'care-guide', 'returns'],
    sections: [
      {
        heading: 'Necklaces',
        body: 'Review listed necklace lengths and compare them with a piece you already own. Layered styling can change where a chain sits, especially with open collars, knits, high necklines, or pendant details.',
        items: ['Measure a favorite necklace end to end.', 'Check whether the product has an adjustable extender.', 'Consider neckline and layering plans before choosing length.']
      },
      {
        heading: 'Rings',
        body: 'Use the listed size or dimension details where available. Finger size can shift with temperature, time of day, hydration, and stacking preference, so measurements should be checked close to when you plan to wear the ring.',
        items: ['Measure the finger you plan to wear the ring on.', 'Wider bands may feel more snug than slim bands.', 'Stacking multiple rings can change comfort.']
      },
      {
        heading: 'Earrings',
        body: 'For earrings, review closure type, drop length, hoop diameter, product photos, and material notes. Lightweight styling language is descriptive and should not be treated as a medical or fit guarantee.',
        items: ['Check closure type before purchase.', 'Compare drop length with earrings you already own.', 'Review care guidance for pearl or plated details.']
      },
      {
        heading: 'Bracelets',
        body: 'Bracelet fit depends on wrist measurement, chain style, clasp type, and styling preference. Some customers prefer a close fit while others prefer room for movement or layering with a watch.',
        items: ['Measure your wrist with a soft tape.', 'Allow room for movement if stacking.', 'Check product dimensions when available.']
      },
      {
        heading: 'Before Checkout',
        body: 'Review product photos, listed measurements, material notes, selected options, return eligibility, and care guidance before submitting checkout details.',
        items: ['Confirm size, length, or material selections.', 'Review the Returns & Exchanges policy.', 'Contact customer care with product questions when support is enabled.']
      }
    ]
  },
  {
    slug: 'about',
    title: 'About KAYVORA',
    summary: 'KAYVORA is the company and polished jewelry storefront focused on everyday styling, clear materials, responsible copy, and a more mature independent store experience.',
    category: 'Learn / Materials',
    meta: ['Everyday styling', 'Clear materials', 'Independent store'],
    callout: 'KAYVORA presents a premium storefront experience while keeping claims tied to available product information, clear policies, and responsible customer support.',
    relatedSlugs: ['material-disclosures', 'care-guide', 'customer-care'],
    sections: [
      {
        heading: 'Point Of View',
        body: 'KAYVORA is the company responsible for the storefront experience, public policies, brand presentation, and customer-facing materials shown on this site. It presents feminine jewelry with clean styling, warm shine, and pieces that can be worn alone or layered.',
        items: ['Everyday pieces with polished styling.', 'Pearl, cubic zirconia, and plated-metal edits.', 'Category pages designed for browsing, not just filtering.']
      },
      {
        heading: 'Materials First',
        body: 'Product pages prioritize plain-language material notes, care guidance, and image presentation so customers can understand what they are considering. Material claims should stay specific to available records and avoid unsupported language.',
        items: ['Material disclosures explain plated finishes and simulated stones.', 'Care guidance sets realistic expectations.', 'Product images should not be stretched or distorted.']
      },
      {
        heading: 'Responsible Copy',
        body: 'The storefront avoids unsupported origin, material, review, stock, and checkout claims. That restraint is part of making the brand feel trustworthy rather than overbuilt.',
        items: ['No invented customer reviews or ratings.', 'No misleading checkout or order claims.', 'No unsupported material or origin promises.']
      },
      {
        heading: 'Customer Experience',
        body: 'The site is being shaped toward a mature independent store with stronger discovery, clearer help content, richer policy pages, and category landings that feel designed rather than improvised.',
        items: ['Header and footer navigation prioritize shopping and support.', 'Policy pages are structured for scanning.', 'Category pages combine editorial context with product grids.']
      },
      {
        heading: 'What Comes Next',
        body: 'KAYVORA continues to improve search, filters, cart, checkout, account, and support workflows with a focus on accuracy, clarity, and customer trust.',
        items: ['Customer-facing claims should stay clear.', 'Payment and customer history should reflect real records.', 'The storefront should continue to earn trust through clarity.']
      }
    ]
  }
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function buildCartLine(product: Product, variantId: string, quantity: number): CartLine {
  const variant = product.variants.find((item) => item.id === variantId);
  if (!variant) {
    throw new Error(`Unknown variant: ${variantId}`);
  }
  return {
    productId: product.id,
    variantId: variant.id,
    sku: variant.sku,
    title: product.title,
    quantity,
    unitPrice: variant.price,
    currency: product.currency,
    image: product.image,
    selectedOptions: variant.selectedOptions
  };
}
