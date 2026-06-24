from django.contrib import admin
from .models import Marca, Producto, Pedido

@admin.register(Marca)
class MarcaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'pais_origen')
    search_fields = ('nombre', 'pais_origen')

@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'marca', 'tipo', 'edad_recomendada', 'peso_kg', 'precio', 'stock', 'disponible', 'promedio_calificacion')
    list_filter = ('tipo', 'edad_recomendada', 'disponible', 'marca')
    search_fields = ('nombre', 'descripcion')

@admin.register(Pedido)
class PedidoAdmin(admin.ModelAdmin):
    list_display = ('id', 'producto', 'cliente', 'cantidad', 'fecha_pedido', 'estado')
    list_filter = ('estado', 'fecha_pedido')
    search_fields = ('cliente', 'producto__nombre')
