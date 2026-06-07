from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate, get_user_model
from .serializers import Registro, Login

# generando endpoints para consumirlas en el frontend
# autenticacion con jwt
User = get_user_model()

@api_view(['POST'])
def register(request):
    # registro de nuevo usuario
    # otenemos datos del ususario
    serializer = Registro(data = request.data)
    # si el ususario es valido lo guardamos en la db y mostramos un mensaje con su codigo de estado
    if serializer.is_valid():
        serializer.save()
        return Response({'message': 'Usuario registrado con éxito'}, status=status.HTTP_201_CREATED)
    # si el usuario no es valido devolvemos el error con el codigo de estado
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def login(request):
    # login del ususario y devuelve jwt token
    serializer = Login(data = request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    # si el usuario es valido realizamos la utenticacion enlazando los parametros de entrada
    email = serializer.validated_data['email']
    password = serializer.validated_data['password']

    user = authenticate(request, username=email, password=password)
    # si los campos ingresados no coinciden no encontrara al usuario
    if not user:
        return Response({'error': 'Email o contraseña incorrectos'}, status=status.HTTP_401_UNAUTHORIZED)
    
    # si coincide el usuario lo encontrara y permite el login, generando el token
    refresh = RefreshToken.for_user(user)
    return Response({
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'user': {"id": user.id, "email": user.email},
    }, status=status.HTTP_200_OK)

@api_view(['POST'])
def token_refresh(request):
    # busca si existe refresh en la informacion pasada
    refresh = request.data.get('refresh')
    # si no existe lanza error
    if not refresh:
        return Response({'error': 'No refresh token provided'}, status=400)
    # si esxiste retorna el acceso
    try:
        refresh_token = RefreshToken(refresh)
        access = str(refresh_token.access_token)
        return Response({'access': access}, status=200)
    # si ocurre un error
    except:
        return Response({'error': 'Invalid refresh token'}, status=401)