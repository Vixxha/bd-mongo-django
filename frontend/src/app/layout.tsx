import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import HeaderSearch from "@/components/HeaderSearch";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "PetFood | La tienda para mascotas felices 🐶",
  description: "Sistema completo de catálogo y gestión de productos de comida para perros.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} ${outfit.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 antialiased">
        
        {/* 0. Prototype Indicator Bar */}
        <div className="w-full bg-slate-50 py-2.5 px-4 flex justify-center select-none border-b border-slate-200/60">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 text-[10px] sm:text-xs font-black tracking-wider uppercase backdrop-blur-sm shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Prototipo / Versión de prueba — Conectado a MongoDB local</span>
          </div>
        </div>

        {/* 1. Top Promo Bar */}
        <div className="w-full bg-red-650 text-white text-center py-1.5 px-4 text-xs font-medium border-b border-red-700 select-none">
          <span className="bg-white text-red-650 rounded-full px-2 py-0.5 text-[10px] font-bold mr-1.5 uppercase">NUEVO</span>
          Retiro express ¡en menos de 3 horas! | Consulta disponibilidad al momento de la compra
        </div>

        {/* 2. Main Header (Red) */}
        <header className="w-full bg-red-650 text-white shadow-md">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center min-h-[4rem] py-3 md:py-0">
              
              {/* Logo (Left-aligned on desktop, flexed on mobile) */}
              <div className="col-span-1 md:col-span-3 flex justify-between md:justify-start items-center">
                <Link href="/" className="flex items-center gap-1.5 text-2xl font-black tracking-tight text-white hover:opacity-90 transition-opacity">
                  🐾 <span className="font-extrabold text-white">PetFood</span>
                </Link>
                {/* Mobile action icons wrapper (hidden on desktop) */}
                <div className="flex md:hidden items-center gap-4 text-white">
                  <Link href="/marcas" title="Nuestras Marcas" className="hover:opacity-85 transition-opacity">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </Link>
                  <Link href="/pedidos" title="Ver Pedidos" className="hover:opacity-85 transition-opacity">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </Link>
                </div>
              </div>
              
              {/* Search Bar (Centered on desktop, full-width on mobile) */}
              <div className="col-span-1 md:col-span-6 w-full flex justify-center">
                <HeaderSearch />
              </div>

              {/* Action Icons (Right-aligned, hidden on mobile) */}
              <div className="hidden md:flex md:col-span-3 items-center justify-end gap-6 text-white">
                {/* Store Icon */}
                <Link href="/marcas" title="Nuestras Marcas" className="hover:opacity-85 transition-opacity flex flex-col items-center">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <span className="text-[10px] mt-0.5 font-bold">Marcas</span>
                </Link>
                
                {/* Orders / Cart Icon */}
                <Link href="/pedidos" title="Ver Pedidos" className="hover:opacity-85 transition-opacity flex flex-col items-center relative">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span className="text-[10px] mt-0.5 font-bold">Pedidos</span>
                </Link>
              </div>

            </div>
          </div>

          {/* 3. Sub-Navbar (Darker Red) */}
          <div className="w-full bg-red-700 border-t border-red-800/40">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <nav className="flex h-11 items-center gap-6 text-sm font-semibold overflow-x-auto whitespace-nowrap scrollbar-none">
                <Link href="/" className="hover:text-amber-300 transition-colors py-1 flex items-center gap-1">
                  🐶 Perro
                </Link>
                <Link href="/?tipo=seco" className="hover:text-amber-300 transition-colors py-1">
                  Alimento Seco
                </Link>
                <Link href="/?tipo=humedo" className="hover:text-amber-300 transition-colors py-1">
                  Alimento Húmedo
                </Link>
                <Link href="/?tipo=snack" className="hover:text-amber-300 transition-colors py-1">
                  Snacks y Premios
                </Link>
                <Link href="/marcas" className="hover:text-amber-300 transition-colors py-1 flex items-center gap-1">
                  🏢 Marcas
                </Link>
                <Link href="/pedidos" className="hover:text-amber-300 transition-colors py-1">
                  Historial de Pedidos
                </Link>
                <Link href="/producto/crear" className="hover:text-amber-300 transition-colors py-1">
                  ➕ Agregar Alimento
                </Link>
                <span className="text-amber-300 hover:text-amber-200 cursor-pointer py-1 ml-auto font-bold uppercase tracking-wider flex items-center gap-0.5 animate-pulse">
                  Ofertas 🔥
                </span>
              </nav>
            </div>
          </div>
        </header>

        {/* 4. Main Content Container */}
        <main className="flex-1 container mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* 5. Footer (Red-Dark Theme) */}
        <footer className="border-t border-slate-200 bg-white text-slate-600 py-8 mt-12 shadow-inner">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
              <div>
                <h3 className="font-extrabold text-slate-800 mb-3 text-lg flex items-center gap-1">🐾 PetFood</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  La tienda favorita para perros felices. Ofrecemos la mejor nutrición premium del mercado, conectando directamente con MongoDB para brindarte el catálogo más veloz.
                </p>
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 mb-3 text-lg">Atención al Cliente</h3>
                <p className="text-sm text-slate-500">📞 Teléfono: (+56 2) 2 760 7777</p>
                <p className="text-sm text-slate-500">💬 Whatsapp: +56 9 7 214 9999</p>
                <p className="text-sm text-slate-500 mt-1">Horario: Lunes a Domingo de 09:00 a 20:00 hrs.</p>
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 mb-3 text-lg">Tecnologías Utilizadas</h3>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="rounded bg-slate-100 border border-slate-200 px-2 py-1">Python 3.12/3.13</span>
                  <span className="rounded bg-slate-100 border border-slate-200 px-2 py-1">Django 5.2</span>
                  <span className="rounded bg-slate-100 border border-slate-200 px-2 py-1">django-mongodb-backend</span>
                  <span className="rounded bg-slate-100 border border-slate-200 px-2 py-1">Next.js 16</span>
                  <span className="rounded bg-slate-100 border border-slate-200 px-2 py-1">Tailwind CSS v4</span>
                  <span className="rounded bg-slate-100 border border-slate-200 px-2 py-1">MongoDB 8.0</span>
                </div>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
              &copy; {new Date().getFullYear()} PetFood. Todos los derechos reservados. Basado en el diseño e-commerce de SuperZoo.
            </div>
          </div>
        </footer>

        {/* 6. Floating WhatsApp widget (Green pulsing button) */}
        <a
          href="https://wa.me/56972149999"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/30 hover:bg-emerald-600 active:scale-95 transition-all duration-200 animate-bounce"
          title="Atención por Whatsapp"
        >
          <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg">
            <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3 18.7-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
          </svg>
        </a>

      </body>
    </html>
  );
}
