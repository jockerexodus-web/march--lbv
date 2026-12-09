import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Marché LBV — Marketplace produits locaux de Libreville',
  description: 'Achetez poissons, légumes et produits locaux auprès des vendeurs de Libreville.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
