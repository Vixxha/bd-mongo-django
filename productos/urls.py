from django.urls import path
from . import views

urlpatterns = [
    path('productos/', views.api_producto_list, name='api_producto_list'),
    path('productos/<str:producto_id>/', views.api_producto_detail, name='api_producto_detail'),
    path('productos/<str:producto_id>/resenias/', views.api_resenia_create, name='api_resenia_create'),
    path('marcas/', views.api_marca_list, name='api_marca_list'),
    path('pedidos/', views.api_pedido_list, name='api_pedido_list'),
]
