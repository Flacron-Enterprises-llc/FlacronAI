// Store badges shown in the public footer's "Get the app" group.
// Each entry renders one official badge. Artwork lives in /public, unmodified,
// at the store's official proportions (width/height). displayHeight is the
// rendered CSS height: the Google Play PNG carries transparent padding (its
// visible button is ~67% of the image height), so it renders at 60px to
// match the App Store badge's 40px visible height (Apple's minimum).
export const APP_STORE_LINKS = [
  {
    id: 'google-play',
    label: 'Get it on Google Play',
    href: 'https://play.google.com/store/apps/details?id=com.flacronenterprises.flacronai',
    badgeSrc: '/google-play-badge.png',
    width: 646,
    height: 250,
    displayHeight: 60,
  },
  {
    id: 'app-store',
    label: 'Download on the App Store',
    href: 'https://apps.apple.com/us/app/flacronai/id6808749558',
    badgeSrc: '/app-store-badge.svg',
    width: 120,
    height: 40,
    displayHeight: 40,
  },
];
