from django import forms
from .models import Marca, Producto, Resenia, Pedido

class MarcaForm(forms.ModelForm):
    class Meta:
        model = Marca
        fields = ['nombre', 'pais_origen', 'descripcion']

class ProductoForm(forms.ModelForm):
    # Campo extra/sobreescrito para manejar ingredientes como texto separado por comas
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
        # Si estamos editando una instancia existente, convertimos la lista de ingredientes a texto separado por comas
        if self.instance and self.instance.pk:
            if hasattr(self.instance, 'ingredientes') and self.instance.ingredientes:
                self.initial['ingredientes'] = ', '.join(self.instance.ingredientes)

    def clean_ingredientes(self):
        data = self.cleaned_data.get('ingredientes', '')
        if not data:
            return []
        # Convertimos el string a una lista de strings limpios de espacios vacíos
        lista_ingredientes = [item.strip() for item in data.split(',') if item.strip()]
        return lista_ingredientes

class ReseniaForm(forms.Form):
    usuario = forms.CharField(max_length=100)
    comentario = forms.CharField(widget=forms.Textarea)
    calificacion = forms.IntegerField(min_value=1, max_value=5)

class PedidoForm(forms.ModelForm):
    class Meta:
        model = Pedido
        fields = ['producto', 'cliente', 'cantidad', 'estado']
