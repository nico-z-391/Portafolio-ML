from rest_framework import serializers
from predictions.models import Prediction

# creamos las entradas que react va a consumir antes que drf consulte a fastapi por los datos pedidos
# convertimos los objetos de python en formato json con serializers
# el fujo es algo asi:
# react le pide a drf la prediccion que hace el usuario y drf consulta a fastapi para luego el mismo django haga la entrega de esa info a si como guardarla en la db

class PredictionSeralizer(serializers.ModelSerializer):
    class Meta:
        model = Prediction
        fields = ['id', 'model_type', 'input_data', 'result', 'created_at', 'response_time_ms']
        # datos que el usuario no podra modificar y solo leer
        read_only_fields = ['id', 'result', 'created_at', 'response_time_ms']

class FutbolPredictionSerializer(serializers.Serializer):
    # serializer para validar el input de prediccion de futbol 
    home_team = serializers.CharField(max_length=100)
    away_team = serializers.CharField(max_length=100)
    tournament = serializers.CharField(max_length=100)
    neutral = serializers.BooleanField()
    sede = serializers.CharField(max_length=100)
    fecha = serializers.DateField()

class SentimientosPredictionSerializer(serializers.Serializer):
    # serializer para validar los inputs de prediccion emocional
    texto = serializers.CharField()
    days_indoors = serializers.IntegerField(min_value=0, max_value=4)
    growing_stress = serializers.IntegerField(min_value=0, max_value=2)
    mood_swings = serializers.IntegerField(min_value=0, max_value=2)
    coping_struggles = serializers.IntegerField(min_value=0, max_value=1)
    work_interest = serializers.IntegerField(min_value=0, max_value=2)
    social_weakness = serializers.IntegerField(min_value=0, max_value=2)
