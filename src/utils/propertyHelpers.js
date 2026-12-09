/**
 * CALL TIGER — PROPERTY SCHEMA HELPERS & STRICT CARD SPEC BUILDERS
 * Enforces exact patterns from project details-2.docx:
 * - Never displays blank / "nil" Sub Area or Project Name anywhere
 * - Exact 10-type spec matrices for [ LIST ], [ GRID ], and [ LIST PLAIN ]
 * - Unified area matching & hotline constants
 */

export const CALL_TIGER_PHONE = '9740402975';
export const CALL_TIGER_PHONE_DISPLAY = '+91 97404 02975';
export const CALL_TIGER_WHATSAPP = '919740402975';

/**
 * Returns true only if a field has meaningful user-entered text
 * (hides blank, null, undefined, "nil", "nill", "none", "n/a", "-")
 */
export function hasValidValue(val) {
  if (val === null || val === undefined) return false;
  const s = String(val).trim();
  if (!s) return false;
  const lower = s.toLowerCase();
  return !['nil', 'nill', 'null', 'none', 'n/a', 'na', '-'].includes(lower);
}

export function getCleanSubArea(prop) {
  return hasValidValue(prop?.subArea) ? String(prop.subArea).trim() : '';
}

export function getCleanProjectName(prop) {
  if (hasValidValue(prop?.projectName)) return String(prop.projectName).trim();
  if (hasValidValue(prop?.gatedCommunityName)) return String(prop.gatedCommunityName).trim();
  return '';
}

export function formatCrShort(priceCr) {
  const n = Number(priceCr);
  if (!n || isNaN(n)) return 'On Request';
  const clean = Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
  return `₹ ${clean} Cr`;
}

export function formatRsShort(priceCr) {
  const n = Number(priceCr);
  if (!n || isNaN(n)) return 'Price on Request';
  const clean = Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
  return `Rs ${clean} Cr`;
}

export function formatRentCompact(prop) {
  const raw = prop?.monthlyRent || prop?.rentalIncome || '';
  if (!raw) return '';
  return String(raw).trim();
}

/**
 * Classifies any property into one of the 10 exact templates from project details-2.docx
 */
export function getCardKind(prop) {
  if (!prop) return 'bungalow';
  const ft = prop.formType;
  const sc = prop.subCategory || '';

  if (ft === 'office_space' || sc === 'office_space' || sc === 'office_space_rent' || sc === 'office_space_sale') {
    if (
      prop.officeDealType === 'Rent' ||
      sc === 'office_space_rent' ||
      (prop.id && prop.id.toLowerCase().includes('rent')) ||
      (prop.title && prop.title.toLowerCase().includes('for rent') && !(Number(prop.priceCr) >= 1))
    ) {
      return 'office_rent';
    }
    return 'office_sale';
  }

  if (ft === 'land' || sc === 'land_parcel') return 'land';
  if (ft === 'commercial_building' || sc === 'commercial_building') return 'commercial_building';

  if (ft === 'site') {
    if (sc === 'commercial_site' || prop.primaryGroup === 'Commercial') return 'commercial_site';
    if (sc === 'gated_community_site' || prop.isGatedCommunity) return 'gated_site';
    return 'residential_site';
  }

  if (ft === 'flat' || sc === 'luxury_flat') return 'flat';

  if (ft === 'bungalow_building') {
    if (sc === 'gated_community_building' || prop.isGatedCommunity) return 'gated_building';
    return 'bungalow';
  }

  return 'bungalow';
}

/**
 * Exact header label per template from project details-2.docx
 */
export function getTemplateHeaderLabel(prop) {
  const kind = getCardKind(prop);
  const project = getCleanProjectName(prop);
  switch (kind) {
    case 'bungalow':
      return 'BUNGALOW / HOUSE';
    case 'residential_site':
      return 'RESIDENTIAL SITE';
    case 'commercial_building':
      return 'COMMERCIAL BUILDING';
    case 'commercial_site':
      return 'COMMERCIAL SITE / OLD HOUSE';
    case 'office_rent':
      return 'OFFICE SPACE RENT';
    case 'office_sale':
      return 'OFFICE SPACE SALE';
    case 'land': {
      const status = (prop.landType || 'LAND').replace(/\s*Land$/i, '').toUpperCase();
      return `LAND (${status})`;
    }
    case 'gated_building':
      return project ? `GATED COMMUNITY BUILDING (${project})` : 'GATED COMMUNITY BUILDING';
    case 'gated_site':
      return project ? `GATED COMMUNITY SITE (${project})` : 'GATED COMMUNITY SITE';
    case 'flat': {
      const ft = prop.flatType || (prop.isGatedCommunity ? 'Flats in Gated Community' : prop.builderFloor ? 'Flats Builder Floor' : 'Flats / Apartment');
      return ft.toUpperCase();
    }
    default:
      return (prop.primaryGroup || 'PROPERTY').toUpperCase();
  }
}

export const CATEGORY_FALLBACK_IMAGES = {
  office_rent: '/property-images/office-space.jpg',
  office_sale: '/property-images/office-space.jpg',
  commercial_building: '/property-images/commercial-building.jpg',
  commercial_site: '/property-images/commercial-site.jpg',
  bungalow: '/property-images/bungalow.jpg',
  flat: '/property-images/luxury-flat.jpg',
  gated_building: '/property-images/gated-community.jpg',
  gated_bungalow: '/property-images/gated-community.jpg',
  gated_site: '/property-images/gated-community.jpg',
  residential_site: '/property-images/residential-site.jpg',
  land: '/property-images/land-parcel.jpg'
};

/**
 * Returns the property's uploaded imageUrl if set, or its curated category photo.
 */
export function getPropertyImageUrl(prop) {
  if (prop && prop.imageUrl && String(prop.imageUrl).trim()) {
    return String(prop.imageUrl).trim();
  }
  const kind = getCardKind(prop || {});
  return CATEGORY_FALLBACK_IMAGES[kind] || '/property-images/commercial-building.jpg';
}

/**
 * Exact Hot Tag label per template from project details-2.docx
 */
export function getHotBadgeLabel(prop) {
  if (!prop?.hotCommercial && !prop?.hotResidential) return '';
  const kind = getCardKind(prop);
  switch (kind) {
    case 'residential_site':
      return 'HOT - SITE';
    case 'commercial_building':
    case 'commercial_site':
      return 'HOT - COM BUILD';
    case 'office_rent':
    case 'office_sale':
      return 'HOT - OFF SPACE';
    case 'land':
      return 'HOT - LAND';
    default:
      return prop.hotCommercial ? 'HOT - COM' : 'HOT - RESI';
  }
}

/**
 * Strict spec columns for [ LIST ], [ GRID ], and expanded [ LIST PLAIN ]
 * Matches every field table in project details-2.docx with zero extra clutter
 */
export function getStrictSpecs(prop) {
  const kind = getCardKind(prop);
  const specs = [];

  if (kind === 'bungalow' || kind === 'gated_building') {
    if (prop.bhk) specs.push({ label: 'BHK', value: prop.bhk });
    if (prop.plotArea) specs.push({ label: 'PLOT SIZE', value: `${Number(prop.plotArea).toLocaleString('en-IN')} sft` });
    if (prop.builtUpArea) specs.push({ label: 'BUILT UP', value: `${Number(prop.builtUpArea).toLocaleString('en-IN')} sft` });
    if (prop.facing) specs.push({ label: 'FACING', value: prop.facing });
    specs.push({ label: 'SALE PRICE', value: formatCrShort(prop.priceCr), isPrice: true });
  } else if (kind === 'residential_site' || kind === 'gated_site') {
    const plotSqft = Number(prop.plotSize || prop.plotArea) || 0;
    if (plotSqft) specs.push({ label: 'PLOT SIZE', value: `${plotSqft.toLocaleString('en-IN')} sft` });
    if (prop.dimensions) specs.push({ label: 'DIMENSION', value: prop.dimensions });
    if (prop.facing) specs.push({ label: 'FACING', value: prop.facing });
    specs.push({ label: 'SALE PRICE', value: formatCrShort(prop.priceCr), isPrice: true });
  } else if (kind === 'commercial_building') {
    const plotSqft = Number(prop.plotArea || prop.plotSize) || 0;
    if (plotSqft) specs.push({ label: 'PLOT SIZE', value: `${plotSqft.toLocaleString('en-IN')} sft` });
    if (prop.builtUpArea) specs.push({ label: 'BUILT UP', value: `${Number(prop.builtUpArea).toLocaleString('en-IN')} sft` });
    const rent = formatRentCompact(prop);
    if (rent) specs.push({ label: 'MONTHLY RENT', value: rent });
    specs.push({ label: 'SALE PRICE', value: formatCrShort(prop.priceCr), isPrice: true });
  } else if (kind === 'commercial_site') {
    const plotSqft = Number(prop.plotSize || prop.plotArea) || 0;
    if (plotSqft) specs.push({ label: 'PLOT SIZE', value: `${plotSqft.toLocaleString('en-IN')} sft` });
    if (prop.dimensions) specs.push({ label: 'DIMENSION', value: prop.dimensions });
    if (prop.facing) specs.push({ label: 'FACING', value: prop.facing });
    if (prop.roadWidth) specs.push({ label: 'ROAD WIDTH', value: prop.roadWidth });
    specs.push({ label: 'SALE PRICE', value: formatCrShort(prop.priceCr), isPrice: true });
  } else if (kind === 'office_rent') {
    if (prop.workstations) specs.push({ label: 'WORK STATION', value: `${prop.workstations} Seats` });
    if (prop.coveredArea) specs.push({ label: 'COVERED AREA', value: `${Number(prop.coveredArea).toLocaleString('en-IN')} sft` });
    if (prop.carPark !== undefined && prop.carPark !== '' && Number(prop.carPark) > 0) {
      specs.push({ label: 'CAR PARK', value: `${prop.carPark}` });
    }
    const rent = formatRentCompact(prop) || (prop.priceCr ? formatCrShort(prop.priceCr) : 'On Request');
    specs.push({ label: 'MONTHLY RENT', value: rent, isPrice: true });
    const bldg = prop.buildingType || prop.buildingName || '';
    if (hasValidValue(bldg)) specs.push({ label: 'BUILDING', value: bldg });
  } else if (kind === 'office_sale') {
    if (prop.workstations) specs.push({ label: 'WORK STATION', value: `${prop.workstations} Seats` });
    if (prop.coveredArea) specs.push({ label: 'COVERED AREA', value: `${Number(prop.coveredArea).toLocaleString('en-IN')} sft` });
    if (prop.carPark !== undefined && prop.carPark !== '' && Number(prop.carPark) > 0) {
      specs.push({ label: 'CAR PARK', value: `${prop.carPark}` });
    }
    const rent = formatRentCompact(prop);
    if (rent) specs.push({ label: 'MONTHLY RENT', value: rent });
    specs.push({ label: 'SALE PRICE', value: formatCrShort(prop.priceCr), isPrice: true });
    const bldg = prop.buildingType || prop.buildingName || '';
    if (hasValidValue(bldg)) specs.push({ label: 'BUILDING', value: bldg });
  } else if (kind === 'land') {
    if (prop.landType) specs.push({ label: 'CLASSIFICATION', value: prop.landType.replace(/\s*Land$/i, '') });
    const extentParts = [];
    if (prop.acres) extentParts.push(`${prop.acres} Acres`);
    if (prop.guntas) extentParts.push(`${prop.guntas} Guntas`);
    if (!extentParts.length && prop.sqFeet) extentParts.push(`${Number(prop.sqFeet).toLocaleString('en-IN')} sq.ft`);
    if (extentParts.length) specs.push({ label: 'EXTENT', value: extentParts.join(' ') });
    if (prop.roadWidth) specs.push({ label: 'ROAD WIDTH', value: prop.roadWidth });
    if (prop.frontage) specs.push({ label: 'FRONTAGE', value: prop.frontage });
    if (prop.surveyNo) specs.push({ label: 'SURVEY NO', value: prop.surveyNo });
    specs.push({ label: 'SALE PRICE', value: formatCrShort(prop.priceCr), isPrice: true });
  } else if (kind === 'flat') {
    if (prop.bhk) specs.push({ label: 'BHK', value: prop.bhk });
    const sba = Number(prop.superBuiltUpArea || prop.builtUpArea || prop.coveredArea) || 0;
    if (sba) specs.push({ label: 'SUPER BUILT UP', value: `${sba.toLocaleString('en-IN')} sft` });
    const floorVal = prop.floor || prop.builderFloor || '';
    if (hasValidValue(floorVal)) specs.push({ label: 'FLOOR', value: floorVal });
    if (prop.facing) specs.push({ label: 'FACING', value: prop.facing });
    specs.push({ label: 'SALE PRICE', value: formatCrShort(prop.priceCr), isPrice: true });
  }

  return specs;
}

/**
 * Exact 2-line [ LIST PLAIN ] summary matching project details-2.docx
 */
export function getPlainSummary(prop) {
  const kind = getCardKind(prop);
  const project = getCleanProjectName(prop);
  const area = prop.area || '';
  const priceText = formatRsShort(prop.priceCr);

  switch (kind) {
    case 'bungalow': {
      const bhkText = prop.bhk ? `${prop.bhk} ` : '';
      const plot = prop.plotArea ? `Plot area ${Number(prop.plotArea).toLocaleString('en-IN')} sft` : '';
      return {
        headline: `Residential ${bhkText}Bungalow ${area}`.trim(),
        metaLine: [plot, priceText].filter(Boolean).join('  •  ')
      };
    }
    case 'commercial_building': {
      const plot = prop.plotArea ? `Plot area ${Number(prop.plotArea).toLocaleString('en-IN')} sft` : '';
      return {
        headline: `Commercial Building, ${area}`,
        metaLine: [plot, priceText].filter(Boolean).join('  •  ')
      };
    }
    case 'residential_site': {
      const plot = (prop.plotSize || prop.plotArea) ? `Plot area ${Number(prop.plotSize || prop.plotArea).toLocaleString('en-IN')} sft` : '';
      return {
        headline: `Residential Plot ${area}`,
        metaLine: [plot, priceText].filter(Boolean).join('  •  ')
      };
    }
    case 'commercial_site': {
      const plot = (prop.plotSize || prop.plotArea) ? `Plot area ${Number(prop.plotSize || prop.plotArea).toLocaleString('en-IN')} sft` : '';
      return {
        headline: `Commercial Plot ${area}`,
        metaLine: [plot, priceText].filter(Boolean).join('  •  ')
      };
    }
    case 'office_rent': {
      const ws = prop.workstations ? `Workstation ${prop.workstations}` : '';
      const rent = formatRentCompact(prop) ? `Rent ${formatRentCompact(prop)}` : priceText;
      return {
        headline: `Office Space Rent ${area}${project ? ` (${project})` : ''}`,
        metaLine: [ws, rent].filter(Boolean).join('  •  ')
      };
    }
    case 'office_sale': {
      const ws = prop.workstations ? `Workstation ${prop.workstations} seats` : '';
      return {
        headline: `Office Space Sale ${area}${project ? ` (${project})` : ''}`,
        metaLine: [ws, priceText].filter(Boolean).join('  •  ')
      };
    }
    case 'land': {
      const status = (prop.landType || '').replace(/\s*Land$/i, '').toLowerCase();
      const extent = prop.acres ? `Extent ${prop.acres} acres${prop.guntas ? ` ${prop.guntas} guntas` : ''}` : prop.sqFeet ? `Extent ${Number(prop.sqFeet).toLocaleString('en-IN')} sft` : '';
      return {
        headline: `Land ${status ? status + ' ' : ''}${area}`.trim(),
        metaLine: [extent, priceText].filter(Boolean).join('  •  ')
      };
    }
    case 'gated_site': {
      const plot = (prop.plotSize || prop.plotArea) ? `Plot area ${Number(prop.plotSize || prop.plotArea).toLocaleString('en-IN')} sft` : '';
      return {
        headline: `Gated Community Site${project ? ` (${project})` : ''} ${area}`,
        metaLine: [plot, priceText].filter(Boolean).join('  •  ')
      };
    }
    case 'gated_building': {
      const plot = prop.plotArea ? `Plot area ${Number(prop.plotArea).toLocaleString('en-IN')} sft` : '';
      return {
        headline: `Gated Community Bungalow${project ? ` (${project})` : ''} ${area}`,
        metaLine: [plot, priceText].filter(Boolean).join('  •  ')
      };
    }
    case 'flat': {
      const sba = Number(prop.superBuiltUpArea || prop.builtUpArea || prop.coveredArea) || 0;
      const sbaText = sba ? `Super built up ${sba.toLocaleString('en-IN')} sft` : '';
      return {
        headline: `Flats${project ? ` (${project})` : ''} ${area}`,
        metaLine: [sbaText, priceText].filter(Boolean).join('  •  ')
      };
    }
    default:
      return {
        headline: `${prop.title || area}`,
        metaLine: priceText
      };
  }
}

/**
 * Matches a property against an area pill (handles short names like "RMV", "MG Road", "Defence Colony", etc.)
 */
export function matchesLocality(prop, selectedArea) {
  if (!selectedArea || selectedArea === 'ALL') return true;
  const target = selectedArea.toLowerCase().trim();
  const propArea = (prop.area || '').toLowerCase();
  const propSub = getCleanSubArea(prop).toLowerCase();

  // Normalize MG Road / M G Road
  const norm = (s) => s.replace(/\./g, '').replace(/\s+/g, ' ').trim();
  const nTarget = norm(target);
  const nArea = norm(propArea);
  const nSub = norm(propSub);

  if (nArea === nTarget || nArea.includes(nTarget) || nTarget.includes(nArea)) return true;
  if (nSub && (nSub === nTarget || nSub.includes(nTarget))) return true;

  // Special aliases from Bangalore localities
  if (nTarget === 'm g road' || nTarget === 'mg road') {
    return nArea.includes('mg road') || nArea.includes('m g road') || nArea.includes('cbd');
  }
  if (nTarget === 'coxtown' || nTarget === 'cox town') {
    return nArea.includes('cox town') || nArea.includes('coxtown');
  }
  if (nTarget === 'sadashivnagar' || nTarget === 'sadashivanagar') {
    return nArea.includes('sadashiv');
  }
  return false;
}
