from django.db import models
from django.contrib.auth.models import AbstractUser

# AbstractUser es el modelo que django trae por defecto para usuarios
class User(AbstractUser):
    email = models.EmailField(unique=True)
    created_At = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email