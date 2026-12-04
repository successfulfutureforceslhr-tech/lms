"use client";

import React from 'react';
import { Shield, Globe, Mail, MessageCircle } from 'lucide-react';
import { useBrand, type Brand } from '@/lib/site-settings';
import { usePaymentAccounts, type PaymentAccountsConfig } from '@/lib/admin-store';

interface BrandProps {
  /** Pass explicit values to preview unsaved settings (admin). Otherwise the saved brand is used. */
  brand?: Brand;
}

/** Logo image when one is uploaded, otherwise the two-tone text wordmark. */
export function PdfLogo({ brand, className = '' }: { brand: Brand; className?: string }) {
  if (brand.logoImage) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={brand.logoImage} alt={brand.name} className={`h-14 w-auto max-w-[220px] object-contain ${className}`} />;
  }
  return (
    <div className={`text-2xl font-black tracking-tight leading-none ${className}`}>
      <span className="text-brand">{brand.logo.primary}</span>{' '}
      <span className="text-accent-dark">{brand.logo.accent}</span>
      {brand.logo.tagline && (
        <div className="text-[9px] font-bold uppercase tracking-[0.25em] text-gray-500 mt-1">{brand.logo.tagline}</div>
      )}
    </div>
  );
}

/** Top banner of every printable document: logo + brand name line. */
export function PdfBrandHeader({ kicker, brand: brandProp }: BrandProps & { kicker?: string }) {
  const live = useBrand();
  const brand = brandProp ?? live;
  return (
    <div className="flex flex-col items-center gap-2">
      <PdfLogo brand={brand} />
      <div className="flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest text-brand">
        <Shield className="w-4 h-4 text-accent" />
        <span>
          {brand.name}
          {kicker ? ` • ${kicker}` : ''}
        </span>
      </div>
    </div>
  );
}

/** Faint brand watermark. position:fixed so it repeats on every printed page. */
export function PdfWatermark({ brand: brandProp, contained = false }: BrandProps & { contained?: boolean }) {
  const live = useBrand();
  const brand = brandProp ?? live;
  if (!brand.pdfWatermark) return null;
  return (
    <div
      aria-hidden
      data-testid="pdf-watermark"
      className={`pointer-events-none ${contained ? 'absolute' : 'fixed'} inset-0 z-30 flex items-center justify-center overflow-hidden`}
    >
      <div className="-rotate-[28deg] flex flex-col items-center gap-3 opacity-[0.07] select-none">
        {brand.logoImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={brand.logoImage} alt="" className={contained ? 'w-[55%] h-auto object-contain' : 'w-[52vw] max-w-[620px] h-auto object-contain'} />
        ) : (
          <div className="text-center text-brand font-black uppercase leading-none whitespace-nowrap">
            <div style={{ fontSize: contained ? '34px' : 'min(9vw, 110px)' }}>
              {brand.logo.primary} {brand.logo.accent}
            </div>
            <div className="tracking-[0.4em] mt-2" style={{ fontSize: contained ? '9px' : 'min(2.2vw, 26px)' }}>
              {brand.logo.tagline}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PaymentBlock({ accounts }: { accounts: PaymentAccountsConfig }) {
  const rows = [
    { name: accounts.jazzcash.title, lines: [accounts.jazzcash.accountNumber, accounts.jazzcash.accountTitle] },
    { name: accounts.easypaisa.title, lines: [accounts.easypaisa.accountNumber, accounts.easypaisa.accountTitle] },
    {
      name: accounts.bank.title,
      lines: [accounts.bank.accountNumber, accounts.bank.iban ? `IBAN: ${accounts.bank.iban}` : '', accounts.bank.accountTitle]
    }
  ];
  return (
    <div className="text-left">
      <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand mb-2 text-center">
        Fee Payment Accounts
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 print:grid-cols-3">
        {rows.map((r) => (
          <div key={r.name} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 print:bg-white">
            <p className="text-[11px] font-black text-gray-800">{r.name}</p>
            {r.lines.filter(Boolean).map((line, i) => (
              <p key={i} className={`text-[11px] ${i === 0 ? 'font-mono font-bold text-gray-900' : 'text-gray-600'}`}>
                {line}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Bottom block of every printable document: contact line, payment accounts and the footer note. */
export function PdfBrandFooter({
  subtitle,
  brand: brandProp,
  accounts: accountsProp
}: BrandProps & { subtitle?: string; accounts?: PaymentAccountsConfig }) {
  const live = useBrand();
  const liveAccounts = usePaymentAccounts();
  const brand = brandProp ?? live;
  const accounts = accountsProp ?? liveAccounts;
  return (
    <div className="mt-12 pt-6 border-t-2 border-gray-200 text-center space-y-3 text-xs text-gray-500">
      <p className="font-bold text-gray-700">
        {brand.name}
        {subtitle ? ` — ${subtitle}` : ''}
      </p>
      <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        {brand.domain && (
          <span className="inline-flex items-center gap-1">
            <Globe className="w-3 h-3" /> {brand.domain}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="w-3 h-3" /> WhatsApp: {brand.phone}
        </span>
        {brand.supportEmail && (
          <span className="inline-flex items-center gap-1">
            <Mail className="w-3 h-3" /> {brand.supportEmail}
          </span>
        )}
      </p>
      {brand.pdfShowPayment && <PaymentBlock accounts={accounts} />}
      {brand.pdfFooterNote && <p className="text-[11px] text-gray-400 italic">{brand.pdfFooterNote}</p>}
    </div>
  );
}
