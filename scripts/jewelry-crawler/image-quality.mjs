const MIN_IMAGE_SIZE = 1000;
const WATERMARK_TERMS = ['watermark', 'logo', 'aliexpress', 'amazon', 'temu', 'shein', 'etsy'];
const MEASUREMENT_TERMS = ['size chart', 'size-chart', 'measurement', 'measurements', 'dimensions chart'];

function imageSearchText(image) {
  return [image.url, image.alt, image.title].filter(Boolean).join(' ').toLowerCase();
}

function rejectReasonForImage(image, seen) {
  if (!image?.url) return 'missing_url';
  const text = imageSearchText(image);
  const duplicateKey = image.contentHash || image.url;
  if (seen.has(duplicateKey)) return 'duplicate_image';
  if (image.hasWatermark || WATERMARK_TERMS.some((term) => text.includes(term))) return 'watermark_or_platform_logo';
  if (image.hasMeasurementOverlay || MEASUREMENT_TERMS.some((term) => text.includes(term))) return 'measurement_or_size_chart';
  if ((image.width ?? 0) < MIN_IMAGE_SIZE || (image.height ?? 0) < MIN_IMAGE_SIZE) return 'low_resolution';
  return null;
}

export function reviewImagesForImport(images = []) {
  const seen = new Set();
  const accepted = [];
  const rejected = [];

  for (const image of images) {
    const reason = rejectReasonForImage(image, seen);
    if (reason) {
      rejected.push({ image, reason });
      continue;
    }
    seen.add(image.contentHash || image.url);
    accepted.push({
      src: image.url,
      alt: image.alt || 'Jewelry product image',
      imagePosition: image.imagePosition || 'center',
      backgroundSize: image.backgroundSize || 'cover'
    });
  }

  return {
    accepted,
    rejected,
    passesMinimum: accepted.length >= 2
  };
}
