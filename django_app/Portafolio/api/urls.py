from django.urls import path
from . import views

urlpatterns = [
    path('futbol/predecir/', views.FutbolPredict, name='futbol-predict'),
    path('sentimientos/predecir/', views.SentiminetosPredict, name='emocional-predict'),
    path('predictions/', views.prediction_list, name='prediction-list'),
    path('predictions/<int:pk>/', views.prediction_detail, name='prediction-detail'),
]