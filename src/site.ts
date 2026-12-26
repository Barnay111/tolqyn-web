/** Public contacts and links shown on the site. Keep in sync with the legal pages in tolqyn-backend. */
export const SUPPORT_EMAIL = 'tolqynsupport@gmail.com';
export const PHONE = '+7 708 397 44 56';
export const PHONE_HREF = 'tel:+77083974456';
export const WHATSAPP_HREF = 'https://wa.me/77083974456';
export const OPERATOR = 'Нурмухаммед Бостан, г. Кызылорда';

export const LINKS = {
  privacy: '/legal/privacy.html',
  terms: '/legal/terms.html',
  deleteAccount: '/legal/delete-account.html',
  support: '/support',
  cabinet: '/cabinet',
};

/** Store pages; null until the app is published — buttons then show "Скоро". */
export const STORE = {
  appStore: null as string | null,
  googlePlay: null as string | null,
};
