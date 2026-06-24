"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Slide {
  id: number;
  image: string;
  badge: string;
  title: string;
  description: string;
  ctaText: string;
  ctaLink: string;
}

export default function PromoCarousel() {
  const slides: Slide[] = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=1200&auto=format&fit=crop",
      badge: "Cupón: SINIVA 💸",
      title: "DÍAS SIN IVA 🐾",
      description: "La tienda para mascotas felices. Descuento del 19% en tus marcas de alimento favoritas por compras sobre $60.000.",
      ctaText: "Ver Catálogo",
      ctaLink: "/"
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?q=80&w=1200&auto=format&fit=crop",
      badge: "Nutrición Premium 🍖",
      title: "INGREDIENTES NATURALES",
      description: "Recetas preparadas con ingredientes frescos y balanceados para una digestión saludable y un pelo fuerte y brillante.",
      ctaText: "Añadir Alimento",
      ctaLink: "/producto/crear"
    },
    {
      id: 3,
      image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1200&auto=format&fit=crop",
      badge: "Avalado por Expertos 🩺",
      title: "CUIDADO VETERINARIO",
      description: "Nuestras marcas son recomendadas por especialistas en salud y nutrición canina para asegurar una vida larga y activa.",
      ctaText: "Ver Pedidos",
      ctaLink: "/pedidos"
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  // Auto-rotation every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  return (
    <div className="relative group overflow-hidden rounded-3xl bg-slate-900 h-[320px] sm:h-[380px] md:h-[420px] shadow-xl border-b-4 border-amber-500">
      
      {/* Slides wrapper */}
      <div 
        className="w-full h-full flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {slides.map((slide) => (
          <div 
            key={slide.id}
            className="w-full h-full flex-shrink-0 relative flex items-center justify-start p-8 sm:p-16 text-white"
          >
            {/* Background image overlay with object-cover style */}
            <img 
              src={slide.image} 
              alt={slide.title}
              className="absolute inset-0 w-full h-full object-cover opacity-45 select-none pointer-events-none"
            />
            {/* Frosted / dark color gradient overlay for readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/85 to-transparent z-10" />

            {/* Slide Content */}
            <div className="max-w-lg space-y-4 z-20 text-left relative">
              <span className="inline-block bg-red-650 text-white text-[10px] font-black uppercase tracking-widest rounded-full px-3.5 py-1 border border-red-700 shadow-md">
                {slide.badge}
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight drop-shadow-md font-display uppercase">
                {slide.title}
              </h1>
              <p className="text-slate-350 font-medium text-xs sm:text-sm md:text-base leading-snug drop-shadow-sm max-w-md">
                {slide.description}
              </p>
              <div className="pt-2">
                <Link
                  href={slide.ctaLink}
                  className="inline-block rounded-full bg-red-650 px-8 py-3 text-center text-sm font-black text-white uppercase hover:bg-red-700 transition-all duration-200 hover:scale-105 shadow-lg shadow-red-650/40"
                >
                  {slide.ctaText}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Left Navigation Arrow */}
      <button
        onClick={prevSlide}
        className="absolute top-1/2 -translate-y-1/2 left-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white hover:bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
        title="Anterior"
      >
        &#10094;
      </button>

      {/* Right Navigation Arrow */}
      <button
        onClick={nextSlide}
        className="absolute top-1/2 -translate-y-1/2 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white hover:bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
        title="Siguiente"
      >
        &#10095;
      </button>

      {/* Circular Dot Indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2.5 w-2.5 rounded-full transition-all cursor-pointer ${
              currentIndex === idx 
                ? "bg-amber-500 w-6" 
                : "bg-white/50 hover:bg-white"
            }`}
          />
        ))}
      </div>

    </div>
  );
}
