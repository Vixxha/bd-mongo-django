from django.apps import AppConfig


class ProductosConfig(AppConfig):
    default_auto_field = 'django_mongodb_backend.fields.ObjectIdAutoField'
    name = 'productos'
