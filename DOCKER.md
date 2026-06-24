# 🐾 PetFood - Guía Docker

## Requisitos Previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y corriendo.

## 🚀 Levantar todo el proyecto

Desde la raíz del proyecto, ejecuta:

```bash
docker compose up --build
```

Esto levanta **3 servicios**:

| Servicio   | Puerto | Descripción                          |
|------------|--------|--------------------------------------|
| `mongo`    | 27017  | Base de datos MongoDB 7              |
| `backend`  | 8000   | API Django (django-mongodb-backend)  |
| `frontend` | 3000   | Interfaz Next.js                     |

## 📍 URLs

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:8000/api/](http://localhost:8000/api/)
- **Django Admin**: [http://localhost:8000/admin/](http://localhost:8000/admin/)

## 🌱 Cargar datos de prueba

Una vez que los contenedores estén corriendo, carga los datos iniciales con:

```bash
docker compose exec backend python manage.py cargar_datos
```

## 🔧 Comandos útiles

```bash
# Levantar en segundo plano
docker compose up -d --build

# Ver logs
docker compose logs -f

# Ver logs de un servicio específico
docker compose logs -f backend

# Detener todos los servicios
docker compose down

# Detener y borrar los datos de MongoDB
docker compose down -v

# Ejecutar migraciones manualmente
docker compose exec backend python manage.py migrate

# Crear superusuario para el admin
docker compose exec backend python manage.py createsuperuser

# Entrar a la shell de Django
docker compose exec backend python manage.py shell

# Entrar a la shell de MongoDB
docker compose exec mongo mongosh PetFood
```

## 📦 Estructura Docker

```
Trabajo-bd-unidad4/
├── docker-compose.yml       # Orquestación de los 3 servicios
├── Dockerfile.backend       # Imagen del backend Django
├── requirements.txt         # Dependencias Python
├── .dockerignore            # Archivos excluidos del build
├── frontend/
│   ├── Dockerfile           # Imagen del frontend Next.js
│   └── .dockerignore        # Archivos excluidos del frontend
└── ...
```

## 💡 Notas

- Los datos de MongoDB se persisten en un volumen Docker (`mongo_data`). Si haces `docker compose down` sin `-v`, los datos se conservan.
- El backend usa la variable de entorno `MONGO_HOST` para conectarse a MongoDB. En Docker apunta a `mongodb://mongo:27017/`, en local a `mongodb://localhost:27017/`.
- El frontend usa `NEXT_PUBLIC_API_URL` para la URL del API. En Docker se configura automáticamente.
- Para desarrollo local sin Docker, todo sigue funcionando igual que antes (los valores por defecto apuntan a `localhost`).
