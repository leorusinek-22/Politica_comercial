from sqlalchemy.orm import Session
import models, schemas

def get_tax_rule_by_ncm(db: Session, ncm: str):
    return db.query(models.TaxRule).filter(models.TaxRule.ncm == ncm).first()

def create_tax_rule(db: Session, rule: schemas.TaxRuleCreate):
    db_rule = models.TaxRule(**rule.model_dump())
    db.add(db_rule)
    db.commit()
    db.refresh(db_rule)
    return db_rule

def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product
