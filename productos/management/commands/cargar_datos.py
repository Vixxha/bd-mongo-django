from django.core.management.base import BaseCommand
from productos.models import Marca, Producto, Resenia

class Command(BaseCommand):
    help = 'Carga datos de prueba para marcas y productos en MongoDB'

    def handle(self, *args, **kwargs):
        self.stdout.write("Limpiando base de datos...")
        Producto.objects.all().delete()
        Marca.objects.all().delete()

        self.stdout.write("Creando marcas...")
        acana = Marca.objects.create(
            nombre="Acana",
            pais_origen="Canadá",
            descripcion="Alimentos biológicamente apropiados para perros y gatos elaborados con ingredientes frescos."
        )
        royal = Marca.objects.create(
            nombre="Royal Canin",
            pais_origen="Francia",
            descripcion="Nutrición salud para mascotas adaptada a su tamaño, edad, raza y estilo de vida."
        )
        taste = Marca.objects.create(
            nombre="Taste of the Wild",
            pais_origen="EEUU",
            descripcion="Alimentos premium para mascotas libres de granos elaborados con carnes asadas reales."
        )
        orijen = Marca.objects.create(
            nombre="Orijen",
            pais_origen="Canadá",
            descripcion="El estándar de oro en nutrición de mascotas con alto contenido de carnes frescas."
        )

        self.stdout.write("Creando productos con reseñas embebidas...")
        
        # Producto 1
        p1 = Producto.objects.create(
            nombre="Acana Wild Prairie Dog",
            descripcion="Alimento seco premium con pollo, pavo, pescado y huevos frescos de corral.",
            tipo="seco",
            edad_recomendada="adulto",
            peso_kg=11.4,
            precio=85.00,
            stock=15,
            disponible=True,
            marca=acana,
            ingredientes=["pollo deshuesado", "pavo deshuesado", "menudencias de pollo", "huevo entero"]
        )
        p1.resenias = [
            Resenia(usuario="Juan Pérez", comentario="Excelente alimento, el pelo de mi perro brilla mucho.", calificacion=5),
            Resenia(usuario="Ana Gómez", comentario="A mi labrador le encanta, aunque el precio es un poco elevado.", calificacion=4)
        ]
        p1.save()

        # Producto 2
        p2 = Producto.objects.create(
            nombre="Royal Canin Mini Puppy",
            descripcion="Alimento seco específico para cachorros de razas pequeñas de hasta 10 meses de edad.",
            tipo="seco",
            edad_recomendada="cachorro",
            peso_kg=3.0,
            precio=28.50,
            stock=25,
            disponible=True,
            marca=royal,
            ingredientes=["harina de pollo", "arroz de cervecería", "grasa de pollo", "gluten de trigo"]
        )
        p2.resenias = [
            Resenia(usuario="Carlos Ruiz", comentario="Mis cachorros crecen con mucha energía y sin problemas digestivos.", calificacion=5)
        ]
        p2.save()

        # Producto 3
        p3 = Producto.objects.create(
            nombre="Taste of the Wild High Prairie Canine",
            descripcion="Fórmula libre de granos con carne de bisonte y venado asado para todo tipo de perros.",
            tipo="seco",
            edad_recomendada="adulto",
            peso_kg=12.2,
            precio=69.90,
            stock=12,
            disponible=True,
            marca=taste,
            ingredientes=["bisonte", "venado asado", "harina de cordero", "camote", "chícharos"]
        )
        p3.save()

        # Producto 4
        p4 = Producto.objects.create(
            nombre="Orijen Senior Dog",
            descripcion="Nutrición rica en proteínas de origen animal para perros de edad avanzada.",
            tipo="seco",
            edad_recomendada="senior",
            peso_kg=5.9,
            precio=58.00,
            stock=6,
            disponible=True,
            marca=orijen,
            ingredientes=["pollo deshuesado", "pavo deshuesado", "platija entera", "caballa entera"]
        )
        p4.resenias = [
            Resenia(usuario="Lucía Méndez", comentario="Perfecto para mi perro de 10 años, lo digiere excelente.", calificacion=5),
            Resenia(usuario="Pedro Soto", comentario="Un poco duro para masticar para perros muy viejitos.", calificacion=3)
        ]
        p4.save()

        # Producto 5
        p5 = Producto.objects.create(
            nombre="Húmedo Taste of the Wild Sierra Mountain",
            descripcion="Alimento húmedo enlatado con cordero en salsa para perros de todas las edades.",
            tipo="humedo",
            edad_recomendada="adulto",
            peso_kg=0.39,
            precio=3.99,
            stock=40,
            disponible=True,
            marca=taste,
            ingredientes=["cordero", "caldo de cordero", "caldo de vegetales", "hígado de cordero"]
        )
        p5.resenias = [
            Resenia(usuario="Marcos Diaz", comentario="Muy apetitoso, ideal para mezclar con las croquetas secas.", calificacion=5)
        ]
        p5.save()

        # Producto 6
        p6 = Producto.objects.create(
            nombre="Snack Dental Royal Canin Oral Care",
            descripcion="Snacks diseñados para ayudar a limpiar los dientes y refrescar el aliento de tu mascota.",
            tipo="snack",
            edad_recomendada="adulto",
            peso_kg=0.15,
            precio=7.50,
            stock=80,
            disponible=True,
            marca=royal,
            ingredientes=["harina de maíz", "proteína de ave deshidratada", "celulosa en polvo"]
        )
        p6.save()

        self.stdout.write(self.style.SUCCESS("¡Datos de prueba cargados con éxito!"))
