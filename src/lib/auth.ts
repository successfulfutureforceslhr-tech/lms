"use client";

import { Profile } from '@/types';
import { DEMO_ADMIN_LOGIN } from '@/lib/constants';

export interface CadetSession {
  id: string;
  full_name: string;
  father_name?: string;
  cnic_bform?: string;
  dob?: string;
  gender?: string;
  roll_number: string;
  phone_number: string;
  email: string;
  target_wing: string;
  domicile?: string;
  height?: string;
  weight?: string;
  matric_marks?: string;
  fsc_marks?: string;
  mark_of_id?: string;
  religion?: string;
  sect?: string;
  father_occupation?: string;
  bform_document_url?: string;
  result_card_url?: string;
  role: 'student' | 'admin';
  enrolled_courses: number[];
  created_at: string;
  source?: 'registration' | 'admission_form';
}

const CADET_SESSION_KEY = 'sf_cadet_session';
const ADMIN_SESSION_KEY = 'sf_admin_session';
const REGISTERED_CADETS_KEY = 'sf_registered_cadets';

export const INITIAL_REGISTERED_CADETS: CadetSession[] = [
  {
    id: 'cadet-001',
    full_name: 'Demo Candidate One',
    father_name: 'Demo Father',
    cnic_bform: '00000-0000000-0',
    dob: '2005-01-01',
    gender: 'Male',
    roll_number: 'SF-2026-0001',
    phone_number: '+92 300 0000001',
    email: 'demo.candidate1@example.com',
    target_wing: 'Pakistan Army (PMA Long Course)',
    domicile: 'Lahore',
    height: '5.9',
    weight: '64',
    matric_marks: '900/1100',
    fsc_marks: '850/1100',
    mark_of_id: 'Nil',
    father_occupation: 'Business',
    role: 'student',
    enrolled_courses: [1, 2, 4, 6],
    created_at: '2026-10-23T03:00:00.000Z',
    source: 'admission_form'
  },
  {
    id: 'cadet-002',
    full_name: 'Demo Candidate Two',
    father_name: 'Demo Father',
    cnic_bform: '00000-0000000-1',
    dob: '2005-06-15',
    gender: 'Female',
    roll_number: 'SF-2026-0002',
    phone_number: '+92 300 0000002',
    email: 'demo.candidate2@example.com',
    target_wing: 'PAF (GD Pilot / GDP)',
    domicile: 'Rawalpindi',
    height: '5.5',
    weight: '52',
    matric_marks: '1000/1100',
    fsc_marks: '950/1100',
    mark_of_id: 'Nil',
    father_occupation: 'Service',
    role: 'student',
    enrolled_courses: [1, 26],
    created_at: '2026-10-22T14:15:00.000Z',
    source: 'registration'
  },
  {
    id: 'cadet-003',
    full_name: 'Demo Candidate Three',
    father_name: 'Demo Father',
    cnic_bform: '00000-0000000-2',
    dob: '2006-08-10',
    gender: 'Male',
    roll_number: 'SF-2026-0003',
    phone_number: '+92 300 0000003',
    email: 'demo.candidate3@example.com',
    target_wing: 'Pakistan Navy (PN Cadet)',
    domicile: 'Karachi',
    height: '5.10',
    weight: '68',
    matric_marks: '980/1100',
    fsc_marks: '930/1100',
    mark_of_id: 'Nil',
    father_occupation: 'Business',
    role: 'student',
    enrolled_courses: [1],
    created_at: '2026-10-22T16:45:00.000Z',
    source: 'registration'
  }
];

export const DEMO_CADET: CadetSession = INITIAL_REGISTERED_CADETS[0];

export const DEMO_ADMIN: CadetSession = {
  id: 'admin-01',
  full_name: 'Mentor',
  roll_number: 'HQ-COMMAND-01',
  phone_number: '+92 309 5150830',
  email: DEMO_ADMIN_LOGIN.email,
  target_wing: 'Director / Lead Instructor',
  role: 'admin',
  enrolled_courses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // Admin has full access
  created_at: new Date().toISOString()
};

/**
 * Get the currently logged-in user session
 */
export function getCurrentUser(): CadetSession | null {
  if (typeof window === 'undefined') return null;
  
  // Check admin session first
  const adminRaw = localStorage.getItem(ADMIN_SESSION_KEY);
  if (adminRaw) {
    try {
      const parsed = JSON.parse(adminRaw);
      return parsed;
    } catch (e) {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    }
  }

  // Check student session
  const studentRaw = localStorage.getItem(CADET_SESSION_KEY);
  if (studentRaw) {
    try {
      const parsed = JSON.parse(studentRaw);
      return parsed;
    } catch (e) {
      localStorage.removeItem(CADET_SESSION_KEY);
    }
  }

  return null;
}

/**
 * Get all registered cadets for Admin Registry
 */
export function getAllRegisteredCadets(): CadetSession[] {
  if (typeof window === 'undefined') return INITIAL_REGISTERED_CADETS;
  
  const raw = localStorage.getItem(REGISTERED_CADETS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (e) {}
  }
  // Initialize storage with sample cadets if empty
  localStorage.setItem(REGISTERED_CADETS_KEY, JSON.stringify(INITIAL_REGISTERED_CADETS));
  return INITIAL_REGISTERED_CADETS;
}

/**
 * Grant or revoke course access for a student
 */
export function toggleCadetCourseAccess(cadetId: string, courseId: number): boolean {
  if (typeof window === 'undefined') return false;

  const cadets = getAllRegisteredCadets();
  const cadet = cadets.find((c) => c.id === cadetId);
  if (!cadet) return false;

  if (!cadet.enrolled_courses) cadet.enrolled_courses = [];

  if (cadet.enrolled_courses.includes(courseId)) {
    // Revoke
    cadet.enrolled_courses = cadet.enrolled_courses.filter((id) => id !== courseId);
  } else {
    // Grant
    cadet.enrolled_courses.push(courseId);
  }

  // Save to master registry
  localStorage.setItem(REGISTERED_CADETS_KEY, JSON.stringify(cadets));

  // If this cadet is the active session, sync it!
  const current = getCurrentUser();
  if (current && current.id === cadet.id) {
    localStorage.setItem(CADET_SESSION_KEY, JSON.stringify(cadet));
  }

  window.dispatchEvent(new Event('sf_auth_changed'));
  window.dispatchEvent(new Event('sf_cadets_updated'));
  return true;
}

/**
 * Update whole course array for a student
 */
export function setCadetCourseList(cadetId: string, courseIds: number[]): boolean {
  if (typeof window === 'undefined') return false;

  const cadets = getAllRegisteredCadets();
  const cadet = cadets.find((c) => c.id === cadetId);
  if (!cadet) return false;

  cadet.enrolled_courses = courseIds;
  localStorage.setItem(REGISTERED_CADETS_KEY, JSON.stringify(cadets));

  const current = getCurrentUser();
  if (current && current.id === cadet.id) {
    localStorage.setItem(CADET_SESSION_KEY, JSON.stringify(cadet));
  }

  window.dispatchEvent(new Event('sf_auth_changed'));
  window.dispatchEvent(new Event('sf_cadets_updated'));
  return true;
}

/**
 * Save admission form submission with candidate details and document attachments
 */
export function saveAdmissionFormCadet(data: Partial<CadetSession>): CadetSession {
  const cadets = getAllRegisteredCadets();
  const rollNumber = data.roll_number || `SF-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const newCadet: CadetSession = {
    id: 'cadet-' + Date.now(),
    full_name: data.full_name || 'Cadet',
    father_name: data.father_name || '',
    cnic_bform: data.cnic_bform || '',
    dob: data.dob || '',
    gender: data.gender || 'Male',
    roll_number: rollNumber,
    phone_number: data.phone_number || '',
    email: data.email || `${rollNumber.toLowerCase()}@successfulfuture.example`,
    target_wing: data.target_wing || 'Pakistan Army',
    domicile: data.domicile || '',
    height: data.height || '',
    weight: data.weight || '',
    matric_marks: data.matric_marks || '',
    fsc_marks: data.fsc_marks || '',
    mark_of_id: data.mark_of_id || '',
    religion: data.religion || 'Islam',
    sect: data.sect || 'Sunni',
    father_occupation: data.father_occupation || '',
    bform_document_url: data.bform_document_url || '',
    result_card_url: data.result_card_url || '',
    role: 'student',
    enrolled_courses: data.enrolled_courses && data.enrolled_courses.length > 0 ? data.enrolled_courses : [1],
    created_at: new Date().toISOString(),
    source: 'admission_form'
  };

  cadets.unshift(newCadet);
  if (typeof window !== 'undefined') {
    localStorage.setItem(REGISTERED_CADETS_KEY, JSON.stringify(cadets));
    localStorage.setItem(CADET_SESSION_KEY, JSON.stringify(newCadet));
    window.dispatchEvent(new Event('sf_auth_changed'));
    window.dispatchEvent(new Event('sf_cadets_updated'));
  }

  return newCadet;
}

/**
 * Log in student/cadet
 */
export function loginStudent(identifier: string, pass: string): { success: boolean; error?: string; session?: CadetSession } {
  if (!identifier.trim()) {
    return { success: false, error: 'Please enter your Roll Number, Email or WhatsApp Phone.' };
  }

  const cadets = getAllRegisteredCadets();
  const existing = cadets.find(
    (c) => 
      c.roll_number.toLowerCase() === identifier.trim().toLowerCase() ||
      c.email.toLowerCase() === identifier.trim().toLowerCase() ||
      c.phone_number.includes(identifier.trim())
  );

  let session: CadetSession;
  if (existing) {
    session = existing;
  } else {
    // If not in registered list, create instant session and add to registry
    session = {
      id: 'cadet-' + Date.now(),
      full_name: identifier.includes('@') ? identifier.split('@')[0] : identifier,
      roll_number: 'SF-2026-' + Math.floor(1000 + Math.random() * 9000),
      phone_number: '+92 309 5150830',
      email: identifier.includes('@') ? identifier : `${identifier}@successfulfuture.example`,
      target_wing: 'Pakistan Armed Forces',
      role: 'student',
      enrolled_courses: [1, 2],
      created_at: new Date().toISOString(),
      source: 'registration'
    };
    cadets.unshift(session);
    if (typeof window !== 'undefined') {
      localStorage.setItem(REGISTERED_CADETS_KEY, JSON.stringify(cadets));
    }
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(CADET_SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event('sf_auth_changed'));
  }
  return { success: true, session };
}

/**
 * Register new cadet
 */
export function registerCadet(data: {
  full_name: string;
  father_name: string;
  phone_number: string;
  email: string;
  target_wing: string;
  password?: string;
}): { success: boolean; session: CadetSession } {
  const rollNumber = 'SF-2026-' + Math.floor(1000 + Math.random() * 9000);
  const newCadet: CadetSession = {
    id: 'cadet-' + Date.now(),
    full_name: data.full_name,
    father_name: data.father_name,
    roll_number: rollNumber,
    phone_number: data.phone_number,
    email: data.email,
    target_wing: data.target_wing,
    role: 'student',
    enrolled_courses: [1],
    created_at: new Date().toISOString(),
    source: 'registration'
  };

  const cadets = getAllRegisteredCadets();
  cadets.unshift(newCadet);

  if (typeof window !== 'undefined') {
    localStorage.setItem(REGISTERED_CADETS_KEY, JSON.stringify(cadets));
    localStorage.setItem(CADET_SESSION_KEY, JSON.stringify(newCadet));
    window.dispatchEvent(new Event('sf_auth_changed'));
    window.dispatchEvent(new Event('sf_cadets_updated'));
  }

  return { success: true, session: newCadet };
}

/**
 * Admin Officer Authentication (DEMO ONLY - client side).
 * Credentials come from DEMO_ADMIN_LOGIN in lib/constants.ts.
 * Replace with real server-side auth before production.
 */
export function loginAdmin(emailOrUser: string, pin: string): { success: boolean; error?: string; session?: CadetSession } {
  const cleanUser = emailOrUser.trim().toLowerCase();
  const rawPin = pin.trim();

  const userOk = cleanUser === DEMO_ADMIN_LOGIN.email.toLowerCase() || cleanUser === 'admin';
  const pinOk = rawPin === DEMO_ADMIN_LOGIN.pin;

  if (userOk && pinOk) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(DEMO_ADMIN));
      window.dispatchEvent(new Event('sf_auth_changed'));
    }
    return { success: true, session: DEMO_ADMIN };
  }

  return {
    success: false,
    error: 'Invalid admin credentials. Please check your email and password.'
  };
}

/**
 * Terminate Session (Logout)
 */
export function logoutUser(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(CADET_SESSION_KEY);
    localStorage.removeItem(ADMIN_SESSION_KEY);
    window.dispatchEvent(new Event('sf_auth_changed'));
  }
}

/**
 * Admin CRUD: Update an existing student/cadet record
 */
export function updateCadetRecord(cadetId: string, patch: Partial<CadetSession>): CadetSession[] {
  const cadets = getAllRegisteredCadets();
  const updated = cadets.map((c) => (c.id === cadetId ? { ...c, ...patch } : c));
  if (typeof window !== 'undefined') {
    localStorage.setItem(REGISTERED_CADETS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('sf_cadets_updated'));
  }
  return updated;
}

/**
 * Admin CRUD: Add a new student/cadet record
 */
export function addCadetRecord(cadet: CadetSession): CadetSession[] {
  const cadets = getAllRegisteredCadets();
  const updated = [cadet, ...cadets];
  if (typeof window !== 'undefined') {
    localStorage.setItem(REGISTERED_CADETS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('sf_cadets_updated'));
  }
  return updated;
}

/**
 * Admin CRUD: Delete a student/cadet record
 */
export function deleteCadetRecord(cadetId: string): CadetSession[] {
  const cadets = getAllRegisteredCadets();
  const updated = cadets.filter((c) => c.id !== cadetId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(REGISTERED_CADETS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('sf_cadets_updated'));
  }
  return updated;
}
