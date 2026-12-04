export interface StoryItem {
  id: number;
  /** Public path of the result image, e.g. /images/success-stories/story-1.webp */
  image: string;
  title: string;
  subtitle: string;
  category: 'defense' | 'academic';
  badge: string;
}

/**
 * ADD YOUR OWN VERIFIED RESULTS HERE.
 * Only publish results of students who gave permission, and never
 * reuse another academy's results or testimonials.
 *
 * Example:
 * {
 *   id: 1,
 *   image: '/images/success-stories/story-1.webp',
 *   title: 'Cadet Name - PMA 160 Initial Test Qualified',
 *   subtitle: 'ASRC Lahore - Batch 2026',
 *   category: 'defense',
 *   badge: 'PMA Initial',
 * }
 */
export const SUCCESS_STORIES: StoryItem[] = [];
