import joblib
import torch
from pathlib import Path
from src.config.pytorch_models import MLP_Bienestar, Sentimientos

# este archivo cargará todos los modelos una sola vez al inciar la app
# dejando los modelos en memoria para los request

# __file__ es la ruta de archivo actual y cada parent entra mas en las carpetas del proyecto
# hasta llegar a fastapi_app/models/
MODELS_DIR = Path(__file__).parent.parent / "models"

# este _state es undiccionario vacio que actua como almacen global de los modelos
# el _ de _state indica que sera un diccionario privado y no se peude usar por fuera
_state = {}

# funcion de carga de los modelos
# cuando se llame llenara el diccionario _state
def cargar_modelos():
    # modelos de futbol
    _state["futbol"] = {
        "rf_draw":   joblib.load(MODELS_DIR / "modelo_empates.pkl"),
        "rf_winner": joblib.load(MODELS_DIR / "modelo_ganador.pkl"),
        "lgbm":      joblib.load(MODELS_DIR / "modelo_regresion.pkl"),
    }

    # modelos de las redes neuronales de bienestar emocional
    # lo cargamos de cpu sin importar bajo que componente se entreno 
    # (evitamos problemas haciendo que funcione en cualquier maquina con o sin gpu)
    modelo_bienestar = MLP_Bienestar()
    modelo_bienestar.load_state_dict(torch.load(MODELS_DIR / "modelo_mlp_bienestar.pth", map_location="cpu"))
    modelo_bienestar.eval()

    modelo_sentimientos = Sentimientos()
    modelo_sentimientos.load_state_dict(torch.load(MODELS_DIR / "modelo_sentimientos.pth", map_location="cpu"))
    modelo_sentimientos.eval()

    _state["emocional"] = {
        "modelo_bienestar":    modelo_bienestar,
        "modelo_sentimientos": modelo_sentimientos,
        "scaler":              joblib.load(MODELS_DIR / "scaler_bienestar.pkl"),
        "vectorizer":          joblib.load(MODELS_DIR / "vectorizer_sentimientos.pkl"),
        "label_encoder":       joblib.load(MODELS_DIR / "label_encoder_sentimientos.pkl"),
    }

# aqui con esto devlvemos lo que hay dentro de _state futbol y emocional
def get_modelos_futbol():
    return _state["futbol"]

def get_modelos_emocional():
    return _state["emocional"]