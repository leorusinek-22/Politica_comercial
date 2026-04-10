import React, { useState } from 'react'
import './index.css'

function App() {
  const [activeRegime, setActiveRegime] = useState('Simples Nacional')
  const regimes = ['Simples Nacional', 'Lucro Presumido', 'Lucro Real']

  const [formData, setFormData] = useState({
    name: 'Produto Exemplo',
    ncm: '00000000',
    cost: '100',
    pricingMode: 'MARKUP',
    markupVarejo: '1.7',
    markupAtacado: '1.3',
    targetMarginVarejo: '20.0',
    targetMarginAtacado: '10.0',
    comissaoVarejo: '5.0',
    comissaoAtacado: '2.0',
    premiacaoVarejo: '1.5',
    premiacaoAtacado: '0.5',
    financeiro: '3.0',
    freteSul: '2.0',
    freteSudeste: '1.5',
    freteCentro: '3.0',
    freteNordeste: '4.0',
    freteNorte: '6.0'
  })

  const [matrixData, setMatrixData] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSimulate = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const resp = await fetch('http://localhost:8000/matrix-simulate/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          ncm: formData.ncm,
          acquisition_cost: parseFloat(formData.cost) || 0,
          origin_state: "SP",
          pricing_mode: formData.pricingMode,
          markups: {
            "Varejo": parseFloat(formData.markupVarejo),
            "Atacado": parseFloat(formData.markupAtacado),
          },
          target_margins: {
            "Varejo": parseFloat(formData.targetMarginVarejo) || 0,
            "Atacado": parseFloat(formData.targetMarginAtacado) || 0,
          },
          commissions: {
            "Varejo": parseFloat(formData.comissaoVarejo) || 0,
            "Atacado": parseFloat(formData.comissaoAtacado) || 0,
          },
          bonuses: {
            "Varejo": parseFloat(formData.premiacaoVarejo) || 0,
            "Atacado": parseFloat(formData.premiacaoAtacado) || 0,
          },
          freights: {
            "Sul": parseFloat(formData.freteSul) || 0,
            "Sudeste": parseFloat(formData.freteSudeste) || 0,
            "Centro-Oeste": parseFloat(formData.freteCentro) || 0,
            "Nordeste": parseFloat(formData.freteNordeste) || 0,
            "Norte": parseFloat(formData.freteNorte) || 0,
          },
          financial_percent: parseFloat(formData.financeiro) || 0,
        })
      })

      if (resp.ok) {
        const data = await resp.json()
        setMatrixData(data.matrix)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="app-container">
      <aside className="glass-panel" style={{ overflowY: 'auto' }}>
        <h1 className="title" style={{fontSize: '20px'}}>Política Comercial</h1>
        <form onSubmit={handleSimulate}>
          <div className="form-group">
            <label>Custo de Aquisição (R$)</label>
            <input type="number" step="0.01" name="cost" value={formData.cost} onChange={handleChange} required />
          </div>

          <div style={{marginTop: '20px', marginBottom: '10px'}}>
            <label style={{color: '#fff', fontSize: '12px', textTransform:'uppercase', fontWeight: 'bold'}}>Modo de Formação de Preço</label>
          </div>
          <div style={{display: 'flex', gap: '10px', marginBottom: '20px'}}>
            <div 
              style={{flex: 1, padding: '10px', textAlign: 'center', background: formData.pricingMode === 'MARKUP' ? '#6366f1' : 'rgba(0,0,0,0.3)', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'}}
              onClick={() => setFormData({...formData, pricingMode: 'MARKUP'})}
            >
              Via Markup Livre
            </div>
            <div 
              style={{flex: 1, padding: '10px', textAlign: 'center', background: formData.pricingMode === 'MARGIN' ? '#10b981' : 'rgba(0,0,0,0.3)', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'}}
              onClick={() => setFormData({...formData, pricingMode: 'MARGIN'})}
            >
              Forçar Margem Alvo
            </div>
          </div>
          
          {formData.pricingMode === 'MARKUP' ? (
            <>
              <div style={{marginTop: '10px', marginBottom: '10px'}}>
                <label style={{color: '#94a3b8', fontSize: '11px', textTransform:'uppercase'}}>Múltiplos de Pricing (Markup)</label>
              </div>
              <div style={{display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '10px'}}>
                <div className="form-group">
                  <label>Varejo (Ex: 1.7)</label>
                  <input type="number" step="0.01" name="markupVarejo" value={formData.markupVarejo} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Atacado (Ex: 1.3)</label>
                  <input type="number" step="0.01" name="markupAtacado" value={formData.markupAtacado} onChange={handleChange} />
                </div>
              </div>
            </>
          ) : (
            <>
              <div style={{marginTop: '10px', marginBottom: '10px'}}>
                <label style={{color: '#94a3b8', fontSize: '11px', textTransform:'uppercase'}}>Margem Líquida Desejada (%)</label>
              </div>
              <div style={{display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '10px', borderLeft: '3px solid #10b981', paddingLeft: '10px'}}>
                <div className="form-group">
                  <label>Alvo Varejo (%)</label>
                  <input type="number" step="0.01" name="targetMarginVarejo" value={formData.targetMarginVarejo} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Alvo Atacado (%)</label>
                  <input type="number" step="0.01" name="targetMarginAtacado" value={formData.targetMarginAtacado} onChange={handleChange} />
                </div>
              </div>
            </>
          )}

          <div style={{marginTop: '20px', marginBottom: '10px'}}>
            <label style={{color: '#94a3b8', fontSize: '11px', textTransform:'uppercase'}}>Custo Fixo de Faturamento (%)</label>
          </div>
          <div className="form-group">
            <label>Taxa Financeira (Cartão/Boleto) %</label>
            <input type="number" step="0.01" name="financeiro" value={formData.financeiro} onChange={handleChange} />
          </div>

          <div style={{marginTop: '20px', marginBottom: '10px'}}>
            <label style={{color: '#94a3b8', fontSize: '11px', textTransform:'uppercase'}}>Custos Logísticos Regionais (Frete %)</label>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '10px', background: 'rgba(0,0,0,0.2)', padding:'10px', borderRadius:'8px', marginBottom: '8px'}}>
            <div className="form-group" style={{marginBottom: 0}}>
              <label>Região Sul</label>
              <input type="number" step="0.01" name="freteSul" value={formData.freteSul} onChange={handleChange} />
            </div>
            <div className="form-group" style={{marginBottom: 0}}>
              <label>Região Sudeste</label>
              <input type="number" step="0.01" name="freteSudeste" value={formData.freteSudeste} onChange={handleChange} />
            </div>
            <div className="form-group" style={{marginBottom: 0}}>
              <label>Centro-Oeste</label>
              <input type="number" step="0.01" name="freteCentro" value={formData.freteCentro} onChange={handleChange} />
            </div>
            <div className="form-group" style={{marginBottom: 0}}>
              <label>Região Nordeste</label>
              <input type="number" step="0.01" name="freteNordeste" value={formData.freteNordeste} onChange={handleChange} />
            </div>
            <div className="form-group" style={{gridColumn: '1 / span 2', marginBottom: 0}}>
              <label>Região Norte</label>
              <input type="number" step="0.01" name="freteNorte" value={formData.freteNorte} onChange={handleChange} />
            </div>
          </div>

          <div style={{marginTop: '20px', marginBottom: '10px'}}>
            <label style={{color: '#94a3b8', fontSize: '11px', textTransform:'uppercase'}}>Política de Vendas por Canal (%)</label>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '10px', background: 'rgba(0,0,0,0.2)', padding:'10px', borderRadius:'8px', marginBottom: '8px'}}>
            <div className="form-group" style={{marginBottom: 0}}>
              <label style={{color: '#6366f1'}}>Comiss. Varejo</label>
              <input type="number" step="0.01" name="comissaoVarejo" value={formData.comissaoVarejo} onChange={handleChange} />
            </div>
            <div className="form-group" style={{marginBottom: 0}}>
              <label style={{color: '#6366f1'}}>Prêmio Varejo</label>
              <input type="number" step="0.01" name="premiacaoVarejo" value={formData.premiacaoVarejo} onChange={handleChange} />
            </div>
          </div>
          
          <div style={{display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '10px', background: 'rgba(0,0,0,0.2)', padding:'10px', borderRadius:'8px'}}>
            <div className="form-group" style={{marginBottom: 0}}>
              <label style={{color: '#10b981'}}>Comiss. Atacado</label>
              <input type="number" step="0.01" name="comissaoAtacado" value={formData.comissaoAtacado} onChange={handleChange} />
            </div>
            <div className="form-group" style={{marginBottom: 0}}>
              <label style={{color: '#10b981'}}>Prêmio Atacado</label>
              <input type="number" step="0.01" name="premiacaoAtacado" value={formData.premiacaoAtacado} onChange={handleChange} />
            </div>
          </div>

          <button type="submit" className="btn" style={{marginTop: '24px', marginBottom: '32px'}}>
            {loading ? 'Calculando Preços Formados...' : 'Gerar Matriz de Resultados'}
          </button>
        </form>
      </aside>

      <main className="glass-panel" style={{display: 'flex', flexDirection: 'column'}}>
        <div className="toggle-group">
          {regimes.map(reg => (
            <div 
              key={reg} 
              className={`toggle-btn ${activeRegime === reg ? 'active' : ''}`}
              onClick={() => setActiveRegime(reg)}
            >
              {reg}
            </div>
          ))}
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Estado</th>
                <th title="Impostos sobre as Receitas Base (IPI + ICMS + Federais)">Carga Tributária</th>
                <th>Custo c/ Imps.</th>
                <th>Varejo Físico</th>
                <th>Margem Varejo</th>
                <th>Atacado Físico</th>
                <th>Margem Atacado</th>
              </tr>
            </thead>
            <tbody>
              {matrixData && matrixData[activeRegime] ? (
                matrixData[activeRegime].map(row => {
                  const varV = row.suggested_prices.Varejo;
                  const varA = row.suggested_prices.Atacado;
                  return (
                    <tr key={row.destination_state}>
                      <td className="state-col">{row.destination_state}</td>
                      <td style={{color: '#ef4444'}}>-{row.total_taxes_percent}%</td>
                      <td>R$ {row.cost_with_taxes.toFixed(2)}</td>
                      <td className="price-tag">R$ {varV?.price_tag?.toFixed(2)}</td>
                      <td style={{color: varV?.net_profit_rs < 0 ? '#ef4444' : '#10b981', fontWeight: 600}}>
                        R$ {varV?.net_profit_rs?.toFixed(2)}<br/>
                        <span style={{fontSize: '11px', opacity: 0.8}}>({varV?.net_profit_percent?.toFixed(1)}%)</span>
                      </td>
                      <td className="price-tag">R$ {varA?.price_tag?.toFixed(2)}</td>
                      <td style={{color: varA?.net_profit_rs < 0 ? '#ef4444' : '#10b981', fontWeight: 600}}>
                        R$ {varA?.net_profit_rs?.toFixed(2)}<br/>
                        <span style={{fontSize: '11px', opacity: 0.8}}>({varA?.net_profit_percent?.toFixed(1)}%)</span>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="7" style={{textAlign: 'center', padding: '48px', color: '#64748b'}}>
                    Preencha as configurações estipulando Markup ou Forçando sua Margem e gere a Matriz!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}

export default App
