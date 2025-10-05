import Providers from './providers';

export const metadata = {
  title: 'Deep Finance Research Bot',
  description: 'Next + Nest monorepo starter'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
