import type { Metadata } from 'next';
import MuiThemeProvider from '@/lib/theme';

export const metadata: Metadata = {
  title: 'Help Study Abroad - Admin',
  description: 'Admin Dashboard for Help Study Abroad',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <MuiThemeProvider>
          {children}
        </MuiThemeProvider>
      </body>
    </html>
  );
}
