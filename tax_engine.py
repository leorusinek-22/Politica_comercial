from typing import Dict, List

STATES = ["AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO",
          "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR",
          "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO"]

def get_region_by_state(state: str) -> str:
    regions = {
        "Sul": ["PR", "SC", "RS"],
        "Sudeste": ["SP", "RJ", "MG", "ES"],
        "Centro-Oeste": ["MS", "MT", "GO", "DF"],
        "Nordeste": ["BA", "AL", "SE", "PE", "PB", "RN", "CE", "PI", "MA"],
        "Norte": ["AM", "RR", "AP", "PA", "TO", "RO", "AC"]
    }
    for region, states in regions.items():
        if state in states:
            return region
    return "Sudeste"

def calculate_icms_interstate(origin: str, destination: str) -> float:
    if origin == destination:
        return 18.0
    s_se = ["SP", "RJ", "MG", "ES", "PR", "SC", "RS"]
    n_ne_cw = ["AC", "AL", "AM", "AP", "BA", "CE", "DF", "GO", "MA", "MS", "MT", "PA", "PB", "PE", "PI", "RN", "RO", "RR", "SE", "TO"]
    if origin in s_se and destination in n_ne_cw: return 7.0
    return 12.0

def simulate_matrix(
    base_cost: float, 
    ipi_percent: float, 
    origin_state: str,
    pricing_mode: str,
    markups: Dict[str, float],
    target_margins: Dict[str, float],
    commissions: Dict[str, float],
    bonuses: Dict[str, float],
    freights: Dict[str, float],
    financial_p: float
) -> Dict[str, List[Dict]]:
    
    results = {
        "Simples Nacional": [],
        "Lucro Presumido": [],
        "Lucro Real": []
    }
    
    regimes = {
        "Simples Nacional": {"pis_cofins": 0.0, "csl_ir": 0.0, "simples_rate": 6.5}, 
        "Lucro Presumido": {"pis_cofins": 3.65, "csl_ir": 2.28, "simples_rate": 0.0}, 
        "Lucro Real": {"pis_cofins": 9.25, "csl_ir": 24.0, "simples_rate": 0.0}
    }
    
    for regime_name, taxes in regimes.items():
        state_results = []
        for state in STATES:
            icms_rate = calculate_icms_interstate(origin_state, state)
            
            fed_tax = taxes.get("pis_cofins", 0) + taxes.get("csl_ir", 0)
            if regime_name == "Simples Nacional": fed_tax = taxes.get("simples_rate", 0.0)
            
            total_tax_percent = ipi_percent + icms_rate + fed_tax
            calculated_cost = base_cost * (1 + (total_tax_percent / 100.0))
            
            region = get_region_by_state(state)
            freight_p = freights.get(region, 0.0)
            var_base_expenses_p = freight_p + financial_p
            
            prices = {}
            for segment in ["Varejo", "Atacado"]:
                seg_comm = commissions.get(segment, 0.0)
                seg_bonus = bonuses.get(segment, 0.0)
                
                var_expenses_total_p = var_base_expenses_p + seg_comm + seg_bonus
                
                # Formula para calcular o preço da Venda
                if pricing_mode == "MARGIN":
                    target_m_percent = target_margins.get(segment, 0.0)
                    denominator = 1 - (var_expenses_total_p / 100.0) - (target_m_percent / 100.0)
                    if denominator <= 0:
                        sell_price = 0.0 # Impede divisão negativa se Margem+Despesa excederem 100%
                    else:
                        sell_price = round(calculated_cost / denominator, 2)
                else: 
                    # MARKUP tradicional
                    multiplier = markups.get(segment, 1.0)
                    sell_price = round(calculated_cost * multiplier, 2)
                
                # Validação Financeira e Margem Final "Por Fora"
                var_expense_rs = sell_price * (var_expenses_total_p / 100.0)
                net_profit_rs = sell_price - calculated_cost - var_expense_rs
                net_profit_percent = (net_profit_rs / sell_price) * 100 if sell_price > 0 else 0
                
                prices[segment] = {
                    "price_tag": sell_price,
                    "net_profit_rs": round(net_profit_rs, 2),
                    "net_profit_percent": round(net_profit_percent, 2)
                }
            
            state_results.append({
                "destination_state": state,
                "icms_rate": icms_rate,
                "ipi": ipi_percent,
                "fed_taxes_percent": fed_tax,
                "total_taxes_percent": round(total_tax_percent, 2),
                "cost_with_taxes": round(calculated_cost, 2),
                "suggested_prices": prices
            })
            
        results[regime_name] = state_results
        
    return results
