import './globals.css'
export const metadata = { title: 'Invoice Generator', description: 'Free professional invoice generator for freelancers and agencies',
  openGraph: {
    title: 'Invoice Generator',
    description: 'Professional invoices in seconds',
    url: 'https://invoice-gen.vercel.app',
    siteName: 'Invoice Generator',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Invoice Generator' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Invoice Generator',
    description: 'Professional invoices in seconds',
    images: ['/opengraph-image'],
  },
}
export const viewport = { width: 'device-width', initialScale: 1 }
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
