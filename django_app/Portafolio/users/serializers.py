from rest_framework import serializers
from django.contrib.auth import get_user_model

# estructura de validacion de vistas

User = get_user_model()

class Registro(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8, max_length=50)
    password_confirm = serializers.CharField(write_only=True, min_length=8, max_length=50)

    class Meta:
        # con meta definimos los metadatos
        model = User
        fields = ['email', 'username', 'password', 'password_confirm']

    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({'password': 'Las contraseñas no coinciden'})
        return data
        
    def create(self, validated_data):
        validated_data.pop('password_confirm') # elimina el valor y lo devuelve
        user = User.objects.create_user(**validated_data) # django hashea automaticamente la contraseña del usuario
        return user

class Login(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)