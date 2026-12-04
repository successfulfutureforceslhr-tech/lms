"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Save, RotateCcw, Upload, Trash2, AlertCircle, CheckCircle2, MessageCircle } from 'lucide-react';
import {
  DEFAULT_SITE_SETTINGS,
  fileToLogoDataUrl,
  getSiteSettings,
  isValidWhatsApp,
  normalizeWhatsApp,
  formatPhone,
  resetSiteSettings,
  resolveBrand,
  saveSiteSettings,
  type SiteSettings
} from '@/lib/site-settings';
import { usePaymentAccounts } from '@/lib/admin-store';
import { PdfBrandHeader, PdfBrandFooter, PdfWatermark } from '@/components/pdf/PdfBrand';
import PaymentAccountsEditor from '@/components/admin/PaymentAccountsEditor';

const inputCls = 'w-full px-3 py-2 rounded-lg border border-gray-300 text-xs bg-white focus:ring-2 focus:ring-accent focus:border-transparent outline-none';

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="font-bold text-gray-700 block mb-1 text-xs">
      {children}
    </label>
  );
}

export default function BrandSettingsPanel({ onToast }: { onToast: (message: string) => void }) {
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [dirty, setDirty] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const accounts = usePaymentAccounts();

  useEffect(() => {
    setForm(getSiteSettings());
  }, []);

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const waOk = isValidWhatsApp(form.whatsapp);
  const waNumber = normalizeWhatsApp(form.whatsapp);
  const previewBrand = resolveBrand(form);

  const onLogoFile = async (file: File | undefined) => {
    if (!file) return;
    setLogoError(null);
    try {
      set('logoImage', await fileToLogoDataUrl(file));
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'Could not use this image.');
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      onToast('Brand name cannot be empty.');
      return;
    }
    if (!waOk) {
      onToast('Enter a valid WhatsApp number (for example 0309 5150830).');
      return;
    }
    try {
      setForm(saveSiteSettings(form));
      setDirty(false);
      onToast('Brand & PDF settings saved. Navbar, footer, WhatsApp links and all PDFs are updated.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not save settings.');
    }
  };

  const reset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setForm(resetSiteSettings());
    setDirty(false);
    setConfirmReset(false);
    onToast('Brand & PDF settings reset to the built-in defaults.');
  };

  return (
    <div className="space-y-6" data-testid="brand-settings">
      <form onSubmit={save} className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-gray-900">Brand &amp; PDF Settings</h3>
            <p className="text-xs text-gray-500 max-w-2xl">
              Logo, brand name and WhatsApp number used on every printable PDF (Verbal, Non-Verbal, Academic guides and the
              roll slip) and across the website (navbar, footer, WhatsApp buttons, video watermark).
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={reset}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 rounded-xl border ${
                confirmReset ? 'bg-red-50 border-red-300 text-red-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>{confirmReset ? 'Click again to confirm' : 'Reset to defaults'}</span>
            </button>
            <button type="submit" className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-light text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-sm">
              <Save className="w-4 h-4 text-accent" />
              <span>Save Brand Settings</span>
            </button>
          </div>
        </div>

        {dirty && (
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
            <AlertCircle className="w-4 h-4" />
            <span>You have unsaved changes.</span>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Fields */}
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <Label htmlFor="brand-name">Brand name (full)</Label>
                <input id="brand-name" className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="brand-short">Short name</Label>
                <input id="brand-short" className={inputCls} value={form.shortName} onChange={(e) => set('shortName', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="brand-tagline">Logo tagline</Label>
                <input id="brand-tagline" className={inputCls} value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="brand-primary">Wordmark - first word</Label>
                <input id="brand-primary" className={inputCls} value={form.logoPrimary} onChange={(e) => set('logoPrimary', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="brand-accent">Wordmark - highlighted word</Label>
                <input id="brand-accent" className={inputCls} value={form.logoAccent} onChange={(e) => set('logoAccent', e.target.value)} />
              </div>
            </div>

            {/* Logo upload */}
            <div className="p-4 rounded-xl bg-slate-50 border border-gray-200 space-y-3">
              <div className="text-xs font-black uppercase text-gray-700">Logo image</div>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="h-16 w-28 rounded-lg border border-dashed border-gray-300 bg-white flex items-center justify-center overflow-hidden">
                  {form.logoImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.logoImage} alt="Logo preview" className="max-h-full max-w-full object-contain" data-testid="logo-preview" />
                  ) : (
                    <span className="text-[10px] text-gray-400 text-center px-2">No image - text wordmark is used</span>
                  )}
                </div>
                <div className="space-y-2">
                  <input
                    ref={fileRef}
                    id="brand-logo-file"
                    data-testid="logo-file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => onLogoFile(e.target.files?.[0])}
                  />
                  <div className="flex gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-brand text-white hover:bg-brand-light"
                    >
                      <Upload className="w-3.5 h-3.5 text-accent" />
                      <span>{form.logoImage ? 'Change logo' : 'Upload logo'}</span>
                    </button>
                    {form.logoImage && (
                      <button
                        type="button"
                        onClick={() => set('logoImage', '')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-gray-500">PNG, JPG, WEBP or SVG. Also used as the faint PDF watermark.</p>
                </div>
              </div>
              {logoError && <p className="text-[11px] font-semibold text-red-600">{logoError}</p>}
            </div>

            {/* Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <Label htmlFor="brand-wa">WhatsApp number</Label>
                <div className="relative">
                  <MessageCircle className="w-4 h-4 text-[#25D366] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="brand-wa"
                    className={`${inputCls} pl-9`}
                    value={form.whatsapp}
                    placeholder="0309 5150830"
                    onChange={(e) => set('whatsapp', e.target.value)}
                  />
                </div>
                <p className={`mt-1 text-[11px] font-semibold flex items-center gap-1 ${waOk ? 'text-emerald-700' : 'text-red-600'}`} data-testid="wa-hint">
                  {waOk ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                  {waOk ? `Shown as ${formatPhone(waNumber)} • link: wa.me/${waNumber}` : 'Enter a valid number, e.g. 0309 5150830'}
                </p>
              </div>
              <div>
                <Label htmlFor="brand-email">Support email</Label>
                <input id="brand-email" className={inputCls} value={form.email} onChange={(e) => set('email', e.target.value)} />
              </div>
              <div>
                <Label htmlFor="brand-domain">Website / domain</Label>
                <input id="brand-domain" className={inputCls} value={form.domain} onChange={(e) => set('domain', e.target.value)} />
              </div>
            </div>

            {/* PDF options */}
            <div className="space-y-3">
              <div>
                <Label htmlFor="brand-note">PDF footer note</Label>
                <textarea id="brand-note" rows={2} className={inputCls} value={form.pdfFooterNote} onChange={(e) => set('pdfFooterNote', e.target.value)} />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 accent-[#1E3A8A]" checked={form.pdfWatermark} onChange={(e) => set('pdfWatermark', e.target.checked)} />
                Show the logo / brand name as a faint watermark on every PDF page
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 accent-[#1E3A8A]" checked={form.pdfShowPayment} onChange={(e) => set('pdfShowPayment', e.target.checked)} />
                Print the payment accounts at the bottom of every PDF
              </label>
            </div>
          </div>

          {/* Live PDF preview */}
          <div className="space-y-2">
            <div className="text-xs font-black uppercase text-gray-700">Live PDF preview (updates as you type)</div>
            <div className="relative rounded-xl border border-gray-300 bg-white p-5 overflow-hidden shadow-inner" data-testid="pdf-preview">
              <PdfWatermark brand={previewBrand} contained />
              <div className="relative z-10">
                <div className="border-b-2 border-brand pb-4 mb-4 text-center space-y-2">
                  <PdfBrandHeader brand={previewBrand} kicker="Official Armed Forces Training" />
                  <h4 className="text-sm font-black text-gray-900">VERBAL INTELLIGENCE MASTER QUESTION BANK</h4>
                  <p className="text-[10px] text-gray-500">10 Core Categories • Authentic Keys & Shortcut Explanations</p>
                </div>
                <div className="space-y-2 mb-2">
                  {[1, 2].map((n) => (
                    <div key={n} className="rounded-lg border border-gray-200 p-2.5 space-y-1">
                      <div className="h-2 w-3/4 bg-gray-200 rounded" />
                      <div className="h-2 w-1/2 bg-gray-100 rounded" />
                    </div>
                  ))}
                </div>
                <PdfBrandFooter brand={previewBrand} accounts={accounts} subtitle="Computerized Intelligence Preparation Hub" />
              </div>
            </div>
            <p className="text-[11px] text-gray-500">
              Payment accounts in the preview come from the section below. Save them there; this preview refreshes on its own.
            </p>
          </div>
        </div>
      </form>

      <PaymentAccountsEditor onSaved={() => onToast('Payment details saved. They now appear on the PDFs and in the enrollment form.')} />
    </div>
  );
}
