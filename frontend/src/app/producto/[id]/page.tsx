"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getProduct, deleteProduct, createOrder, addReview, Product, Review } from "@/lib/api";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review Form States
  const [usuario, setUsuario] = useState("");
  const [comentario, setComentario] = useState("");
  const [calificacion, setCalificacion] = useState(5);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Order Form States
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [cliente, setCliente] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  async function loadProduct() {
    setLoading(true);
    setError(null);
    try {
      const data = await getProduct(productId);
      setProduct(data);
    } catch (err: any) {
      setError("No se pudo cargar la información del producto.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const handleDelete = async () => {
    if (!confirm("¿Estás seguro de que deseas eliminar este producto permanentemente?")) {
      return;
    }
    try {
      await deleteProduct(productId);
      router.push("/");
    } catch (err: any) {
      alert("Error al eliminar el producto: " + err.message);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);

    if (!usuario.trim() || !comentario.trim()) {
      setReviewError("Por favor completa tu nombre y comentario.");
      return;
    }

    setReviewSubmitting(true);
    try {
      await addReview(productId, {
        usuario: usuario.trim(),
        comentario: comentario.trim(),
        calificacion
      });
      setUsuario("");
      setComentario("");
      setCalificacion(5);
      // Reload product data to get updated review list
      await loadProduct();
    } catch (err: any) {
      setReviewError(err.message || "Error al añadir la reseña.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    setOrderSuccess(false);

    if (!cliente.trim() || cantidad < 1) {
      setOrderError("Por favor ingresa tu nombre y una cantidad válida.");
      return;
    }

    if (product && cantidad > product.stock) {
      setOrderError(`No hay stock suficiente. Stock disponible: ${product.stock} unidades.`);
      return;
    }

    setOrderSubmitting(true);
    try {
      await createOrder({
        producto: productId,
        cliente: cliente.trim(),
        cantidad,
        estado: "pendiente"
      });
      setOrderSuccess(true);
      setCliente("");
      setCantidad(1);
      // Reload product info to update stock display
      await loadProduct();
    } catch (err: any) {
      setOrderError(err.message || "Error al confirmar el pedido.");
    } finally {
      setOrderSubmitting(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      minimumFractionDigits: 0
    }).format(val);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-650 border-t-transparent"></div>
        <p className="text-slate-500 font-semibold text-sm">Cargando detalles del alimento...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-8 rounded-3xl text-center space-y-4 max-w-lg mx-auto">
        <h2 className="text-lg font-black">Error</h2>
        <p className="text-sm font-semibold">{error || "Producto no encontrado."}</p>
        <Link
          href="/"
          className="inline-block bg-slate-900 text-white text-xs font-black px-6 py-2.5 rounded-full uppercase"
        >
          Volver al Catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      
      {/* Back button & Admin Controls */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <Link
          href="/"
          className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1"
        >
          <span>◀</span> Volver al Catálogo
        </Link>
        <div className="flex gap-2">
          <Link
            href={`/producto/${product.id}/editar`}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black px-4.5 py-2.5 rounded-full uppercase transition-all"
          >
            ✏️ Editar
          </Link>
          <button
            onClick={handleDelete}
            className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-black px-4.5 py-2.5 rounded-full uppercase transition-all cursor-pointer"
          >
            🗑️ Eliminar
          </button>
        </div>
      </div>

      {/* Main product view */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-8 p-6 sm:p-8">
        
        {/* Left Column: Visual representation */}
        <div className="md:col-span-5 bg-slate-50 rounded-2xl h-80 md:h-[400px] flex items-center justify-center relative overflow-hidden">
          <span className="text-8xl select-none">
            {product.tipo === "seco" ? "🍖" : product.tipo === "humedo" ? "🥫" : "🍪"}
          </span>
          <span className="absolute bottom-4 right-4 bg-slate-900/60 backdrop-blur-xs text-white text-xs font-bold px-3 py-1 rounded-md">
            Peso neto: {product.peso_kg} kg
          </span>
        </div>

        {/* Right Column: Detailed Product Info */}
        <div className="md:col-span-7 space-y-6 flex flex-col justify-between">
          
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="text-xs font-black tracking-widest text-red-600 uppercase bg-red-55/60 border border-red-200/50 px-3 py-1 rounded-full">
                🏢 {product.marca?.nombre || "Sin marca"}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase">
                  🧬 {product.tipo_display}
                </span>
                <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase">
                  🐶 {product.edad_recomendada_display}
                </span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 leading-tight">
              {product.nombre}
            </h1>

            <div className="flex items-center gap-2">
              <div className="text-amber-500 flex items-center font-bold text-sm">
                {"★".repeat(Math.round(product.promedio_calificacion || 5))}
                {"☆".repeat(5 - Math.round(product.promedio_calificacion || 5))}
                <span className="ml-1.5 text-slate-600 font-extrabold text-xs">
                  {product.promedio_calificacion.toFixed(1)} / 5.0 ({product.resenias.length} reseñas)
                </span>
              </div>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed">
              {product.descripcion}
            </p>

            {/* Ingredients Badge list */}
            {product.ingredientes && product.ingredientes.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Ingredientes Principales</span>
                <div className="flex flex-wrap gap-1.5">
                  {product.ingredientes.map((ing, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-100 text-slate-650 text-xs font-semibold px-3 py-1 rounded-full border border-slate-200/50"
                    >
                      🌱 {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div>
                <div className="text-xs font-bold text-slate-400">Precio Oferta</div>
                <div className="text-2xl sm:text-3xl font-black text-red-650 mt-1">
                  {formatCurrency(product.precio)}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-slate-400">Disponibilidad en Tienda</div>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${product.disponible && product.stock > 0 ? "bg-emerald-500" : "bg-slate-400"}`}></span>
                  <span className="text-sm font-extrabold text-slate-700">
                    {product.disponible && product.stock > 0 ? `En Stock (${product.stock} un.)` : "Sin Stock"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            {product.disponible && product.stock > 0 ? (
              <button
                onClick={() => {
                  setOrderError(null);
                  setOrderSuccess(false);
                  setShowOrderModal(true);
                }}
                className="w-full bg-red-650 hover:bg-red-700 text-white font-black text-sm uppercase py-4 rounded-full transition-all duration-200 shadow-xl shadow-red-650/20 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                🛒 Comprar / Hacer Pedido Rápido
              </button>
            ) : (
              <button
                disabled
                className="w-full bg-slate-200 text-slate-400 font-black text-sm uppercase py-4 rounded-full cursor-not-allowed flex items-center justify-center gap-2"
              >
                Agotado Temporalmente
              </button>
            )}
          </div>

        </div>

      </div>

      {/* Review Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Add Review */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 space-y-5 h-fit">
          <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3">
            Añadir una Reseña ⭐
          </h2>

          {reviewError && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs font-bold">
              ⚠️ {reviewError}
            </div>
          )}

          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Tu Nombre</label>
              <input
                type="text"
                required
                placeholder="Ej. Juan Pérez"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Calificación</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setCalificacion(val)}
                    className={`text-2xl cursor-pointer transition-transform active:scale-90 ${val <= calificacion ? "text-amber-500" : "text-slate-300"}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Tu Comentario</label>
              <textarea
                required
                placeholder="Cuéntanos qué tal le pareció la comida a tu mascota..."
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                rows={3}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={reviewSubmitting}
              className="w-full bg-slate-900 hover:bg-slate-850 text-white text-xs font-black uppercase py-3.5 rounded-full transition-all cursor-pointer disabled:opacity-50"
            >
              {reviewSubmitting ? "Enviando..." : "Enviar Reseña"}
            </button>
          </form>
        </div>

        {/* Right: Review List */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
          <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex justify-between items-center">
            <span>Comentarios de Clientes</span>
            <span className="text-xs font-extrabold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
              {product.resenias.length} opiniones
            </span>
          </h2>

          {product.resenias.length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <p className="text-sm font-semibold text-slate-500">Aún no hay opiniones de este producto.</p>
              <p className="text-xs text-slate-400">¡Sé el primero en calificar este alimento para perros!</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 space-y-5">
              {product.resenias.map((review, idx) => (
                <div key={idx} className="pt-4 first:pt-0 space-y-1.5 text-left">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-sm text-slate-850">{review.usuario}</span>
                    <span className="text-amber-500 text-xs">
                      {"★".repeat(review.calificacion)}
                      {"☆".repeat(5 - review.calificacion)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-snug">
                    {review.comentario}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Order Modal Form */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setShowOrderModal(false)} />
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full relative z-10 shadow-2xl border border-slate-100 transform transition-all space-y-6">
            
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-800">Confirmar Compra</h2>
              <button onClick={() => setShowOrderModal(false)} className="text-slate-400 hover:text-slate-650 font-bold">✕</button>
            </div>

            {orderSuccess ? (
              <div className="space-y-4 text-center py-4">
                <div className="text-5xl">🎉🐶</div>
                <h3 className="text-lg font-black text-slate-850">¡Pedido Realizado!</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Tu pedido se ha procesado exitosamente en nuestra base de datos. Puedes ver el estado en la sección de Historial.
                </p>
                <div className="flex gap-2 pt-2">
                  <Link
                    href="/pedidos"
                    className="flex-1 bg-red-650 text-white text-xs font-black uppercase py-3 rounded-full text-center hover:bg-red-700"
                  >
                    Ver mis pedidos
                  </Link>
                  <button
                    onClick={() => {
                      setShowOrderModal(false);
                      setOrderSuccess(false);
                    }}
                    className="flex-1 bg-slate-100 text-slate-700 text-xs font-black uppercase py-3 rounded-full hover:bg-slate-200"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-4">
                {orderError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs font-bold">
                    ⚠️ {orderError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Producto Seleccionado</label>
                  <div className="bg-slate-50 rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-800">
                    {product.nombre}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Nombre del Cliente *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Francisca Silva"
                    value={cliente}
                    onChange={(e) => setCliente(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Cantidad</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={product.stock}
                      value={cantidad}
                      onChange={(e) => setCantidad(parseInt(e.target.value) || 1)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
                    />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Total Estimado</div>
                    <div className="text-base sm:text-lg font-black text-red-650 pt-1.5">
                      {formatCurrency(product.precio * cantidad)}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowOrderModal(false)}
                    className="flex-1 bg-slate-100 text-slate-700 text-xs font-black uppercase py-3 rounded-full hover:bg-slate-200 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={orderSubmitting}
                    className="flex-1 bg-red-650 hover:bg-red-700 text-white text-xs font-black uppercase py-3 rounded-full shadow-md shadow-red-600/10 cursor-pointer"
                  >
                    {orderSubmitting ? "Procesando..." : "Confirmar Pedido"}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
