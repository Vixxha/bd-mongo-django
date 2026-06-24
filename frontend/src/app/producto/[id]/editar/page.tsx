"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getProduct, updateProduct, getBrands, Brand } from "@/lib/api";

export default function EditarProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  const router = useRouter();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingBrands, setLoadingBrands] = useState(true);

  // Form States
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tipo, setTipo] = useState("seco");
  const [edadRecomendada, setEdadRecomendada] = useState("adulto");
  const [pesoKg, setPesoKg] = useState<number | "">("");
  const [precio, setPrecio] = useState<number | "">("");
  const [stock, setStock] = useState<number | "">(0);
  const [disponible, setDisponible] = useState(true);
  const [marcaId, setMarcaId] = useState("");
  const [ingredientesInput, setIngredientesInput] = useState("");
  
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Load brands
  useEffect(() => {
    async function loadBrands() {
      try {
        const data = await getBrands();
        setBrands(data || []);
      } catch (err) {
        console.error("Error loading brands:", err);
      } finally {
        setLoadingBrands(false);
      }
    }
    loadBrands();
  }, []);

  // Load existing product
  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      try {
        const data = await getProduct(productId);
        setNombre(data.nombre);
        setDescripcion(data.descripcion);
        setTipo(data.tipo);
        setEdadRecomendada(data.edad_recomendada);
        setPesoKg(data.peso_kg);
        setPrecio(data.precio);
        setStock(data.stock);
        setDisponible(data.disponible);
        setMarcaId(data.marca?.id || "");
        setIngredientesInput(data.ingredientes ? data.ingredientes.join(", ") : "");
      } catch (err) {
        setFormError("No se pudo cargar la información del producto.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!nombre.trim() || !descripcion.trim()) {
      setFormError("Por favor completa los campos obligatorios.");
      return;
    }

    if (pesoKg === "" || pesoKg <= 0) {
      setFormError("Por favor ingresa un peso válido mayor a 0.");
      return;
    }

    if (precio === "" || precio < 0) {
      setFormError("Por favor ingresa un precio válido mayor o igual a 0.");
      return;
    }

    if (stock === "" || stock < 0) {
      setFormError("Por favor ingresa un stock válido mayor o igual a 0.");
      return;
    }

    setSubmitting(true);
    try {
      // Parse ingredients comma list
      const ingredientes = ingredientesInput
        .split(",")
        .map((i) => i.trim())
        .filter((i) => i.length > 0);

      const productPayload = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        tipo,
        edad_recomendada: edadRecomendada,
        peso_kg: Number(pesoKg),
        precio: Number(precio),
        stock: Number(stock),
        disponible,
        marca: marcaId ? { id: marcaId } : null,
        ingredientes
      };

      await updateProduct(productId, productPayload);
      router.push(`/producto/${productId}`);
      router.refresh();
    } catch (err: any) {
      setFormError(err.message || "Error al actualizar el producto.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-650 border-t-transparent"></div>
        <p className="text-slate-500 font-semibold text-sm">Cargando datos del alimento...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      
      {/* Back button */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <Link
          href={`/producto/${productId}`}
          className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1"
        >
          <span>◀</span> Volver al Detalle
        </Link>
        <span className="text-xs font-extrabold text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase">
          Editar Alimento
        </span>
      </div>

      {/* Main Creation Card Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-850">Editar Alimento para Mascota 🐶🍖</h1>
          <p className="text-xs text-slate-400 mt-1">
            Modifica la ficha técnica o actualiza los precios y stock del catálogo.
          </p>
        </div>

        {formError && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-xs font-bold">
            ⚠️ {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Nombre del Alimento *</label>
            <input
              type="text"
              required
              placeholder="Ej. Puppy Puppy Razas Pequeñas"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all font-medium"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Descripción Detallada *</label>
            <textarea
              required
              placeholder="Ej. Alimento balanceado premium..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={4}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Tipo de Alimento</label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="seco">Seco (Croquetas) 🍖</option>
                <option value="humedo">Húmedo (Lata) 🥫</option>
                <option value="snack">Snack / Premio 🍪</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Edad Recomendada</label>
              <select
                value={edadRecomendada}
                onChange={(e) => setEdadRecomendada(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="cachorro">Cachorro 🐶</option>
                <option value="adulto">Adulto 🐕</option>
                <option value="senior">Senior 👵🐶</option>
              </select>
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Marca / Fabricante</label>
              <select
                value={marcaId}
                onChange={(e) => setMarcaId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
                disabled={loadingBrands}
              >
                <option value="">Ninguna / Genérico</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Peso Neto (kg) *</label>
              <input
                type="number"
                required
                step="0.01"
                min="0.01"
                placeholder="Ej. 15.0"
                value={pesoKg}
                onChange={(e) => setPesoKg(e.target.value !== "" ? parseFloat(e.target.value) : "")}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium"
              />
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Precio (CLP) *</label>
              <input
                type="number"
                required
                min="0"
                placeholder="Ej. 24990"
                value={precio}
                onChange={(e) => setPrecio(e.target.value !== "" ? parseInt(e.target.value) : "")}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-none focus:ring-2 focus:ring-amber-400 font-bold text-red-650"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Stock en Bodega *</label>
              <input
                type="number"
                required
                min="0"
                placeholder="Ej. 10"
                value={stock}
                onChange={(e) => setStock(e.target.value !== "" ? parseInt(e.target.value) : "")}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-none focus:ring-2 focus:ring-amber-400 font-bold"
              />
            </div>

            <div className="space-y-1 flex flex-col justify-end pb-1.5">
              <label className="inline-flex items-center gap-2.5 cursor-pointer py-2.5">
                <input
                  type="checkbox"
                  checked={disponible}
                  onChange={(e) => setDisponible(e.target.checked)}
                  className="rounded border-slate-350 text-red-650 focus:ring-red-650 h-5 w-5"
                />
                <span className="text-sm font-extrabold text-slate-700 select-none">Habilitar Disponibilidad</span>
              </label>
            </div>

          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Ingredientes Principales (separados por coma)</label>
            <input
              type="text"
              placeholder="Ej. Carne de pollo deshidratada, arroz integral, avena molida"
              value={ingredientesInput}
              onChange={(e) => setIngredientesInput(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-850 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all font-medium"
            />
            <p className="text-[10px] text-slate-400 font-semibold mt-1">Escribe cada ingrediente separado por comas.</p>
          </div>

          <div className="flex gap-4 pt-6 border-t border-slate-100">
            <Link
              href={`/producto/${productId}`}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black uppercase py-4 rounded-full text-center transition-all"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-red-650 hover:bg-red-700 text-white text-xs font-black uppercase py-4 rounded-full transition-all disabled:opacity-50 shadow-lg shadow-red-650/20 cursor-pointer text-center"
            >
              {submitting ? "Actualizando..." : "Actualizar Alimento"}
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}
