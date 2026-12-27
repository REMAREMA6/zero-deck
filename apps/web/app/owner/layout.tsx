import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Owner' };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
