
import "./globals.css";

export const metadata = {
  title: "SupportIQ | AI Customer Support",
  description: "AI-Based Customer Support Ticketing System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
