from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware

import models, schemas, crud, tax_engine
from database import engine, SessionLocal

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="SaaS Precificação PME Avançada (Pricing Modes)", version="2.8.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def root():
    return {"message": "API Simulação Ativa com Pricing Múltiplo"}

@app.post("/matrix-simulate/", response_model=schemas.MatrixResponse)
def generate_matrix(req: schemas.ProductMatrixRequest, db: Session = Depends(get_db)):
    # Motor Centralizado Inteligente Múltiplos Modos
    tax_rule = crud.get_tax_rule_by_ncm(db, ncm=req.ncm)
    ipi = 0.0
    if tax_rule:
        ipi = tax_rule.ipi_percent

    matrix_data = tax_engine.simulate_matrix(
        base_cost=req.acquisition_cost,
        ipi_percent=ipi,
        origin_state=req.origin_state,
        pricing_mode=req.pricing_mode,
        markups=req.markups,
        target_margins=req.target_margins,
        commissions=req.commissions,
        bonuses=req.bonuses,
        freights=req.freights,
        financial_p=req.financial_percent
    )
    
    return {
        "product_name": req.name,
        "ncm": req.ncm,
        "matrix": matrix_data
    }
