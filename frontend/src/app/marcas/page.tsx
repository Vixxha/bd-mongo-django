"use client";

import { useEffect, useState } from "react";
import { getBrands, createBrand, Brand } from "@/lib/api";

export default function MarcasPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form States
  const [showModal, setShowModal] = useState(false);
  const [nombre, setNombre] = useState("");
  const [paisOrigen, setPaisOrigen] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function loadBrands() {
    setLoading(true);
    setError(null);
    try {
      const data = await getBrands();
      setBrands(data || []);
    } catch (err: any) {
      setError("No se pudieron cargar las marcas. ¿Está activo el backend?");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBrands();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg(null);

    if (!nombre.trim()) {
      setFormError("El nombre de la marca es obligatorio");
      return;
    }

    setSubmitting(true);
    try {
      await createBrand({
        nombre: nombre.trim(),
        pais_origen: paisOrigen.trim() || undefined,
        descripcion: descripcion.trim() || undefined
      });
      setSuccessMsg("¡Marca agregada exitosamente!");
      setNombre("");
      setPaisOrigen("");
      setDescripcion("");
      setShowModal(false);
      // Reload brand list
      loadBrands();
    } catch (err: any) {
      setFormError(err.message || "Error al crear la marca");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <span>🏢</span> Fabricantes y Marcas
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Gestiona los socios y las marcas de alimentos para mascotas de nuestro catálogo.
          </p>
        </div>
        <button
          onClick={() => {
            setFormError(null);
            setSuccessMsg(null);
            setShowModal(true);
          }}
          className="bg-red-650 hover:bg-red-700 text-white font-black text-sm px-6 py-3 rounded-full uppercase transition-all duration-200 shadow-lg shadow-red-650/20 cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span>➕</span> Nueva Marca
        </button>
      </div>

      {/* Main content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
          <p className="text-slate-500 font-semibold text-sm">Cargando marcas registradas...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-3xl text-center space-y-2">
          <p className="font-bold">{error}</p>
        </div>
      ) : brands.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100 space-y-4">
          <div className="text-5xl">🏢🤷‍♂️</div>
          <h3 className="text-lg font-black text-slate-800">No hay marcas registradas</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            Aún no se han agregado marcas en la base de datos de MongoDB. ¡Sé el primero en crear una marca!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {brands.map((brand) => (
            <div
              key={brand.id}
              className="bg-white rounded-3xl border border-slate-150 p-6 shadow-xs hover:shadow-md hover:border-slate-350 transition-all duration-300 flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-2.5">
                <div className="flex justify-between items-start">
                  <h3 className="font-black text-lg text-slate-800 group-hover:text-red-650 transition-colors">
                    {brand.nombre}
                  </h3>
                  {brand.pais_origen && (
                    <span className="text-[10px] font-black tracking-widest text-slate-400 bg-slate-100 border border-slate-200/50 px-2.5 py-1 rounded-md uppercase">
                      📍 {brand.pais_origen}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {brand.descripcion || "Sin descripción proporcionada para este fabricante de alimentos."}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="text-slate-400 font-bold">ID: {brand.id.slice(-6)}</span>
                <span className="text-red-650 group-hover:underline font-black cursor-pointer">
                  Ver productos ➜
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Brand Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setShowModal(false)}
          />

          {/* Modal content */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full relative z-10 shadow-2xl border border-slate-100 transform scale-100 transition-all space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-800">Agregar Nueva Marca</h2>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-xs font-bold">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Nombre de la Marca *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Royal Canin"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">País de Origen</label>
                <input
                  type="text"
                  placeholder="Ej. Francia"
                  value={paisOrigen}
                  onChange={(e) => setPaisOrigen(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Descripción</label>
                <textarea
                  placeholder="Escribe una breve descripción del fabricante de alimentos..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black uppercase py-3 rounded-full transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-red-650 hover:bg-red-700 text-white text-xs font-black uppercase py-3 rounded-full transition-all disabled:opacity-50 shadow-md shadow-red-650/20 cursor-pointer"
                >
                  {submitting ? "Guardando..." : "Guardar Marca"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
