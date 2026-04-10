from sqlalchemy import Column, Integer, String, Float, Boolean
from database import Base

class TaxRule(Base):
    __tablename__ = "tax_rules"
    id = Column(Integer, primary_key=True, index=True)
    ncm = Column(String, unique=True, index=True)
    ipi_percent = Column(Float, default=0.0)
    icms_percent = Column(Float, default=0.0)
    description = Column(String)

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    ncm = Column(String, index=True)
    acquisition_cost = Column(Float)
    is_industry = Column(Boolean, default=False)
