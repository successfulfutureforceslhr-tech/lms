"use client";

/**
 * SITE / PDF BRAND SETTINGS (editable from Admin -> "Brand & PDF")
 * ---------------------------------------------------------------
 * constants.ts holds the built-in defaults. Whatever the admin saves here
 * overrides them in the browser: navbar, footer, WhatsApp links, video
 * watermark and every printable PDF (verbal / non-verbal / academic / roll slip).
 *
 * Demo-level storage (localStorage), same as the other admin tools.
 */
import { useEffect, useState } from 'react';
import { ACADEMY_CONFIG } from '@/lib/constants';

export interface SiteSettings {
  name: string;
  shortName: string;
  logoPrimary: string;
  logoAccent: string;
  tagline: string;
  /** Uploaded logo as a data URL ('' = use the text wordmark). */
  logoImage: string;
  /** WhatsApp number as typed by the admin (any format). */
  whatsapp: string;
  email: string;
  domain: string;
  pdfFooterNote: string;
  /** Faint logo/brand watermark behind PDF pages. */
  pdfWatermark: boolean;
  /** Print the payment accounts at the bottom of PDFs. */
  pdfShowPayment: boolean;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  name: ACADEMY_CONFIG.name,
  shortName: ACADEMY_CONFIG.shortName,
  logoPrimary: ACADEMY_CONFIG.logo.primary,
  logoAccent: ACADEMY_CONFIG.logo.accent,
  tagline: ACADEMY_CONFIG.logo.tagline,
  logoImage: '/logo.png',
  whatsapp: ACADEMY_CONFIG.phone,
  email: ACADEMY_CONFIG.supportEmail,
  domain: ACADEMY_CONFIG.domain,
  pdfFooterNote: 'Study material for enrolled candidates only. Sharing or reselling without permission is not allowed.',
  pdfWatermark: true,
  pdfShowPayment: true
};

const SETTINGS_KEY = 'sf_site_settings';
export const SETTINGS_UPDATED_EVENT = 'sf_settings_changed';

/** "0309 5150830", "+92 309 5150830", "3095150830" -> "923095150830" */
export function normalizeWhatsApp(input: string): string {
  let digits = (input || '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = '92' + digits.slice(1);
  else if (digits.length === 10 && digits.startsWith('3')) digits = '92' + digits;
  return digits;
}

export function isValidWhatsApp(input: string): boolean {
  return /^\d{10,15}$/.test(normalizeWhatsApp(input));
}

export function formatPhone(raw: string): string {
  if (raw.startsWith('92') && raw.length === 12) return `+92 ${raw.slice(2, 5)} ${raw.slice(5)}`;
  return raw ? `+${raw}` : '';
}

export function getSiteSettings(): SiteSettings {
  if (typeof window === 'undefined') return DEFAULT_SITE_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    const saved = JSON.parse(raw) as Partial<SiteSettings>;
    return { ...DEFAULT_SITE_SETTINGS, ...saved };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

/** Throws a readable Error when the browser cannot store the settings (e.g. logo too large). */
export function saveSiteSettings(next: SiteSettings): SiteSettings {
  const clean: SiteSettings = {
    ...next,
    name: next.name.trim() || DEFAULT_SITE_SETTINGS.name,
    shortName: next.shortName.trim() || DEFAULT_SITE_SETTINGS.shortName,
    logoPrimary: next.logoPrimary.trim(),
    logoAccent: next.logoAccent.trim(),
    tagline: next.tagline.trim(),
    whatsapp: next.whatsapp.trim() || DEFAULT_SITE_SETTINGS.whatsapp,
    email: next.email.trim(),
    domain: next.domain.trim(),
    pdfFooterNote: next.pdfFooterNote.trim()
  };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(clean));
  } catch {
    throw new Error('Could not save: browser storage is full. Try a smaller logo image.');
  }
  window.dispatchEvent(new Event(SETTINGS_UPDATED_EVENT));
  return clean;
}

export function resetSiteSettings(): SiteSettings {
  try {
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(SETTINGS_UPDATED_EVENT));
  return DEFAULT_SITE_SETTINGS;
}

/** Same shape the components already use from ACADEMY_CONFIG, plus the PDF extras. */
export interface Brand {
  name: string;
  shortName: string;
  logo: { primary: string; accent: string; tagline: string };
  logoImage: string;
  domain: string;
  phone: string;
  phoneRaw: string;
  whatsappUrl: string;
  supportEmail: string;
  motto: string;
  currency: string;
  leadInstructor: string;
  pdfFooterNote: string;
  pdfWatermark: boolean;
  pdfShowPayment: boolean;
}

export function resolveBrand(s: SiteSettings): Brand {
  const phoneRaw = normalizeWhatsApp(s.whatsapp) || ACADEMY_CONFIG.phoneRaw;
  return {
    name: s.name,
    shortName: s.shortName,
    logo: { primary: s.logoPrimary, accent: s.logoAccent, tagline: s.tagline },
    logoImage: s.logoImage,
    domain: s.domain,
    phone: formatPhone(phoneRaw),
    phoneRaw,
    whatsappUrl: `https://wa.me/${phoneRaw}`,
    supportEmail: s.email,
    motto: ACADEMY_CONFIG.motto,
    currency: ACADEMY_CONFIG.currency,
    leadInstructor: ACADEMY_CONFIG.leadInstructor,
    pdfFooterNote: s.pdfFooterNote,
    pdfWatermark: s.pdfWatermark,
    pdfShowPayment: s.pdfShowPayment
  };
}

/**
 * Live brand for client components. Starts with the built-in defaults (matches the
 * server render) and switches to the admin's saved values right after mount.
 */
export function useBrand(): Brand {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    const sync = () => setSettings(getSiteSettings());
    sync();
    window.addEventListener(SETTINGS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SETTINGS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return resolveBrand(settings);
}

/**
 * Reads an image file and returns a small data URL suitable for localStorage.
 * Raster images are scaled down to at most 480px; SVG is kept as-is (max 150 KB).
 */
export function fileToLogoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpe?g|webp|svg\+xml)$/.test(file.type)) {
      reject(new Error('Please choose a PNG, JPG, WEBP or SVG image.'));
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      reject(new Error('Image is too large. Please choose a file under 3 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.onload = () => {
      const dataUrl = String(reader.result);
      if (file.type === 'image/svg+xml') {
        if (dataUrl.length > 150 * 1024) reject(new Error('SVG is too large (max 150 KB). Use a PNG instead.'));
        else resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('This image could not be opened.'));
      img.onload = () => {
        const max = 480;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image processing is not available in this browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
