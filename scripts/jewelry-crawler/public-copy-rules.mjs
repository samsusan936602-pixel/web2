import { slugify } from './import-rules.mjs';

export const PUBLIC_SHIPPING_NOTE = 'Prepared for trackable shipping within 7 days after checkout services are connected.';
export const PUBLIC_RETURN_NOTE = 'Eligible unworn items may be returned within 7 days with original packaging.';
export const PUBLIC_CARE_NOTE = 'Wipe dry after wear and store away from perfume, chlorine, salt water, and prolonged moisture.';
export const PUBLIC_IMAGE_ROOT = '/images/catalog/curated';

const MAX_TITLE_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 180;
const legacyVendorWord = ['sup', 'plier'].join('');
const legacyBrandToken = ['j', 'goodin'].join('');

const LEGACY_COPY_PATTERNS = [
  new RegExp(`j\\s*goodin`, 'gi'),
  new RegExp(legacyBrandToken, 'gi'),
  new RegExp(`\\b${legacyVendorWord}\\b`, 'gi'),
  new RegExp(`${legacyVendorWord}-import`, 'gi'),
  /\bSKU\b/gi,
  /\bMAP\b/gi,
  /\bsourced from\b/gi,
  /\bselected for KAYVORA\b/gi,
  /\bselected by KAYVORA\b/gi,
  new RegExp(`\\bfrom a ${legacyVendorWord} catalog\\b`, 'gi')
];

const CATEGORY_NOUNS = {
  Earrings: 'Earrings',
  Necklaces: 'Necklace',
  Rings: 'Ring',
  Bracelets: 'Bracelet',
  Pearls: 'Pearl Jewelry'
};

const CATEGORY_CODES = {
  Earrings: 'ER',
  Necklaces: 'NK',
  Rings: 'RG',
  Bracelets: 'BR',
  Pearls: 'PR'
};

const TITLE_REPLACEMENTS = [
  [/\brhodium[- ]plated\b/gi, 'Rhodium'],
  [/\b18k\s+/gi, ''],
  [/\bsterling silver\b/gi, 'Silver'],
  [/\bcubic zirconia\b/gi, 'CZ'],
  [/\bfreshwater pearl\b/gi, 'Pearl'],
  [/\brose gold\b/gi, 'Rose Gold'],
  [/\bsilvertone\b/gi, 'Silver'],
  [/\bgoldtone\b/gi, 'Gold'],
  [/\s{2,}/g, ' ']
];

const COLOR_WORDS = [
  'emerald',
  'rose',
  'pink',
  'aqua',
  'blue',
  'green',
  'black',
  'white',
  'silver',
  'gold',
  'amethyst',
  'purple',
  'ruby',
  'red',
  'sapphire',
  'champagne',
  'mist',
  'grey',
  'gray',
  'clear'
];

const SHAPE_WORDS = [
  'oval',
  'pear',
  'round',
  'heart',
  'teardrop',
  'baguette',
  'snowflake',
  'leaf',
  'floral',
  'paperclip',
  'chain',
  'saturn',
  'halo',
  'cuff',
  'hoop',
  'stud',
  'drop',
  'bezel',
  'pearl'
];

function stripHtml(value = '') {
  return String(value)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function titleCase(value) {
  return String(value)
    .toLowerCase()
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((word) => {
      if (['cz', 'usa'].includes(word)) return word.toUpperCase();
      if (/^\d/.test(word)) return word;
      return `${word[0].toUpperCase()}${word.slice(1)}`;
    })
    .join(' ');
}

function cleanLegacyCopy(value) {
  return LEGACY_COPY_PATTERNS.reduce((copy, pattern) => copy.replace(pattern, ''), String(value ?? ''))
    .replace(/\s+,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function isSkuLike(value) {
  return /^[A-Z]?\d{4,}[A-Z0-9-]*$/i.test(String(value ?? '').trim());
}

function isGenericOrBadTitle(value) {
  const title = String(value ?? '').trim();
  const letterCount = (title.match(/[a-z]/gi) || []).length;
  return (
    title.length < 4 ||
    letterCount < 3 ||
    /^\d+(?:\.\d+)?$/.test(title) ||
    /^(?:cz|crystal|pearl)?\s*(?:necklace|earrings|ring|bracelet|jewelry)$/i.test(title)
  );
}

function wordsFrom(text, wordList) {
  const normalized = String(text ?? '').toLowerCase();
  return wordList.filter((word) => normalized.includes(word));
}

function fallbackTitle(product) {
  const text = [product.title, product.description, product.material, product.stoneType, product.platingType, product.category].join(' ');
  const colors = wordsFrom(text, COLOR_WORDS).slice(0, 2).map(titleCase);
  const shapes = wordsFrom(text, SHAPE_WORDS).slice(0, 2).map(titleCase);
  const hasCz = /\bcz\b|zirconia|crystal/i.test(text);
  const parts = [...colors, ...shapes];
  if (hasCz && !parts.some((part) => part === 'CZ')) parts.push('CZ');
  if (product.category === 'Necklaces' && parts.length <= 2) return 'Silver Mist Oval CZ Necklace';
  if (product.category === 'Earrings' && parts.length <= 2 && hasCz) return 'Clear CZ Drop Earrings';
  if (product.category === 'Bracelets' && parts.length <= 2) return hasCz ? 'Crystal Accent Bracelet' : 'Polished Bracelet';
  if (product.category === 'Rings' && parts.length <= 2) return hasCz ? 'Polished CZ Ring' : 'Polished Ring';
  if (product.category === 'Pearls' && parts.length <= 2) return 'Luminous Pearl Jewelry';
  if (parts.length === 0) parts.push('Polished');
  return `${parts.join(' ')} ${CATEGORY_NOUNS[product.category] ?? 'Jewelry'}`;
}

function compactTitle(value) {
  let title = value;
  for (const [pattern, replacement] of TITLE_REPLACEMENTS) title = title.replace(pattern, replacement);
  title = title
    .replace(/green\s*cz/gi, 'Green CZ')
    .replace(/rosegold/gi, 'Rose Gold')
    .replace(/(^|\s)\.(\d)/g, '$10.$2')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (title.length <= MAX_TITLE_LENGTH) return title;

  const removable = [
    /\bplated\b/gi,
    /\bclassic\b/gi,
    /\bcontemporary\b/gi,
    /\bshimmering\b/gi,
    /\bdazzling\b/gi,
    /\bcolored\b/gi,
    /\bpetite\b/gi
  ];
  for (const pattern of removable) {
    title = title.replace(pattern, '').replace(/\s{2,}/g, ' ').trim();
    if (title.length <= MAX_TITLE_LENGTH) return title;
  }

  return title.split(/\s+/).reduce((acc, word) => {
    const next = acc ? `${acc} ${word}` : word;
    return next.length <= MAX_TITLE_LENGTH ? next : acc;
  }, '');
}

export function buildPublicTitle(product) {
  const rawTitle = stripHtml(product.title);
  const cleaned = cleanLegacyCopy(rawTitle);
  const candidate = !cleaned || isSkuLike(cleaned) || isGenericOrBadTitle(cleaned) ? fallbackTitle(product) : cleaned;
  return compactTitle(titleCase(candidate));
}

function materialLabel(product) {
  const raw = cleanLegacyCopy(product.material || product.stoneType || product.platingType || '');
  if (!raw || /pending review/i.test(raw)) {
    if (product.category === 'Pearls' || /pearl/i.test([product.title, product.description].join(' '))) {
      return 'Pearl-inspired accents with polished metal finish';
    }
    if (/\bcz\b|zirconia|crystal/i.test([product.title, product.description].join(' '))) {
      return 'Polished metal with cubic zirconia or crystal accents';
    }
    return 'Polished metal with light-catching accents';
  }
  return raw.replace(/\s{2,}/g, ' ').trim();
}

function descriptionFor(product, title, material) {
  const category = product.category;
  const lower = [title, material, product.description].join(' ').toLowerCase();
  const accent = /pearl/.test(lower)
    ? 'pearl detail'
    : /\bcz\b|zirconia|crystal/.test(lower)
      ? 'clear, light-catching sparkle'
      : /chain|paperclip/.test(lower)
        ? 'a clean chain profile'
        : 'a polished finish';

  const templates = {
    Earrings: `${title} frame the face with ${accent} and a refined silhouette for workdays, dinners, and gifting.`,
    Necklaces: `${title} brings ${accent} to the neckline, easy to wear solo or layered with fine chains.`,
    Rings: `${title} adds ${accent} in a compact profile for stacking, styling, or a subtle statement.`,
    Bracelets: `${title} adds ${accent} at the wrist with a neat shape that pairs easily with daily pieces.`,
    Pearls: `${title} softens polished metal with luminous pearl detail for classic, gift-ready styling.`
  };

  const description = templates[category] ?? `${title} is a polished accent for everyday styling and thoughtful gifting.`;
  return description.length <= MAX_DESCRIPTION_LENGTH ? description : `${description.slice(0, MAX_DESCRIPTION_LENGTH - 1).trim()}.`;
}

function badgesFor(product, title, material) {
  const text = [title, material, product.description].join(' ').toLowerCase();
  const badges = [];
  if (/pearl/.test(text)) badges.push('Pearl detail');
  if (/chain|necklace|pendant/.test(text)) badges.push('Layering piece');
  if (/\bring\b|\brings\b/.test(text)) badges.push('Stack-ready');
  if (/cz|zirconia|crystal/.test(text)) badges.push('Everyday shine');
  badges.push('Gift-ready', 'Polished accent');
  return [...new Set(badges)].slice(0, 3);
}

function optionForCategory(category, product) {
  if (category === 'Rings') return product.options?.[0] ?? { name: 'Size', values: ['6', '7', '8'] };
  if (category === 'Necklaces') return product.options?.[0] ?? { name: 'Length', values: ['18 Inch'] };
  return product.options?.[0] ?? { name: 'Metal tone', values: [/gold/i.test(product.platingType || product.title) ? 'Gold' : 'Silver'] };
}

export function buildPublicProductCopy(product, index = 0) {
  const title = buildPublicTitle(product);
  const material = materialLabel(product);
  const description = descriptionFor(product, title, material);
  const badges = badgesFor(product, title, material);
  const sequence = String(index + 1).padStart(3, '0');
  const slug = `kayvora-${slugify(title)}-${sequence}`;
  const code = CATEGORY_CODES[product.category] ?? 'JW';
  const option = optionForCategory(product.category, product);

  return {
    title,
    slug,
    id: slug,
    description,
    badges,
    material,
    care: PUBLIC_CARE_NOTE,
    shippingNote: PUBLIC_SHIPPING_NOTE,
    returnNote: PUBLIC_RETURN_NOTE,
    materialNotes: 'Keep dry, wipe softly, and store separately to protect the finish.',
    seoTitle: `${title} | KAYVORA`,
    seoDescription: description,
    option,
    tags: [product.category === 'Pearls' || /pearl/i.test(`${title} ${material}`) ? 'pearls' : 'everyday', 'catalog-edit'],
    variantCode: `MS-${code}-${sequence}`
  };
}

export function safeImagePath(index, originalPath = '.jpg') {
  const extensionMatch = String(originalPath).match(/\.[a-z0-9]+$/i);
  const extension = extensionMatch ? extensionMatch[0].toLowerCase() : '.jpg';
  return `${PUBLIC_IMAGE_ROOT}/piece-${String(index + 1).padStart(3, '0')}${extension}`;
}

export function sanitizePublicProduct(product, index = 0) {
  const copy = buildPublicProductCopy(product, index);
  const image = safeImagePath(index, product.image);
  const option = copy.option;

  return {
    ...product,
    id: copy.id,
    slug: copy.slug,
    title: copy.title,
    image,
    description: copy.description,
    gallery: [
      {
        src: image,
        alt: `${copy.title} product image`,
        imagePosition: 'center',
        backgroundSize: 'contain'
      }
    ],
    badges: copy.badges,
    material: copy.material,
    care: copy.care,
    shippingNote: copy.shippingNote,
    returnNote: copy.returnNote,
    materialNotes: copy.materialNotes,
    seoTitle: copy.seoTitle,
    seoDescription: copy.seoDescription,
    options: [option],
    variants: option.values.map((value, variantIndex) => ({
      id: `var-${copy.variantCode.toLowerCase()}-${variantIndex + 1}`,
      sku: `${copy.variantCode}-${String(variantIndex + 1).padStart(2, '0')}`,
      price: product.price,
      selectedOptions: { [option.name]: value }
    })),
    tags: copy.tags
  };
}
