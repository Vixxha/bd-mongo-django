"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import PromoCarousel from "@/components/PromoCarousel";
import { getProducts, getBrands, Product, Brand } from "@/lib/api";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default function Home(props: { searchParams: SearchParams }) {
  const searchParams = use(props.searchParams);
  const searchPhrase = typeof searchParams.q === "string" ? searchParams.q : "";
  const filterTipo = typeof searchParams.tipo === "string" ? searchParams.tipo : "";

  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter States
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [selectedEdad, setSelectedEdad] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Fetch Brands
  useEffect(() => {
    async function loadBrands() {
      try {
        const brandsList = await getBrands();
        setBrands(brandsList || []);
      } catch (err) {
        console.error("Error cargando marcas:", err);
      }
    }
    loadBrands();
  }, []);

  // Fetch Products based on search, tipo, brand, and age filters
  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      setError(null);
      try {
        const data = await getProducts({
          q: searchPhrase || undefined,
          tipo: filterTipo || undefined,
          edad_recomendada: selectedEdad || undefined,
          page: currentPage
        });
        
        // Apply local brand filtering since Django doesn't always have it, or filter on backend if supported
        let filteredProducts = data.productos || [];
        if (selectedBrand) {
          filteredProducts = filteredProducts.filter(
            (p: Product) => p.marca && p.marca.id === selectedBrand
          );
        }
        setProducts(filteredProducts);
        setTotalPages(data.paginas_totales || 1);
      } catch (err: any) {
        setError("Error al cargar los alimentos. Revisa si el backend de Django está activo.");
        console.error("Error loading products:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, [searchPhrase, filterTipo, selectedBrand, selectedEdad, currentPage]);

  const resetFilters = () => {
    setSelectedBrand("");
    setSelectedEdad("");
    setCurrentPage(1);
  };

  // Helper to format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      minimumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="space-y-10">
      
      {/* Promo Carousel */}
      <PromoCarousel />

      {/* Main Grid: Filters & Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-1.5">
                <span>⚡</span> Filtros
              </h2>
              {(selectedBrand || selectedEdad || filterTipo || searchPhrase) && (
                <button
                  onClick={resetFilters}
                  className="text-xs text-red-600 hover:text-red-800 font-bold transition-colors cursor-pointer"
                >
                  Limpiar todos
                </button>
              )}
            </div>

            {/* Current Context info */}
            {(searchPhrase || filterTipo) && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Activos</span>
                <div className="flex flex-wrap gap-1.5">
                  {searchPhrase && (
                    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                      🔍 &quot;{searchPhrase}&quot;
                    </span>
                  )}
                  {filterTipo && (
                    <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 px-2.5 py-1 rounded-full text-xs font-semibold border border-red-100 uppercase">
                      🍗 {filterTipo}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Brand Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Marca</label>
              <select
                value={selectedBrand}
                onChange={(e) => {
                  setSelectedBrand(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="">Todas las marcas</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Age Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Edad Recomendada</label>
              <div className="flex flex-col gap-2">
                {[
                  { value: "", label: "Todas las edades" },
                  { value: "cachorro", label: "Cachorros 🐶" },
                  { value: "adulto", label: "Adultos 🐕" },
                  { value: "senior", label: "Senior 👵🐶" }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => {
                      setSelectedEdad(item.value);
                      setCurrentPage(1);
                    }}
                    className={`text-left px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                      selectedEdad === item.value
                        ? "bg-amber-400 text-slate-900 shadow-sm"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Product Catalog Grid */}
        <div className="lg:col-span-3 space-y-8">
          
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
            <div>
              <h1 className="text-xl font-extrabold text-slate-800">
                {filterTipo ? `Alimento ${filterTipo.charAt(0).toUpperCase() + filterTipo.slice(1)}` : "Nutrición para Perros"}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {products.length} {products.length === 1 ? "producto encontrado" : "productos encontrados"}
              </p>
            </div>
            
            {/* Quick Links */}
            <div className="flex gap-2">
              <Link
                href="/producto/crear"
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs sm:text-sm font-extrabold px-4.5 py-2.5 rounded-full transition-all duration-200 shadow-sm flex items-center gap-1.5"
              >
                <span>➕</span> Agregar Producto
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-400 border-t-transparent"></div>
              <p className="text-slate-500 font-semibold text-sm">Cargando productos de mascota...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-3xl text-center space-y-3">
              <p className="font-bold">{error}</p>
              <p className="text-xs text-red-500">Asegúrate de que el servidor Django esté corriendo en `http://localhost:8000` y cargado con datos (`python manage.py cargar_datos`).</p>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100 space-y-4">
              <div className="text-5xl">🤷‍♂️🐶</div>
              <h3 className="text-lg font-black text-slate-800">No encontramos productos</h3>
              <p className="text-slate-400 text-sm max-w-sm mx-auto">
                No hay alimentos que coincidan con los filtros seleccionados en este momento. Intenta cambiar de categoría o buscar otro término.
              </p>
              <button
                onClick={resetFilters}
                className="bg-red-650 hover:bg-red-700 text-white text-xs font-black px-6 py-2.5 rounded-full uppercase transition-all"
              >
                Limpiar Filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl border border-slate-150 overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col group"
                >
                  {/* Card Header Media Placeholder */}
                  <div className="h-48 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                    <span className="text-5xl group-hover:scale-110 transition-transform duration-300 select-none">
                      {product.tipo === "seco" ? "🍖" : product.tipo === "humedo" ? "🥫" : "🍪"}
                    </span>
                    {product.disponible ? (
                      <span className="absolute top-4 left-4 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                        Disponible
                      </span>
                    ) : (
                      <span className="absolute top-4 left-4 bg-slate-500 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                        Agotado
                      </span>
                    )}
                    <span className="absolute bottom-4 right-4 bg-slate-900/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {product.peso_kg} kg
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black tracking-widest text-red-600 uppercase">
                          {product.marca?.nombre || "Sin Marca"}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-sm uppercase">
                          {product.edad_recomendada_display}
                        </span>
                      </div>
                      
                      <h3 className="font-extrabold text-slate-800 text-base leading-tight group-hover:text-red-650 transition-colors line-clamp-2">
                        {product.nombre}
                      </h3>

                      <p className="text-xs text-slate-400 line-clamp-2">
                        {product.descripcion}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                      <div>
                        <div className="text-xs font-bold text-slate-400">Precio</div>
                        <div className="text-lg font-black text-slate-800">
                          {formatCurrency(product.precio)}
                        </div>
                      </div>

                      <Link
                        href={`/producto/${product.id}`}
                        className="bg-red-650 hover:bg-red-700 text-white text-xs font-black px-4.5 py-2.5 rounded-full uppercase transition-all duration-200 flex items-center gap-1 shadow-sm shadow-red-600/10 group-hover:translate-x-0.5"
                      >
                        Ver Detalle <span>➜</span>
                      </Link>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 pt-6">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="bg-white border border-slate-200 text-slate-600 disabled:opacity-50 text-xs font-bold px-4 py-2.5 rounded-full shadow-xs hover:bg-slate-50 transition-all cursor-pointer"
              >
                ◀ Anterior
              </button>
              <span className="text-xs font-extrabold text-slate-500">
                Página {currentPage} de {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                className="bg-white border border-slate-200 text-slate-600 disabled:opacity-50 text-xs font-bold px-4 py-2.5 rounded-full shadow-xs hover:bg-slate-50 transition-all cursor-pointer"
              >
                Siguiente ▶
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
