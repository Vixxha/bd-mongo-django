"use client";

import { useEffect, useState } from "react";
import { getOrders, Order } from "@/lib/api";

export default function PedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter
  const [statusFilter, setStatusFilter] = useState("");

  async function loadOrders() {
    setLoading(true);
    setError(null);
    try {
      const data = await getOrders();
      setOrders(data || []);
    } catch (err: any) {
      setError("No se pudieron cargar los pedidos. Revisa si el servidor Django está activo.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = statusFilter
    ? orders.filter((o) => o.estado === statusFilter)
    : orders;

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("es-CL", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return dateStr;
    }
  };

  // Helper to color-code status badges
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "pendiente":
        return "bg-amber-50 border border-amber-250 text-amber-800";
      case "procesado":
        return "bg-blue-50 border border-blue-250 text-blue-800";
      case "enviado":
        return "bg-purple-50 border border-purple-250 text-purple-800";
      case "entregado":
        return "bg-emerald-50 border border-emerald-250 text-emerald-800";
      case "cancelado":
        return "bg-red-50 border border-red-250 text-red-800";
      default:
        return "bg-slate-50 border border-slate-250 text-slate-800";
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <span>📦</span> Historial de Pedidos
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Seguimiento de compras y despachos de alimentos para mascotas realizados en la plataforma.
          </p>
        </div>
        <button
          onClick={loadOrders}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-sm px-5 py-2.5 rounded-full transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <span>🔄</span> Actualizar
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { value: "", label: "Todos los pedidos" },
          { value: "pendiente", label: "Pendientes ⏳" },
          { value: "procesado", label: "Procesados ⚙️" },
          { value: "enviado", label: "En Camino 🚚" },
          { value: "entregado", label: "Entregados ✅" },
          { value: "cancelado", label: "Cancelados ✕" }
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`text-xs sm:text-sm font-semibold px-4.5 py-2.5 rounded-full transition-all border cursor-pointer ${
              statusFilter === tab.value
                ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders list / table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-900 border-t-transparent"></div>
          <p className="text-slate-500 font-semibold text-sm">Cargando registros de compra...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-3xl text-center">
          <p className="font-bold">{error}</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100 space-y-4">
          <div className="text-5xl">📦🤷‍♂️</div>
          <h3 className="text-lg font-black text-slate-800">No hay pedidos registrados</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            Aún no se han realizado compras que coincidan con este filtro. ¡Navega al catálogo para hacer tu primer pedido!
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-black text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="py-4 px-6">ID Pedido</th>
                  <th className="py-4 px-6">Producto</th>
                  <th className="py-4 px-6">Cliente</th>
                  <th className="py-4 px-6">Cantidad</th>
                  <th className="py-4 px-6">Fecha y Hora</th>
                  <th className="py-4 px-6">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/50 transition-all">
                    <td className="py-4 px-6 font-mono font-bold text-slate-400">
                      #{order.id.slice(-6).toUpperCase()}
                    </td>
                    <td className="py-4 px-6 font-extrabold text-slate-850">
                      {order.producto_nombre || "Producto Desconocido"}
                    </td>
                    <td className="py-4 px-6 font-medium text-slate-600">
                      {order.cliente}
                    </td>
                    <td className="py-4 px-6 font-black text-slate-800">
                      {order.cantidad} {order.cantidad === 1 ? "unidad" : "unidades"}
                    </td>
                    <td className="py-4 px-6 text-slate-400 font-medium">
                      {formatDate(order.fecha_pedido)}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-xs ${getStatusBadgeClass(order.estado)}`}>
                        {order.estado_display || order.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
