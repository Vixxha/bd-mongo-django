import json
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.db.models import Q
from django.core.paginator import Paginator
from django.contrib import messages
from django.views.decorators.csrf import csrf_exempt
from django.core.exceptions import ValidationError

from .models import Marca, Producto, Resenia, Pedido
from .forms import MarcaForm, ProductoForm, ReseniaForm, PedidoForm
from .serializers import serialize_producto, serialize_marca, serialize_pedido, serialize_resenia

@csrf_exempt
def api_producto_list(request):
    """
    GET: Listar productos con filtros, búsqueda y paginación.
    POST: Crear un nuevo producto.
    """
    if request.method == 'GET':
        q = request.GET.get('q', '')
        tipo = request.GET.get('tipo', '')
        edad = request.GET.get('edad_recomendada', '')
        page_number = request.GET.get('page', 1)
        
        productos = Producto.objects.all().order_by('-fecha_registro')
        
        # Búsqueda por nombre o marca usando Q objects
        if q:
            productos = productos.filter(Q(nombre__icontains=q) | Q(marca__nombre__icontains=q))
            
        # Filtros
        if tipo:
            productos = productos.filter(tipo=tipo)
        if edad:
            productos = productos.filter(edad_recomendada=edad)
            
        # Paginación
        paginator = Paginator(productos, 6)  # 6 productos por página
        try:
            page_obj = paginator.get_page(page_number)
        except Exception:
            return JsonResponse({'success': False, 'message': 'Página inválida.'}, status=400)
            
        serialized_productos = [serialize_producto(p) for p in page_obj.object_list]
        
        return JsonResponse({
            'success': True,
            'productos': serialized_productos,
            'page': page_obj.number,
            'num_pages': paginator.num_pages,
            'total_items': paginator.count,
            'has_next': page_obj.has_next(),
            'has_previous': page_obj.has_previous(),
        })
        
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({'success': False, 'message': 'JSON inválido.'}, status=400)
            
        form = ProductoForm(data)
        if form.is_valid():
            producto = form.save()
            messages.success(request, f"Producto '{producto.nombre}' creado con éxito.")
            return JsonResponse({
                'success': True,
                'message': 'Producto creado con éxito.',
                'producto': serialize_producto(producto)
            }, status=201)
        else:
            # Simplificar mensajes de error
            errors = {field: [str(e) for e in err_list] for field, err_list in form.errors.items()}
            return JsonResponse({'success': False, 'errors': errors}, status=400)

    return JsonResponse({'success': False, 'message': 'Método no permitido.'}, status=405)

@csrf_exempt
def api_producto_detail(request, producto_id):
    """
    GET: Ver detalle de un producto.
    PUT: Editar un producto.
    DELETE: Eliminar un producto.
    """
    producto = get_object_or_404(Producto, id=producto_id)
    
    if request.method == 'GET':
        return JsonResponse({
            'success': True,
            'producto': serialize_producto(producto)
        })
        
    elif request.method == 'PUT':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({'success': False, 'message': 'JSON inválido.'}, status=400)
            
        form = ProductoForm(data, instance=producto)
        if form.is_valid():
            producto = form.save()
            messages.success(request, f"Producto '{producto.nombre}' editado con éxito.")
            return JsonResponse({
                'success': True,
                'message': 'Producto editado con éxito.',
                'producto': serialize_producto(producto)
            })
        else:
            errors = {field: [str(e) for e in err_list] for field, err_list in form.errors.items()}
            return JsonResponse({'success': False, 'errors': errors}, status=400)
            
    elif request.method == 'DELETE':
        nombre_producto = producto.nombre
        producto.delete()
        messages.success(request, f"Producto '{nombre_producto}' eliminado con éxito.")
        return JsonResponse({
            'success': True,
            'message': 'Producto eliminado con éxito.'
        })

    return JsonResponse({'success': False, 'message': 'Método no permitido.'}, status=405)

@csrf_exempt
def api_marca_list(request):
    """
    GET: Listar marcas.
    POST: Crear marca.
    """
    if request.method == 'GET':
        marcas = Marca.objects.all().order_by('nombre')
        return JsonResponse({
            'success': True,
            'marcas': [serialize_marca(m) for m in marcas]
        })
        
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({'success': False, 'message': 'JSON inválido.'}, status=400)
            
        form = MarcaForm(data)
        if form.is_valid():
            marca = form.save()
            messages.success(request, f"Marca '{marca.nombre}' creada con éxito.")
            return JsonResponse({
                'success': True,
                'message': 'Marca creada con éxito.',
                'marca': serialize_marca(marca)
            }, status=201)
        else:
            errors = {field: [str(e) for e in err_list] for field, err_list in form.errors.items()}
            return JsonResponse({'success': False, 'errors': errors}, status=400)

    return JsonResponse({'success': False, 'message': 'Método no permitido.'}, status=405)

@csrf_exempt
def api_resenia_create(request, producto_id):
    """
    POST: Añadir una reseña embebida al producto.
    """
    if request.method == 'POST':
        producto = get_object_or_404(Producto, id=producto_id)
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({'success': False, 'message': 'JSON inválido.'}, status=400)
            
        form = ReseniaForm(data)
        if form.is_valid():
            resenia = Resenia(
                usuario=form.cleaned_data['usuario'],
                comentario=form.cleaned_data['comentario'],
                calificacion=form.cleaned_data['calificacion']
            )
            # Agregar la reseña a la lista embebida
            if producto.resenias is None:
                producto.resenias = []
            producto.resenias.append(resenia)
            producto.save()
            
            messages.success(request, f"Reseña de '{resenia.usuario}' añadida con éxito.")
            return JsonResponse({
                'success': True,
                'message': 'Reseña añadida con éxito.',
                'resenia': serialize_resenia(resenia)
            }, status=201)
        else:
            errors = {field: [str(e) for e in err_list] for field, err_list in form.errors.items()}
            return JsonResponse({'success': False, 'errors': errors}, status=400)

    return JsonResponse({'success': False, 'message': 'Método no permitido.'}, status=405)

@csrf_exempt
def api_pedido_list(request):
    """
    GET: Listar pedidos.
    POST: Crear un nuevo pedido con validación de stock.
    """
    if request.method == 'GET':
        pedidos = Pedido.objects.all().order_by('-fecha_pedido')
        return JsonResponse({
            'success': True,
            'pedidos': [serialize_pedido(p) for p in pedidos]
        })
        
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({'success': False, 'message': 'JSON inválido.'}, status=400)
            
        form = PedidoForm(data)
        if form.is_valid():
            try:
                pedido = form.save()
                messages.success(request, "Pedido creado con éxito.")
                return JsonResponse({
                    'success': True,
                    'message': 'Pedido confirmado con éxito.',
                    'pedido': serialize_pedido(pedido)
                }, status=201)
            except ValidationError as ve:
                return JsonResponse({'success': False, 'message': ve.message}, status=400)
            except Exception as e:
                return JsonResponse({'success': False, 'message': str(e)}, status=500)
        else:
            errors = {field: [str(e) for e in err_list] for field, err_list in form.errors.items()}
            return JsonResponse({'success': False, 'errors': errors}, status=400)

    return JsonResponse({'success': False, 'message': 'Método no permitido.'}, status=405)
