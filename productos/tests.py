import json
from django.test import TestCase, Client
from django.urls import reverse
from django.core.exceptions import ValidationError
from .models import Marca, Producto, Resenia, Pedido

class PetFoodTestCase(TestCase):
    def setUp(self):
        # Crear marca de prueba
        self.marca = Marca.objects.create(
            nombre="Acana Test",
            pais_origen="Canadá",
            descripcion="Descripción de prueba"
        )
        
        # Crear producto de prueba
        self.producto = Producto.objects.create(
            nombre="Croquetas Test",
            descripcion="Delicioso alimento seco",
            tipo="seco",
            edad_recomendada="adulto",
            peso_kg=10.0,
            precio=50.00,
            stock=10,
            disponible=True,
            marca=self.marca,
            ingredientes=["pollo", "arroz"]
        )

    def test_promedio_calificacion(self):
        """Verifica que la propiedad de promedio de calificación funcione correctamente."""
        self.assertEqual(self.producto.promedio_calificacion, 0.0)
        
        # Añadir reseñas embebidas
        self.producto.resenias = [
            Resenia(usuario="User1", comentario="Bueno", calificacion=4),
            Resenia(usuario="User2", comentario="Excelente", calificacion=5),
        ]
        self.producto.save()
        
        # Recargar producto
        p = Producto.objects.get(id=self.producto.id)
        self.assertEqual(p.promedio_calificacion, 4.5)

    def test_pedido_insufficient_stock(self):
        """Verifica que un pedido no pueda realizarse si supera el stock disponible."""
        pedido = Pedido(
            producto=self.producto,
            cliente="Juan",
            cantidad=15,  # Stock es 10
            estado="confirmado"
        )
        with self.assertRaises(ValidationError):
            pedido.full_clean()

    def test_pedido_success_and_stock_deduction(self):
        """Verifica que el stock disminuya al confirmar un pedido."""
        pedido = Pedido.objects.create(
            producto=self.producto,
            cliente="Juan",
            cantidad=3,
            estado="confirmado"
        )
        # Recargar producto
        p = Producto.objects.get(id=self.producto.id)
        self.assertEqual(p.stock, 7)
        self.assertTrue(p.disponible)

    def test_pedido_out_of_stock_disables_product(self):
        """Verifica que si el stock llega a 0, la disponibilidad pase a False."""
        pedido = Pedido.objects.create(
            producto=self.producto,
            cliente="Juan",
            cantidad=10,
            estado="confirmado"
        )
        p = Producto.objects.get(id=self.producto.id)
        self.assertEqual(p.stock, 0)
        self.assertFalse(p.disponible)

    def test_api_list_products(self):
        """Prueba el endpoint de listar productos."""
        client = Client()
        response = client.get(reverse('api_producto_list'))
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.content)
        self.assertTrue(data['success'])
        self.assertEqual(len(data['productos']), 1)
        self.assertEqual(data['productos'][0]['nombre'], "Croquetas Test")
