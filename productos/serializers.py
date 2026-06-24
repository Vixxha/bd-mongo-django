from .models import Marca, Producto, Resenia, Pedido

def serialize_marca(marca):
    if not marca:
        return None
    return {
        'id': str(marca.id),
        'nombre': marca.nombre,
        'pais_origen': marca.pais_origen,
        'descripcion': marca.descripcion or ''
    }

def serialize_resenia(resenia):
    if not resenia:
        return None
    return {
        'usuario': resenia.usuario,
        'comentario': resenia.comentario,
        'calificacion': resenia.calificacion,
        'fecha': resenia.fecha.isoformat() if resenia.fecha else None
    }

def serialize_producto(producto):
    if not producto:
        return None
    
    # Serializamos la marca si existe
    marca_data = None
    if producto.marca:
        marca_data = {
            'id': str(producto.marca.id),
            'nombre': producto.marca.nombre
        }
        
    return {
        'id': str(producto.id),
        'nombre': producto.nombre,
        'descripcion': producto.descripcion,
        'tipo': producto.tipo,
        'tipo_display': producto.get_tipo_display(),
        'edad_recomendada': producto.edad_recomendada,
        'edad_recomendada_display': producto.get_edad_recomendada_display(),
        'peso_kg': float(producto.peso_kg) if producto.peso_kg else 0.0,
        'precio': float(producto.precio) if producto.precio else 0.0,
        'stock': producto.stock,
        'disponible': producto.disponible,
        'fecha_registro': producto.fecha_registro.isoformat() if producto.fecha_registro else None,
        'marca': marca_data,
        'ingredientes': producto.ingredientes or [],
        'resenias': [serialize_resenia(r) for r in (producto.resenias or [])],
        'promedio_calificacion': producto.promedio_calificacion
    }

def serialize_pedido(pedido):
    if not pedido:
        return None
    return {
        'id': str(pedido.id),
        'producto_id': str(pedido.producto.id),
        'producto_nombre': pedido.producto.nombre,
        'cliente': pedido.cliente,
        'cantidad': pedido.cantidad,
        'fecha_pedido': pedido.fecha_pedido.isoformat() if pedido.fecha_pedido else None,
        'estado': pedido.estado,
        'estado_display': pedido.get_estado_display()
    }
