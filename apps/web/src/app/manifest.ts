import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HomeFinds — Buy, Rent & Donate Home Essentials',
    short_name: 'HomeFinds',
    description:
      'Circular Craft recommerce marketplace to buy, rent, and donate curated furniture, lighting, and home essentials.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F8F6F1',
    theme_color: '#14362B',
    icons: [
      {
        src: '/brand/logo-mark.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
