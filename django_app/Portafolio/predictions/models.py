from django.db import models
from django.contrib.auth import get_user_model

# esta funcion de django obtiene el modelo User actua del proyecto
# si alguien customiza algo de User en el futuro, se adapara rapidamente
User = get_user_model()

class Prediction(models.Model):

    MODEL_CHOICES = [
        ('futbol', 'Fútbol'),
        ('sentimientos', 'Diario Emocional'),
    ]

    # lo de user hace que retorne lo que get_user_model() devolvio
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_index=True, related_name='predictions')
    model_type = models.CharField(max_length=20, choices=MODEL_CHOICES, db_index=True)
    input_data = models.JSONField()
    result = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True, editable=False, db_index=True)
    response_time_ms = models.PositiveIntegerField(null=True, blank=True)
    
    class Meta:
        verbose_name = 'Prediction'
        verbose_name_plural = 'Predictions'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.model_type} - {self.created_at}"