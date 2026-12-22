/**
 * Everything the Terms of Service and Privacy & Security pages depend on, in one place.
 *
 * TERMS_VERSION: change it (to the date of the change) whenever the terms or privacy policy change
 * in a way hosts should agree to again. Every host is then asked to accept the new version the next
 * time they open the host area, and each acceptance is recorded (table terms_acceptances).
 */
export const TERMS_VERSION = '2026-12-22';
export const TERMS_UPDATED = '22 December 2026';

export const BUSINESS_NAME = 'Memorie Aisle';
export const CONTACT_EMAIL = 'memorieaisle@gmail.com';
export const COUNTRY = 'Singapore';
export const SITE_URL = 'https://memorieaisle.com';
export const MIN_HOST_AGE = 18;
/** How long an event's photos and videos are kept after the event date */
export const RETENTION_MONTHS = 12;
export const RETENTION_TEXT = '1 year';

/** Set on the sign-up form, so the acceptance can be recorded once the new account first signs in */
export const PENDING_TERMS_KEY = 'memorieaisle_terms_accepted';
