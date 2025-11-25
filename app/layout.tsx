import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import Image from "next/image";
import { Database, Home } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Data Quality Platform",
  description: "Plateforme d'analyse de qualité des données",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-6">
                <Image 
                  src="/suez-logo.png" 
                  alt="Suez" 
                  width={100}
                  height={30}
                  className="h-6 w-auto"
                />
                <div className="hidden md:block h-6 w-px bg-gray-300" />
                <div className="hidden md:flex items-center space-x-2 text-gray-600">
                  <Database className="h-5 w-5" />
                  <span className="text-sm font-medium">Data Quality Platform</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Link 
                  href="/"
                  className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <Home className="h-4 w-4" />
                  <span className="hidden sm:inline">Accueil</span>
                </Link>
                <Link 
                  href="/dashboard"
                  className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <Database className="h-4 w-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}