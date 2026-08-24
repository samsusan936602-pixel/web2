export type MaterialOption = {
  label: string;
  kind: 'gold' | 'silver' | 'steel' | 'pearl' | 'stone' | 'crystal' | 'enamel' | 'pending';
};

function addOption(options: MaterialOption[], option: MaterialOption) {
  if (!options.some((item) => item.label === option.label)) {
    options.push(option);
  }
}

export function materialOptionsFromText(material: string): MaterialOption[] {
  const source = material.trim();
  const text = source.toLowerCase();
  const options: MaterialOption[] = [];

  if (!source || text.includes('pending review')) {
    return [];
  }

  if (text.includes('gold-plated stainless steel') || text.includes('gold plated stainless steel')) {
    addOption(options, { label: 'Gold-plated stainless steel', kind: 'gold' });
  } else if (text.includes('18k gold') || text.includes('gold plated') || text.includes('gold-plated')) {
    addOption(options, { label: 'Gold plating', kind: 'gold' });
  }

  if (text.includes('silver high polish')) {
    addOption(options, { label: 'Silver high polish', kind: 'silver' });
  } else if (text.includes('silver')) {
    addOption(options, { label: 'Silver tone', kind: 'silver' });
  }

  if (text.includes('stainless steel') && !options.some((item) => item.label.includes('stainless steel'))) {
    addOption(options, { label: 'Stainless steel', kind: 'steel' });
  }

  if (text.includes('cubic zirconia') || /\bcz\b/.test(text)) {
    addOption(options, { label: 'Cubic zirconia', kind: 'stone' });
  }

  if (text.includes('crushed shell pearl')) {
    addOption(options, { label: 'Crushed shell pearl', kind: 'pearl' });
  } else if (text.includes('shell pearl')) {
    addOption(options, { label: 'Shell pearl', kind: 'pearl' });
  } else if (text.includes('fresh water pearl') || text.includes('freshwater pearl') || text.includes('cultured freshwater pearl')) {
    addOption(options, { label: 'Freshwater pearl', kind: 'pearl' });
  } else if (text.includes('pearl')) {
    addOption(options, { label: 'Pearl', kind: 'pearl' });
  }

  if (text.includes('crystal')) {
    addOption(options, { label: 'Crystal', kind: 'crystal' });
  }

  if (text.includes('enamel')) {
    addOption(options, { label: 'Enamel', kind: 'enamel' });
  }

  if (options.length > 0) return options;

  return source
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3)
    .map((label) => ({ label, kind: 'pending' }));
}
