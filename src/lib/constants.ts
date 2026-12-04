/**
 * SINGLE SOURCE OF TRUTH FOR BRAND IDENTITY
 * ---------------------------------------------------------------
 * Brand name and phone are real. STILL PLACEHOLDERS: domain, support email,
 * payment accounts and the demo admin login. Replace them before going live
 * (or change everything at once: `node scripts/rebrand.mjs --help`).
 */
export const ACADEMY_CONFIG = {
  name: "SUCCESSFUL FUTURE LMS",
  shortName: "Successful Future",
  // Two-tone wordmark used in the navbar / footer logo
  logo: { primary: "Successful", accent: "Future", tagline: "LMS Platform" },
  domain: "successfulfuture.example",
  leadInstructor: "Mentor",
  phone: "+92 309 5150830",
  phoneRaw: "923095150830",
  whatsappUrl: "https://wa.me/923095150830",
  supportEmail: "info@successfulfuture.example",
  currency: "PKR",
  motto: "Prepare Sharp. Serve Proud.",
  established: "2026",
  r2Endpoint: ""
};

export const PAYMENT_ACCOUNTS = {
  jazzcash: {
    title: "JazzCash Account",
    accountNumber: "0300-0000000",
    accountTitle: "Account Title"
  },
  easypaisa: {
    title: "EasyPaisa Account",
    accountNumber: "0300-0000000",
    accountTitle: "Account Title"
  },
  bank: {
    title: "Your Bank Name",
    accountNumber: "0000-0000000000",
    iban: "PK00XXXX0000000000000000",
    accountTitle: "Successful Future"
  }
};

/**
 * DEMO-ONLY admin sign-in (client-side, localStorage based).
 * Replace with real server-side authentication (D1 + hashed passwords +
 * httpOnly session cookies) before launching to the public.
 */
export const DEMO_ADMIN_LOGIN = {
  email: "admin@successfulfuture.example",
  pin: "change-me-demo"
};

/**
 * Shows the 1-click "Demo Cadet" button on the login page.
 * Set NEXT_PUBLIC_DEMO_MODE=false in production.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';
