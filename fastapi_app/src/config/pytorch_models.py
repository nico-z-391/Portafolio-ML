import torch
import torch.nn as nn

class MLP_Bienestar(nn.Module): 
    def __init__(self): 
        super().__init__() 
        self.red = nn.Sequential(
            # capa 1
            nn.Linear(23, 64),
            nn.ReLU(),
            nn.Dropout(0.3), 

            # capa 2
            nn.Linear(64, 32),
            nn.ReLU(),
            nn.Dropout(0.3),

            # capa 3
            nn.Linear(32, 16),
            nn.ReLU(),

            # output
            nn.Linear(16, 2) # 16 a 2 clases de salida (0, 1)
        )
    def forward(self, x): 
            return self.red(x)


class Sentimientos(nn.Module):
    def __init__(self):
        super().__init__()

        self.red = nn.Sequential(
            # capa 1
            nn.Linear(5000, 128),
            nn.ReLU(),
            nn.Dropout(0.5),

            # capa 2
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.Dropout(0.5),

            # capa 3
            nn.Linear(64, 32),
            nn.ReLU(),
            nn.Dropout(0.5),

            # output
            nn.Linear(32, 4) # 4 clases de salida
        )

    def forward(self, x):
        return self.red(x)
