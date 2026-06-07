from django.contrib import admin
from .models import Prediction

@admin.register(Prediction)
class PredictionAdmin(admin.ModelAdmin):
    list_display = ['user', 'model_type', 'created_at', 'response_time_ms']
    list_filter = ['model_type', 'created_at']
    search_fields = ['user__email']
    ordering = ['-created_at']
