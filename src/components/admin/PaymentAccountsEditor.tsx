"use client";

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { getPaymentAccounts, savePaymentAccounts, type PaymentAccountsConfig } from '@/lib/admin-store';
import { PAYMENT_ACCOUNTS } from '@/lib/constants';

const inputCls = 'w-full px-3 py-2 rounded-lg border border-gray-300 text-xs bg-white';

function Field({ label, value, onChange, mono = false, id }: { label: string; value: string; onChange: (v: string) => void; mono?: boolean; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-[11px] font-bold text-gray-600 block mb-1">{label}</label>
      <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} ${mono ? 'font-mono' : ''}`} />
    </div>
  );
}

/** JazzCash / EasyPaisa / Bank details. Shown to students at enrolment and printed on PDFs. */
export default function PaymentAccountsEditor({ onSaved }: { onSaved?: () => void }) {
  const [form, setForm] = useState<PaymentAccountsConfig>(PAYMENT_ACCOUNTS);

  useEffect(() => {
    setForm(getPaymentAccounts());
  }, []);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    savePaymentAccounts(form);
    onSaved?.();
  };

  return (
    <form onSubmit={save} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-5" data-testid="payment-accounts-editor">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-lg font-black text-gray-900">Academy Payment Accounts Control</h3>
          <p className="text-xs text-gray-500">
            JazzCash, EasyPaisa and bank details. Shown to students during enrollment and printed on the PDFs.
          </p>
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-light text-white text-xs font-bold px-4 py-2.5 rounded-xl">
          <Save className="w-4 h-4 text-accent" />
          <span>Save Accounts</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-gray-200 space-y-3">
          <div className="text-xs font-black uppercase text-red-700">JazzCash Account</div>
          <Field id="pay-jc-num" label="Account Number" mono value={form.jazzcash.accountNumber} onChange={(v) => setForm({ ...form, jazzcash: { ...form.jazzcash, accountNumber: v } })} />
          <Field id="pay-jc-title" label="Account Title" value={form.jazzcash.accountTitle} onChange={(v) => setForm({ ...form, jazzcash: { ...form.jazzcash, accountTitle: v } })} />
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-gray-200 space-y-3">
          <div className="text-xs font-black uppercase text-emerald-700">EasyPaisa Account</div>
          <Field id="pay-ep-num" label="Account Number" mono value={form.easypaisa.accountNumber} onChange={(v) => setForm({ ...form, easypaisa: { ...form.easypaisa, accountNumber: v } })} />
          <Field id="pay-ep-title" label="Account Title" value={form.easypaisa.accountTitle} onChange={(v) => setForm({ ...form, easypaisa: { ...form.easypaisa, accountTitle: v } })} />
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-gray-200 space-y-3">
          <div className="text-xs font-black uppercase text-purple-700">Bank Account</div>
          <Field id="pay-bank-name" label="Bank Name" value={form.bank.title} onChange={(v) => setForm({ ...form, bank: { ...form.bank, title: v } })} />
          <Field id="pay-bank-num" label="Account Number" mono value={form.bank.accountNumber} onChange={(v) => setForm({ ...form, bank: { ...form.bank, accountNumber: v } })} />
          <Field id="pay-bank-iban" label="IBAN" mono value={form.bank.iban} onChange={(v) => setForm({ ...form, bank: { ...form.bank, iban: v } })} />
          <Field id="pay-bank-title" label="Account Title" value={form.bank.accountTitle} onChange={(v) => setForm({ ...form, bank: { ...form.bank, accountTitle: v } })} />
        </div>
      </div>
    </form>
  );
}
