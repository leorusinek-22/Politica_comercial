from pydantic import BaseModel
from typing import Optional, Dict, List, Any

class ProductCreate(BaseModel):
    name: str
    ncm: str
    acquisition_cost: float
    is_industry: bool = False

class ProductMatrixRequest(BaseModel):
    name: str
    ncm: str
    acquisition_cost: float
    origin_state: str = "SP"
    pricing_mode: str = "MARKUP" # "MARKUP" ou "MARGIN"
    markups: Dict[str, float] = {"Atacado": 1.3, "Varejo": 1.7}
    target_margins: Dict[str, float] = {"Atacado": 10.0, "Varejo": 20.0}
    commissions: Dict[str, float] = {"Atacado": 2.0, "Varejo": 5.0}
    bonuses: Dict[str, float] = {"Atacado": 0.5, "Varejo": 1.5}
    freights: Dict[str, float] = {"Sul": 2.0, "Sudeste": 1.5, "Centro-Oeste": 3.0, "Nordeste": 4.0, "Norte": 6.0}
    financial_percent: float = 0.0

class MatrixResponse(BaseModel):
    product_name: str
    ncm: str
    matrix: Dict[str, List[Dict[str, Any]]]
