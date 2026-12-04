"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { useBrand } from '@/lib/site-settings';

export default function WhatsAppFloatingButton() {
  const brand = useBrand();
  const pathname = usePathname();
  if (pathname?.startsWith('/tests/quiz') || pathname?.startsWith('/tests/wat')) {
    return null;
  }

  return (
    <a
      href={`https://wa.me/${brand.phoneRaw}?text=${encodeURIComponent(`Assalam-o-Alaikum, I am visiting ${brand.domain} and need guidance regarding admission & test preparation.`)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="no-print fixed bottom-5 right-5 z-50 group flex items-center gap-2 bg-whatsapp hover:bg-whatsapp-dark text-white rounded-full pl-4 pr-3 py-3 shadow-xl shadow-green-900/20 transition-all hover:-translate-y-0.5"
    >
      <span className="hidden sm:inline text-sm font-bold">Chat with us</span>
      <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
        <MessageCircle className="w-5 h-5 fill-white" />
      </span>
    </a>
  );
}
