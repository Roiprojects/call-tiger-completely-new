/**
 * EXECUTIVE PDF DOSSIER GENERATOR
 * Strictly aligned with project details-2.docx:
 * - Prints Area, Sub Area (ONLY if non-blank/non-nil), Project Name (ONLY if non-blank/non-nil)
 * - Embeds real property photos (admin-uploaded imageUrl first, category architectural photo fallback)
 * - Sanitizes Unicode characters (e.g. ₹ -> Rs.) so jsPDF Helvetica NEVER breaks spacing or clips text
 * - Structured spec grid cards, clickable Google Maps links, and consistent page numbers (Page X of Y)
 * - Displays Call Tiger hotline +91 97404 02975 (never private broker/owner phones)
 */
import { jsPDF } from 'jspdf';
import {
  CALL_TIGER_PHONE_DISPLAY,
  getCleanSubArea,
  getCleanProjectName,
  getTemplateHeaderLabel,
  getCardKind,
  getStrictSpecs,
  formatCrShort
} from './propertyHelpers.js';

const CATEGORY_IMAGE_MAP = {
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

const imageDataCache = new Map();

/**
 * Sanitize text for jsPDF standard WinAnsi Helvetica font.
 * Eliminates the ₹ (\u20B9) UTF-16 kerning/clipping bug completely.
 */
export function sanitizePdfText(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(/\u20B9\s*/g, 'Rs. ')
    .replace(/\u2022/g, '|')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00D7/g, 'x')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\n]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/**
 * Render an Image element center-cropped (cover) into a 3:2 JPEG dataURL
 */
function imageElementToCoverDataUrl(img, targetW = 600, targetH = 400) {
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');

  const srcW = img.naturalWidth || img.width || targetW;
  const srcH = img.naturalHeight || img.height || targetH;
  const targetRatio = targetW / targetH;
  const srcRatio = srcW / srcH;

  let sx = 0;
  let sy = 0;
  let sWidth = srcW;
  let sHeight = srcH;

  if (srcRatio > targetRatio) {
    sWidth = srcH * targetRatio;
    sx = (srcW - sWidth) / 2;
  } else {
    sHeight = srcW / targetRatio;
    sy = (srcH - sHeight) / 2;
  }

  ctx.fillStyle = '#141821';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);
  return canvas.toDataURL('image/jpeg', 0.85);
}

/**
 * Fallback sleek architectural card placeholder if image loading ever fails offline
 */
function buildFallbackPlaceholderDataUrl(label) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 600, 400);
  grad.addColorStop(0, '#141821');
  grad.addColorStop(1, '#263042');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 600, 400);

  ctx.strokeStyle = 'rgba(212, 168, 83, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 560, 360);

  ctx.fillStyle = '#E5B45B';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CALL TIGER', 300, 185);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 18px sans-serif';
  ctx.fillText(sanitizePdfText(label || 'VERIFIED PROPERTY').slice(0, 32), 300, 225);

  return canvas.toDataURL('image/jpeg', 0.85);
}

function loadImageAsDataUrl(src) {
  if (!src || typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(null);
  }
  if (imageDataCache.has(src)) {
    return Promise.resolve(imageDataCache.get(src));
  }
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = setTimeout(() => resolve(null), 5000);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const dataUrl = imageElementToCoverDataUrl(img, 600, 400);
        imageDataCache.set(src, dataUrl);
        resolve(dataUrl);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

async function resolvePropertyImageDataUrl(prop) {
  // 1. Admin-uploaded or property-specific image first
  if (prop.imageUrl && String(prop.imageUrl).trim()) {
    const customImg = await loadImageAsDataUrl(String(prop.imageUrl).trim());
    if (customImg) return customImg;
  }

  // 2. Category architectural photo from /public/property-images/
  const kind = getCardKind(prop);
  const categorySrc = CATEGORY_IMAGE_MAP[kind] || '/property-images/commercial-building.jpg';
  const catImg = await loadImageAsDataUrl(categorySrc);
  if (catImg) return catImg;

  // 3. Guaranteed offline fallback
  return buildFallbackPlaceholderDataUrl(getTemplateHeaderLabel(prop));
}

export async function generatePdfDossier({ properties, area, division, autoSave = true }) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182mm
  const footerReserve = 18;

  // Pre-load all property images in parallel for fast, smooth PDF rendering
  const imageDataUrls = await Promise.all(
    properties.map((prop) => resolvePropertyImageDataUrl(prop))
  );

  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  let y = 0;

  function renderMiniPageHeader() {
    doc.setFillColor(20, 24, 33);
    doc.rect(0, 0, pageWidth, 12, 'F');
    doc.setFillColor(198, 146, 46);
    doc.rect(0, 12, pageWidth, 0.8, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(229, 180, 91);
    doc.text('CALL TIGER REAL ESTATE NETWORK  |  CONFIDENTIAL PROPERTY REPORT', margin, 7.6);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(226, 232, 240);
    doc.text(sanitizePdfText(`Call / WhatsApp: ${CALL_TIGER_PHONE_DISPLAY}`), pageWidth - margin, 7.6, { align: 'right' });
    y = 18;
  }

  function ensureSpace(requiredHeight) {
    if (y + requiredHeight > pageHeight - footerReserve) {
      doc.addPage();
      renderMiniPageHeader();
    }
  }

  // =========================================================================
  // COVER HEADER BANNER (Page 1)
  // =========================================================================
  doc.setFillColor(20, 24, 33);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Gold accent strip below dark header
  doc.setFillColor(198, 146, 46);
  doc.rect(0, 34, pageWidth, 1.4, 'F');

  // Brand title left
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(248, 245, 238);
  doc.text('CALL TIGER', margin, 15.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(229, 180, 91);
  doc.text('MANJUNATH T R  |  DIRECT & PARTNER REAL ESTATE NETWORK', margin, 22.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(186, 195, 210);
  doc.text('Bangalore Verified Commercial, Office Space, Land & Luxury Residential Portfolio', margin, 28.5);

  // Hotline box right
  const badgeW = 58;
  const badgeX = pageWidth - margin - badgeW;
  doc.setFillColor(34, 41, 56);
  doc.setDrawColor(198, 146, 46);
  doc.setLineWidth(0.35);
  doc.roundedRect(badgeX, 8, badgeW, 18, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(229, 180, 91);
  doc.text('DIRECT ADVISORY HOTLINE', badgeX + badgeW / 2, 13.5, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(sanitizePdfText(CALL_TIGER_PHONE_DISPLAY), badgeX + badgeW / 2, 19.5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(186, 195, 210);
  doc.text(`Issued: ${generatedDate}`, badgeX + badgeW / 2, 24, { align: 'center' });

  // Portfolio Summary Bar
  y = 40;
  const summaryText = sanitizePdfText(
    `Portfolio: ${area || 'All Bangalore'}   |   Filter: ${division || 'All Divisions'}   |   Total Listings: ${properties.length}`
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  const summaryLines = doc.splitTextToSize(summaryText, contentWidth - 10);
  const summaryBoxH = Math.max(9.5, summaryLines.length * 4.4 + 4.5);

  doc.setFillColor(250, 247, 240);
  doc.setDrawColor(226, 216, 198);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, summaryBoxH, 2, 2, 'FD');

  doc.setTextColor(40, 44, 52);
  doc.text(summaryLines, margin + 5, y + 6.2);
  y += summaryBoxH + 6;

  // =========================================================================
  // PROPERTY CARDS
  // =========================================================================
  const cardPad = 4.5;
  const imgW = 54;
  const imgH = 36; // Crisp 3:2 landscape
  const gapAfterImg = 5;
  const rightColW = contentWidth - cardPad * 2 - imgW - gapAfterImg - 1.5; // ~112.5mm

  properties.forEach((prop, idx) => {
    const headerLabel = sanitizePdfText(getTemplateHeaderLabel(prop));
    const subArea = sanitizePdfText(getCleanSubArea(prop));
    const projectName = sanitizePdfText(getCleanProjectName(prop));
    const mandateLabel = (prop.mandate || 'Direct').toLowerCase() === 'indirect' ? 'INDIRECT LISTING' : 'DIRECT LISTING';
    const isDirect = mandateLabel === 'DIRECT LISTING';
    const isHot = Boolean(prop.hotCommercial || prop.hotResidential);
    const priceText = sanitizePdfText(formatCrShort(prop.priceCr));

    // Sanitize all specs cleanly
    const rawSpecs = getStrictSpecs(prop);
    const specs = rawSpecs.map((s) => ({
      label: sanitizePdfText(s.label).toUpperCase(),
      value: sanitizePdfText(s.value)
    }));

    // Pre-calculate Right-column text wrapping (price is on badge row above, so title gets full rightColW)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    const titleLines = doc.splitTextToSize(`${idx + 1}. ${headerLabel}`, rightColW);

    const propHeadline = sanitizePdfText(prop.title || '');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const headlineLines = propHeadline
      ? doc.splitTextToSize(propHeadline, rightColW)
      : [];

    const locParts = [
      `AREA: ${sanitizePdfText(prop.area || '-')}`,
      subArea ? `SUB AREA: ${subArea}` : '',
      projectName ? `PROJECT: ${projectName}` : ''
    ].filter(Boolean);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    const locLines = doc.splitTextToSize(locParts.join('  |  '), rightColW);

    // Height of right-column content (badge row + title + headline + location)
    const rightHeaderH =
      6.5 + // badge row
      titleLines.length * 4.6 + 1.5 +
      (headlineLines.length > 0 ? headlineLines.length * 3.8 + 1.5 : 0) +
      locLines.length * 3.9 + 1;

    const topSectionH = Math.max(imgH, rightHeaderH);

    // Pre-calculate Structured Spec Grid (3 cols per row, dynamic height per row so nothing ever clips)
    const specCols = specs.length <= 2 ? Math.max(specs.length, 1) : 3;
    const specGap = 2.5;
    const innerFullW = contentWidth - cardPad * 2 - 1.5;
    const cellW = (innerFullW - specGap * (specCols - 1)) / specCols;

    const specRows = [];
    for (let i = 0; i < specs.length; i += specCols) {
      const rowItems = specs.slice(i, i + specCols).map((item) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        const valLines = doc.splitTextToSize(item.value || '-', cellW - 5);
        return { ...item, valLines };
      });
      const maxValLines = Math.max(...rowItems.map((r) => r.valLines.length), 1);
      const rowH = 5.5 + maxValLines * 3.8 + 2.5;
      specRows.push({ items: rowItems, rowH });
    }
    const specGridH = specRows.reduce((sum, r) => sum + r.rowH + specGap, 0);

    // Pre-calculate Details wrapping
    const cleanDetails = sanitizePdfText(prop.details || '');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const detailLines = cleanDetails
      ? doc.splitTextToSize(`Details: ${cleanDetails}`, innerFullW)
      : [];
    const detailH = detailLines.length > 0 ? detailLines.length * 3.9 + 3 : 0;

    // Pre-calculate Google Maps pin line
    const cleanLocUrl = sanitizePdfText(prop.googleLocation || '');
    const locUrlH = cleanLocUrl ? 5.2 : 0;

    const totalCardH =
      cardPad +
      topSectionH +
      (specGridH > 0 ? 4 + specGridH : 0) +
      (detailH > 0 ? 2 + detailH : 0) +
      locUrlH +
      cardPad;

    // Ensure whole card fits cleanly on page without splitting
    ensureSpace(totalCardH + 5);

    const cardStartY = y;
    const cardLeft = margin;
    const innerLeft = cardLeft + cardPad + 1.5;

    // Card Container Background & Border
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(220, 214, 202);
    doc.setLineWidth(0.35);
    doc.roundedRect(cardLeft, cardStartY, contentWidth, totalCardH, 2.5, 2.5, 'FD');

    // Left Colored Accent Stripe
    if (isHot) {
      doc.setFillColor(201, 42, 42); // Hot crimson
    } else if (isDirect) {
      doc.setFillColor(198, 146, 46); // Call Tiger Gold
    } else {
      doc.setFillColor(37, 99, 235); // Partner Blue
    }
    doc.roundedRect(cardLeft, cardStartY, 2.2, totalCardH, 1, 1, 'F');

    // 1. Property Image Thumbnail (Left)
    const imgX = innerLeft;
    const imgY = cardStartY + cardPad;
    const imgData = imageDataUrls[idx];
    if (imgData) {
      try {
        doc.addImage(imgData, 'JPEG', imgX, imgY, imgW, imgH, undefined, 'FAST');
      } catch {
        doc.setFillColor(24, 29, 39);
        doc.rect(imgX, imgY, imgW, imgH, 'F');
      }
    }
    doc.setDrawColor(210, 204, 192);
    doc.setLineWidth(0.3);
    doc.rect(imgX, imgY, imgW, imgH, 'S');

    // 2. Right Header Column (Badges, Price, Title, Location)
    const rightX = imgX + imgW + gapAfterImg;
    let ry = cardStartY + cardPad + 0.5;

    // Badges Row (ID + Mandate + optional HOT)
    let bx = rightX;
    const drawPill = (text, bgRGB, fgRGB) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.6);
      const tw = doc.getTextWidth(text);
      const pw = tw + 4.4;
      doc.setFillColor(bgRGB[0], bgRGB[1], bgRGB[2]);
      doc.roundedRect(bx, ry, pw, 4.8, 1.2, 1.2, 'F');
      doc.setTextColor(fgRGB[0], fgRGB[1], fgRGB[2]);
      doc.text(text, bx + 2.2, ry + 3.4);
      bx += pw + 2;
    };

    drawPill(sanitizePdfText(prop.id || 'CT-ID'), [241, 245, 249], [30, 41, 59]);
    drawPill(
      isDirect ? 'DIRECT' : 'INDIRECT',
      isDirect ? [220, 252, 231] : [219, 234, 254],
      isDirect ? [21, 128, 61] : [29, 78, 216]
    );
    if (isHot) {
      drawPill('HOT DEAL', [254, 226, 226], [185, 28, 28]);
    }

    // Price on Top Right of card
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(29, 78, 216);
    doc.text(priceText, cardLeft + contentWidth - cardPad, ry + 4.2, { align: 'right' });

    ry += 7.2;

    // Category Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(20, 24, 33);
    doc.text(titleLines, rightX, ry + 2.5);
    ry += titleLines.length * 4.6 + 1.5;

    // Property Headline
    if (headlineLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      doc.text(headlineLines, rightX, ry + 2);
      ry += headlineLines.length * 3.8 + 1.5;
    }

    // Location Line (Area + Sub Area + Project Name)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(148, 104, 28);
    doc.text(locLines, rightX, ry + 2);

    // 3. Structured Spec Grid Below Header Row
    let cy = cardStartY + cardPad + topSectionH + 4;

    specRows.forEach((row) => {
      row.items.forEach((cell, cIdx) => {
        const cx = innerLeft + cIdx * (cellW + specGap);
        doc.setFillColor(248, 246, 241);
        doc.setDrawColor(232, 226, 214);
        doc.setLineWidth(0.25);
        doc.roundedRect(cx, cy, cellW, row.rowH, 1.4, 1.4, 'FD');

        // Spec label
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(115, 120, 130);
        doc.text(cell.label, cx + 2.5, cy + 4.1);

        // Spec value (wrapped safely inside cell)
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(24, 28, 36);
        doc.text(cell.valLines, cx + 2.5, cy + 8.3);
      });
      cy += row.rowH + specGap;
    });

    // 4. Property Description Details
    if (detailLines.length > 0) {
      cy += 1.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(55, 65, 81);
      doc.text(detailLines, innerLeft, cy + 2.4);
      cy += detailLines.length * 3.9 + 2.2;
    }

    // 5. Clickable Google Maps Pin Link
    if (cleanLocUrl) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(29, 78, 216);
      const pinPrefix = 'Location Map Pin: ';
      doc.text(pinPrefix, innerLeft, cy + 2.2);
      const prefixW = doc.getTextWidth(pinPrefix);
      const displayUrl =
        cleanLocUrl.length > 72 ? `${cleanLocUrl.slice(0, 69)}...` : cleanLocUrl;
      doc.setFont('helvetica', 'normal');
      if (typeof doc.textWithLink === 'function' && /^https?:\/\//i.test(cleanLocUrl)) {
        doc.textWithLink(displayUrl, innerLeft + prefixW, cy + 2.2, { url: cleanLocUrl });
      } else {
        doc.text(displayUrl, innerLeft + prefixW, cy + 2.2);
      }
    }

    y = cardStartY + totalCardH + 5;
  });

  // =========================================================================
  // CLOSING ADVISORY & PRIVACY DISCLAIMER BOX
  // =========================================================================
  const disclaimerText = sanitizePdfText(
    `Call Tiger Direct & Partner Network (${CALL_TIGER_PHONE_DISPLAY}): Owner and partner consultant mobile numbers are kept strictly private. If any buyer or fellow agent shows interest in any property above, Call Tiger will connect you directly with the concerned party.`
  );
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.8);
  const discLines = doc.splitTextToSize(disclaimerText, contentWidth - 10);
  const discBoxH = discLines.length * 4 + 7;

  ensureSpace(discBoxH + 4);
  doc.setFillColor(250, 247, 240);
  doc.setDrawColor(226, 216, 198);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, discBoxH, 2, 2, 'FD');

  doc.setTextColor(85, 85, 85);
  doc.text(discLines, margin + 5, y + 5.5);

  // =========================================================================
  // PAGE NUMBERS & CONSISTENT FOOTER ON EVERY PAGE
  // =========================================================================
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(220, 214, 202);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(120, 120, 120);
    doc.text(
      sanitizePdfText(`CALL TIGER  |  Manjunath T R  |  ${CALL_TIGER_PHONE_DISPLAY}`),
      margin,
      pageHeight - 8.5
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 8.5, {
      align: 'right'
    });
  }

  const fileName = `Call_Tiger_${(area || 'Bangalore').replace(/[^a-zA-Z0-9]/g, '_')}_Properties.pdf`;
  if (autoSave) {
    doc.save(fileName);
  }
  return doc;
}
