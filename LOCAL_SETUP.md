# 💻 Guía de Instalación Local (Sin Docker)

Si prefieres no usar Docker, puedes ejecutar el proyecto instalando las herramientas directamente en el otro computador.

## 🛠️ Requisitos Previos

Debes instalar en el nuevo computador:
1. **[Python 3.10 a 3.12](https://www.python.org/downloads/)** (Asegúrate de marcar la casilla *"Add Python to PATH"* durante la instalación).
2. **[Node.js (v18 o superior)](https://nodejs.org/)**
3. **[MongoDB Community Server](https://www.mongodb.com/try/download/community)** (Asegúrate de que esté corriendo localmente en el puerto `27017`).

---

## 🚀 Pasos para levantar el proyecto

### 1. Configurar y levantar el Backend (Django)

Abre una terminal en la raíz del proyecto (`Trabajo-bd-unidad4`) y ejecuta:

```powershell
# Crear el entorno virtual
python -m venv .venv

# Activar el entorno virtual (en Windows PowerShell)
.venv\Scripts\Activate.ps1

# Instalar dependencias de Python
pip install -r requirements.txt

# Aplicar las migraciones a MongoDB
python manage.py migrate

# Opcional: Cargar los datos de prueba
python manage.py cargar_datos

# Iniciar el servidor
python manage.py runserver
```

El backend estará disponible en: **http://localhost:8000/**

---

### 2. Configurar y levantar el Frontend (Next.js)

Abre **otra terminal** en la raíz del proyecto y ejecuta:

```bash
# Entrar a la carpeta del frontend
cd frontend

# Instalar dependencias de Node.js
npm install

# Levantar el servidor de desarrollo
npm run dev
```

El frontend estará disponible en: **http://localhost:3000/**

---

## 🔑 Administrador de Django
Una vez iniciado el servidor backend, puedes crear tu usuario administrador local ejecutando:

```bash
.venv\Scripts\python.exe manage.py createsuperuser
```
E ingresa al panel en: **[http://localhost:8000/admin/](http://localhost:8000/admin/)**
