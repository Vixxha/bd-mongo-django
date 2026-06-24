from django.db import models
from django.core.exceptions import ValidationError
from django_mongodb_backend.models import EmbeddedModel
from django_mongodb_backend.fields import EmbeddedModelArrayField, ArrayField

class Marca(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    pais_origen = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.nombre

class Resenia(EmbeddedModel):
    usuario = models.CharField(max_length=100)
    comentario = models.TextField()
    calificacion = models.IntegerField()  # Rango de 1 a 5
    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.usuario} ({self.calificacion}/5)"

class Producto(models.Model):
    TIPO_CHOICES = [
        ('seco', 'Seco'),
        ('humedo', 'Húmedo'),
        ('snack', 'Snack'),
        ('premio', 'Premio'),
    ]
    EDAD_CHOICES = [
        ('cachorro', 'Cachorro'),
        ('adulto', 'Adulto'),
        ('senior', 'Senior'),
    ]

    nombre = models.CharField(max_length=200)
    descripcion = models.TextField()
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES)
    edad_recomendada = models.CharField(max_length=20, choices=EDAD_CHOICES)
    peso_kg = models.DecimalField(max_digits=5, decimal_places=2)
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField(default=0)
    disponible = models.BooleanField(default=True)
    fecha_registro = models.DateTimeField(auto_now_add=True)
    
    # Relación clásica con Marca
    marca = models.ForeignKey(Marca, on_delete=models.CASCADE, related_name='productos')
    
    # Campos específicos de MongoDB
    ingredientes = ArrayField(models.CharField(max_length=100), blank=True, default=list)
    resenias = EmbeddedModelArrayField(Resenia, blank=True, default=list)

    def __str__(self):
        return self.nombre

    @property
    def promedio_calificacion(self):
        if not self.resenias:
            return 0.0
        total = sum(r.calificacion for r in self.resenias)
        return round(total / len(self.resenias), 2)

class Pedido(models.Model):
    ESTADO_CHOICES = [
        ('pendiente', 'Pendiente'),
        ('confirmado', 'Confirmado'),
        ('cancelado', 'Cancelado'),
    ]

    producto = models.ForeignKey(Producto, on_delete=models.CASCADE, related_name='pedidos')
    cliente = models.CharField(max_length=150)
    cantidad = models.PositiveIntegerField()
    fecha_pedido = models.DateTimeField(auto_now_add=True)
    estado = models.CharField(max_length=20, choices=ESTADO_CHOICES, default='pendiente')

    def __str__(self):
        return f"Pedido {self.id} - {self.cliente}"

    def clean(self):
        super().clean()
        if self.cantidad is not None and self.cantidad <= 0:
            raise ValidationError("La cantidad del pedido debe ser mayor a 0.")
            
        if self.estado == 'confirmado':
            is_already_confirmed = False
            if self.pk:
                try:
                    orig = Pedido.objects.get(pk=self.pk)
                    if orig.estado == 'confirmado':
                        is_already_confirmed = True
                except Pedido.DoesNotExist:
                    pass
            
            if not is_already_confirmed:
                if self.producto.stock < self.cantidad:
                    raise ValidationError(f"No hay suficiente stock para el producto '{self.producto.nombre}'. Stock disponible: {self.producto.stock}.")

    def save(self, *args, **kwargs):
        self.full_clean()
        if self.estado == 'confirmado':
            is_already_confirmed = False
            if self.pk:
                try:
                    orig = Pedido.objects.get(pk=self.pk)
                    if orig.estado == 'confirmado':
                        is_already_confirmed = True
                except Pedido.DoesNotExist:
                    pass
            
            if not is_already_confirmed:
                self.producto.stock -= self.cantidad
                # Actualizar disponibilidad si el stock llega a 0
                if self.producto.stock == 0:
                    self.producto.disponible = False
                self.producto.save()
                
        super().save(*args, **kwargs)
