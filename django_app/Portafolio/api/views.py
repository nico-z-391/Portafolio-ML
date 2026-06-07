import requests
import time
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes # esto es en caso de drf y en django es login_required
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from predictions.models import Prediction
from .serializers import FutbolPredictionSerializer, SentimientosPredictionSerializer, PredictionSeralizer

FASTAPI_URL = "http://localhost:3000"

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def FutbolPredict(request):
    # prediccion de partios de futbol
    # obteneos la informacion de la prediccion
    serializer = FutbolPredictionSerializer(data = request.data)
    # si la informacion es invalida retorna error 404
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    # si es valida entonces obtenemos la informacion de la prediccion y la guardamos en db
    try:
        start = time.time()
        response = requests.post(f'{FASTAPI_URL}/api/futbol/predecir', json=serializer.data)
        response_time_ms = int((time.time() - start) * 1000)
        # si el codigo de metodo de repsuesta es distinto a 200 retornamos error 502
        if response.status_code != 200:
            return Response({'error': 'Error en FastAPI'}, status=status.HTTP_502_BAD_GATEWAY)
        # si no hay problemas guarda la respuesta en formato json
        resultado = response.json()
        # luego de eso se guarda en la db
        prediccion = Prediction.objects.create(
            user=request.user,
            model_type='futbol',
            input_data=serializer.data,
            result=resultado,  # ← nombre exacto del campo en el modelo
            response_time_ms=response_time_ms
        )
        return Response(PredictionSeralizer(prediccion).data, status=status.HTTP_201_CREATED)
    
    except requests.exceptions.RequestException as e:
        return Response({'error': 'No se puede conectar a FatsAPI'}, status=status.HTTP_502_BAD_GATEWAY)
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def SentiminetosPredict(request):
    # predicciones del diario emocional
    # obtenemos los datos
    serializer = SentimientosPredictionSerializer(data = request.data)
    
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        start = time.time()
        response = requests.post(f"{FASTAPI_URL}/api/sentimientos/predecir", json=serializer.data)
        response_time_ms = int((time.time() - start) * 1000)

        if response.status_code != 200:
            return Response({"error": "Error en FastAPI"}, status=status.HTTP_502_BAD_GATEWAY)
        
        resultado = response.json()

        # guardar en la db
        prediccion = Prediction.objects.create(
            user=request.user,
            model_type='sentimientos',
            input_data=serializer.data,
            result=resultado,  # ← nombre exacto del campo en el modelo
            response_time_ms=response_time_ms
        )

        return Response(PredictionSeralizer(prediccion).data, status=status.HTTP_201_CREATED)
    
    except requests.exceptions.RequestException as e:
        return Response({"error": "No se puede conectar a FastAPI"}, status=status.HTTP_502_BAD_GATEWAY)
    
# endpoint para poder visualizar el historial de predicciones del usuario
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def prediction_list(request):
    # retorna el historial de rpedicciones del usuario autenticado
    predictions = Prediction.objects.filter(user=request.user).order_by('-created_at')
    serializer = PredictionSeralizer(predictions, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def prediction_detail(request, pk):
    # retorna la informacion de una prediccion especifica del usuario
    try:
        prediction = Prediction.objects.get(id=pk, user=request.user)
        serializer = PredictionSeralizer(prediction)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Prediction.DoesNotExist:
        return Response({'error': 'Predicción no encontrada'}, status=status.HTTP_404_NOT_FOUND)