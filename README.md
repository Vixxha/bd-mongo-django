# PetFood - Backend y Frontend con Django y MongoDB

Este proyecto es una aplicacion web completa para la gestion de productos alimenticios para mascotas, marcas y pedidos. Utiliza Django como framework de backend adaptado para bases de datos no relacionales mediante el conector django-mongodb-backend, y Next.js en el frontend para proporcionar una interfaz de usuario interactiva y moderna.

---

## Arquitectura del Sistema

El sistema esta estructurado en dos capas principales que se comunican a traves de una API RESTful de JSON.

```mermaid
graph TD
    Client[Cliente / Navegador Web] -->|HTTP / JSON| Frontend[Frontend Next.js]
    Frontend -->|API Requests| Backend[Backend Django]
    Backend -->|django-mongodb-backend| DB[(Base de Datos MongoDB)]
```

### Componentes de la Arquitectura
* **Frontend (Next.js):** Construido con TypeScript y React. Administra el renderizado, la navegacion y la interaccion con el usuario. Se conecta con el backend mediante peticiones asincronas.
* **Backend (Django):** Procesa la logica de negocio, expone los endpoints de la API, valida los datos mediante formularios de Django y se conecta a MongoDB.
* **Base de Datos (MongoDB):** Almacena de forma no relacional la informacion del sistema, aprovechando las ventajas de guardar datos jerarquicos de manera nativa (arreglos de strings y objetos embebidos).

---

## Modelo de Datos

El diseño de la base de datos combina relaciones de referencia tradicionales con tecnicas de embebido de documentos para optimizar las consultas.

```mermaid
erDiagram
    MARCA {
        ObjectId id PK
        string nombre
        string pais_origen
        string descripcion
    }
    PRODUCTO {
        ObjectId id PK
        string nombre
        string descripcion
        string tipo
        string edad_recomendada
        float peso_kg
        float precio
        int stock
        boolean disponible
        datetime fecha_registro
        ObjectId marca_id FK
        string_array ingredientes
    }
    RESENIA {
        string usuario
        string comentario
        int calificacion
        datetime fecha
    }
    PEDIDO {
        ObjectId id PK
        ObjectId producto_id FK
        string cliente
        int cantidad
        datetime fecha_pedido
        string estado
    }
    MARCA ||--o{ PRODUCTO : "fabrica"
    PRODUCTO ||--o{ RESENIA : "contiene (embebida)"
    PRODUCTO ||--o{ PEDIDO : "incluye"
```

---

## Modelo de Arquitectura de Vistas 4+1

Para describir la arquitectura de este sistema de manera integral, se utiliza el Modelo de Vistas 4+1. Este modelo permite visualizar la estructura desde multiples perspectivas independientes de los stakeholders.

```mermaid
graph TD
    Scenarios["Vistas de Escenarios (Casos de Uso)"]
    Logical["Vista Logica (Modelos y Logica de Negocio)"]
    Process["Vista de Procesos (Comunicacion API y Flujo de Trabajo)"]
    Development["Vista de Desarrollo (Estructura de Carpetas y Modulos)"]
    Physical["Vista de Despliegue (Topologia de Contenedores y Puertos)"]
    
    Logical -.-> Scenarios
    Process -.-> Scenarios
    Development -.-> Scenarios
    Physical -.-> Scenarios
    
    Logical <--> Development
    Process <--> Physical
```

### 1. Vista Logica (Logical View)
Representa la funcionalidad que el sistema proporciona a los usuarios finales. Se enfoca en las entidades del negocio, sus relaciones y las validaciones de datos:
* **Componentes clave:** Clases de modelos de Django (`Marca`, `Producto`, `Resenia`, `Pedido`) localizados en `productos/models.py`.
* **Manejo de MongoDB:** La clase `Resenia` hereda de `EmbeddedModel` para representarse directamente dentro de la entidad `Producto` en lugar de residir en una coleccion independiente, optimizando los tiempos de respuesta del catalogo.
* **Logica de Negocio:** Validacion de stock en tiempo real dentro del modelo `Pedido` al momento de su confirmacion para evitar inconsistencias logicas.

### 2. Vista de Procesos (Process View)
Describe la interaccion dinamica del sistema en tiempo de ejecucion, la comunicacion entre componentes y la persistencia de datos:
* **Flujo de Peticiones:** El navegador del cliente interactua con el frontend Next.js. Este realiza llamadas asincronas JSON a la API REST expuesta por Django a traves de los endpoints `/api/productos/`, `/api/marcas/` y `/api/pedidos/`.
* **Procesamiento de peticiones:** Django recibe las peticiones HTTP, ejecuta el flujo de middleware (como CORS headers), valida el payload JSON mediante formularios tradicionales (`ProductoForm`, `PedidoForm`), interactua con la base de datos de MongoDB a traves de su driver nativo de Python, y retorna una respuesta JSON estructurada.

### 3. Vista de Desarrollo (Development View)
Muestra la organizacion fisica y modular de los archivos de codigo del proyecto desde la perspectiva del programador:
* **Estructura del Proyecto:**
  * **`/PetFood`:** Directorio del proyecto principal de Django conteniendo archivos globales como `settings.py` y `urls.py`.
  * **`/productos`:** Aplicacion de Django encapsulando los modelos, formularios, vistas del API y scripts de carga de datos iniciales.
  * **`/frontend`:** Proyecto independiente de Next.js desarrollado con React y TypeScript, conteniendo los componentes de la interfaz de usuario.
  * **`/mongo_migrations`:** Migraciones especificas generadas para asegurar la creacion de indices y colecciones dentro de la base de datos no relacional.

### 4. Vista de Despliegue / Fisica (Physical View)
Define la topologia fisica sobre la cual se ejecuta el sistema, detallando el hardware, servidores, contenedores y la red:
* **Entorno Dockerizado:** Orquestacion automatizada mediante Docker Compose:
  * **Servicio `mongo`:** Imagen oficial de MongoDB corriendo en el puerto `27017` con un volumen local persistente (`mongo_data`).
  * **Servicio `backend`:** Contenedor Python 3.12 que ejecuta el servidor web de desarrollo de Django en el puerto `8000`. Se comunica internamente con el servicio `mongo` a traves de la variable de entorno `MONGO_HOST`.
  * **Servicio `frontend`:** Contenedor Node.js que ejecuta la aplicacion Next.js expuesta en el puerto `3000`.

### 5. Vista de Escenarios / Casos de Uso (+1 View)
Enlaza las cuatro vistas anteriores validando el diseño a traves de los flujos de interaccion tipicos del usuario:
* **Flujo de Compra de Alimento:** Un cliente navega por el catalogo de productos (Vista Logica/Desarrollo). Al seleccionar un producto y presionar comprar, se dispara una peticion HTTP al endpoint de pedidos (Vista de Procesos) en el servidor que corre en el contenedor backend (Vista de Despliegue). Este verifica el stock disponible, realiza el descuento correspondiente en la base de datos de MongoDB y devuelve la confirmacion en tiempo real al frontend para refrescar la interfaz del usuario.

---

## Explicacion del Codigo

A continuacion se detallan los componentes mas importantes del backend y el frontend, junto con fragmentos del codigo fuente.

### 1. Modelos de Base de Datos (productos/models.py)

El archivo `productos/models.py` define la estructura de los datos. Se utiliza `EmbeddedModel` de la libreria `django_mongodb_backend` para representar las reseñas dentro del documento del producto, lo que evita realizar operaciones de JOIN al consultar los detalles de un producto.

```python
from django.db import models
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
    
    # Relacion de referencia con Marca
    marca = models.ForeignKey(Marca, on_delete=models.CASCADE, related_name='productos')
    
    # Caracteristicas especificas de MongoDB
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
```

Adicionalmente, se incluye una validacion de stock en tiempo de ejecucion en el modelo `Pedido`. Cuando un pedido es marcado como "confirmado", se descuenta la cantidad solicitada del stock del producto asociado:

```python
class Pedido(models.Model):
    # ... campos del modelo ...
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
                if self.producto.stock == 0:
                    self.producto.disponible = False
                self.producto.save()
                
        super().save(*args, **kwargs)
```

### 2. Formularios de Django y Procesamiento de Listas (productos/forms.py)

Dado que MongoDB almacena colecciones de elementos de forma directa (como listas), se requiere un paso de adaptacion intermedio para los formularios clasicos de Django. En `ProductoForm`, se convierte una lista de ingredientes a una cadena de texto separada por comas para su edicion y viceversa al guardar los datos:

```python
class ProductoForm(forms.ModelForm):
    ingredientes = forms.CharField(
        required=False,
        widget=forms.TextInput(attrs={'placeholder': 'Ej: Pollo, Arroz, Omega-3'}),
        help_text='Ingresa los ingredientes separados por comas'
    )

    class Meta:
        model = Producto
        fields = [
            'nombre', 'descripcion', 'tipo', 'edad_recomendada', 
            'peso_kg', 'precio', 'stock', 'disponible', 'marca', 'ingredientes'
        ]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance and self.instance.pk:
            if hasattr(self.instance, 'ingredientes') and self.instance.ingredientes:
                self.initial['ingredientes'] = ', '.join(self.instance.ingredientes)

    def clean_ingredientes(self):
        data = self.cleaned_data.get('ingredientes', '')
        if not data:
            return []
        lista_ingredientes = [item.strip() for item in data.split(',') if item.strip()]
        return lista_ingredientes
```

### 3. Vistas y Controladores (productos/views.py)

Las vistas controlan las peticiones HTTP externas. La creacion de reseñas embebidas añade elementos directamente al campo de tipo lista del producto:

```python
@csrf_exempt
def api_resenia_create(request, producto_id):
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
            if producto.resenias is None:
                producto.resenias = []
            producto.resenias.append(resenia)
            producto.save()
            return JsonResponse({
                'success': True,
                'message': 'Reseña añadida con éxito.',
                'resenia': serialize_resenia(resenia)
            }, status=201)
```

### 4. Integracion en el Frontend (frontend/src/lib/api.ts)

El frontend esta implementado con Next.js y TypeScript. Se define una interfaz de datos rigida para garantizar la consistencia en el manejo de tipos y peticiones hacia el backend:

```typescript
export interface Product {
  id: string;
  nombre: string;
  descripcion: string;
  tipo: string;
  tipo_display: string;
  edad_recomendada: string;
  edad_recomendada_display: string;
  peso_kg: number;
  precio: number;
  stock: number;
  disponible: boolean;
  fecha_registro: string;
  marca: { id: string; nombre: string } | null;
  ingredientes: string[];
  resenias: Review[];
  promedio_calificacion: number;
}

export async function getProducts(params: { q?: string; tipo?: string; edad_recomendada?: string; page?: number } = {}) {
  const url = new URL(`${API_BASE_URL}/productos/`);
  if (params.q) url.searchParams.append('q', params.q);
  if (params.tipo) url.searchParams.append('tipo', params.tipo);
  if (params.edad_recomendada) url.searchParams.append('edad_recomendada', params.edad_recomendada);
  if (params.page) url.searchParams.append('page', params.page.toString());

  const res = await fetch(url.toString(), { cache: 'no-store' });
  if (!res.ok) throw new Error('Error al obtener productos');
  return res.json();
}
```

---

## Catalogo de la API REST

| Metodo | Endpoint | Descripcion |
| :--- | :--- | :--- |
| GET | `/api/productos/` | Obtener la lista paginada de productos con filtros de busqueda y tipo |
| POST | `/api/productos/` | Crear un nuevo producto en la base de datos |
| GET | `/api/productos/<id>/` | Obtener el detalle de un producto especifico |
| PUT | `/api/productos/<id>/` | Modificar un producto existente |
| DELETE| `/api/productos/<id>/` | Eliminar un producto de la base de datos |
| POST | `/api/productos/<id>/resenias/` | Agregar una reseña embebida a un producto |
| GET | `/api/marcas/` | Listar todas las marcas |
| POST | `/api/marcas/` | Registrar una nueva marca |
| GET | `/api/pedidos/` | Obtener el historial de pedidos de la tienda |
| POST | `/api/pedidos/` | Crear un nuevo pedido (y actualizar el stock del producto) |

---

## Guia de Instalacion y Ejecucion

Puedes optar por configurar y levantar el proyecto de dos formas: con Docker (de manera automatizada) o sin Docker (instalando cada componente en tu sistema local).

### Metodo 1: Instalacion Con Docker

Este metodo es el mas recomendado ya que Docker automatiza la descarga, instalacion y conexion de MongoDB, Django y Next.js en contenedores separados, garantizando que el entorno funcione exactamente igual en cualquier maquina.

#### Requisitos Previos para Docker
* Tener instalado y en ejecucion **Docker Desktop** en tu equipo.

#### Pasos para levantar el proyecto con Docker

1. Abre una terminal en la raiz del proyecto y ejecuta el comando para construir e iniciar todos los servicios en segundo plano:
   ```bash
   docker compose up -d --build
   ```
   Este comando creara e iniciara de forma automatica:
   * El servicio de base de datos **mongo** expuesto en el puerto `27017`.
   * El servicio backend de **Django** expuesto en el puerto `8000`.
   * El servicio frontend de **Next.js** expuesto en el puerto `3000`.

2. Aplica las migraciones de base de datos (Django las aplica automaticamente al iniciar, pero puedes forzarlas si es necesario):
   ```bash
   docker compose exec backend python manage.py migrate
   ```

3. Carga los datos de prueba iniciales en MongoDB:
   ```bash
   docker compose exec backend python manage.py cargar_datos
   ```

4. Si deseas crear un usuario administrador para acceder al panel de Django (`http://localhost:8000/admin/`), ejecuta:
   ```bash
   docker compose exec backend python manage.py createsuperuser
   ```

5. Para apagar todos los contenedores y detener los servicios:
   ```bash
   docker compose down
   ```
   *Nota: Si necesitas limpiar y borrar los datos de la base de datos persistidos en el volumen local, puedes usar el comando `docker compose down -v`.*

---

### Metodo 2: Instalacion Sin Docker

Este metodo requiere instalar manualmente cada una de las dependencias locales y correr el backend, el frontend y la base de datos de forma independiente.

#### Requisitos Previos para Instalacion Local
* **Python** (versiones 3.10, 3.11 o 3.12). Asegurate de marcar la casilla "Add Python to PATH" durante su instalacion en Windows.
* **Node.js** (version 18 o superior).
* **MongoDB Community Server** instalado y corriendo en tu maquina local en el puerto por defecto `27017`.

#### Pasos para configurar el Backend (Django)

1. Abre una terminal en la raiz del proyecto y crea un entorno virtual de Python para aislar las dependencias:
   ```bash
   python -m venv .venv
   ```

2. Activa el entorno virtual creado:
   * **En Windows (PowerShell):**
     ```powershell
     .\.venv\Scripts\Activate.ps1
     ```
   * **En Windows (CMD):**
     ```cmd
     .\.venv\Scripts\activate.bat
     ```
   * **En Linux o macOS:**
     ```bash
     source .venv/bin/activate
     ```

3. Instala todas las dependencias requeridas del backend:
   ```bash
   pip install -r requirements.txt
   ```

4. Aplica las migraciones de Django para estructurar la base de datos en tu servidor local de MongoDB:
   ```bash
   python manage.py migrate
   ```

5. Carga los datos iniciales de prueba:
   ```bash
   python manage.py cargar_datos
   ```

6. Inicia el servidor de desarrollo de Django:
   ```bash
   python manage.py runserver
   ```
   El backend estara disponible para recibir solicitudes HTTP en `http://localhost:8000/`.

#### Pasos para configurar el Frontend (Next.js)

1. Abre **otra terminal diferente** y posicionate en el directorio de la interfaz de usuario:
   ```bash
   cd frontend
   ```

2. Instala los modulos de Node.js especificados en el package.json:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo del frontend:
   ```bash
   npm run dev
   ```
   El frontend estara disponible en tu navegador Web en `http://localhost:3000/`.

