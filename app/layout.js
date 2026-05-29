import './globals.css';

export const metadata = {
  title: '🐄 पशु चिकित्सक AI',
  description: 'गाँव के पशुओं के लिए AI डॉक्टर - मुफ़्त में इलाज की सलाह',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="hi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#2d6a4f" />
      </head>
      <body className="font-hindi bg-cream min-h-screen">
        {children}
      </body>
    </html>
  );
}
