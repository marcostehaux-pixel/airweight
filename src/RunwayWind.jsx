
import { useState } from 'react'
import { calculateRunwayWind } from './runwayWindEngine'

export default function RunwayWind() {
  const [icao, setIcao] = useState('')
  const [runway, setRunway] = useState('13/31')
  const [windDirection, setWindDirection] = useState('280')
  const [windSpeed, setWindSpeed] = useState('20')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function handleCalculate(event) {
    event.preventDefault()
    setError('')
    setResult(null)

    try {
      if (icao.trim() && !/^[A-Z]{4}$/.test(icao.trim().toUpperCase())) {
        throw new Error('Enter a valid four-letter ICAO code.')
      }

      const calculation = calculateRunwayWind({
        runway,
        windDirection,
        windSpeed
      })

      setResult(calculation)
    } catch (err) {
      setError(err.message)
    }
  }

  const format = (value) => value.toFixed(1)

  const fieldStyle = {
    width: '100%',
    padding: '11px 12px',
    border: '1px solid #cbd5e1',
    borderRadius: 8,
    fontSize: 15,
    boxSizing: 'border-box',
    background: '#fff',
    color: '#17212b'
  }

  const cardStyle = {
    padding: 20,
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 12
  }

  return (
    <div style={{
      maxWidth: 1050,
      margin: '0 auto',
      padding: 24,
      color: '#17212b'
    }}>
      <h2 style={{ marginBottom: 6 }}>
        Runway &amp; Wind Components
      </h2>

      <p style={{ color: '#64748b', marginTop: 0 }}>
        OPERDAT Training — Runway selection and wind component calculation
      </p>

      <form onSubmit={handleCalculate} style={cardStyle}>
        <h3 style={{ marginTop: 0 }}>Runway &amp; Wind Input</h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 16
        }}>
          <label>
            <div style={{ marginBottom: 7 }}>Airport ICAO</div>
            <input
              value={icao}
              onChange={(e) => {
                setIcao(e.target.value.toUpperCase())
                setResult(null)
              }}
              placeholder="SAEZ"
              maxLength={4}
              style={fieldStyle}
            />
          </label>

          <label>
            <div style={{ marginBottom: 7 }}>Runway Pair</div>
            <input
              value={runway}
              onChange={(e) => {
                setRunway(e.target.value)
                setResult(null)
              }}
              placeholder="13/31"
              style={fieldStyle}
            />
          </label>

          <label>
            <div style={{ marginBottom: 7 }}>Wind Direction (°)</div>
            <input
              type="number"
              min="0"
              max="360"
              value={windDirection}
              onChange={(e) => {
                setWindDirection(e.target.value)
                setResult(null)
              }}
              style={fieldStyle}
            />
          </label>

          <label>
            <div style={{ marginBottom: 7 }}>Wind Speed (KT)</div>
            <input
              type="number"
              min="0"
              step="any"
              value={windSpeed}
              onChange={(e) => {
                setWindSpeed(e.target.value)
                setResult(null)
              }}
              style={fieldStyle}
            />
          </label>
        </div>

        <button
          type="submit"
          style={{
            marginTop: 20,
            padding: '12px 24px',
            background: '#334155',
            color: '#fff',
            border: 0,
            borderRadius: 8,
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Calculate Wind Components
        </button>

        {error && (
          <p role="alert" style={{ color: '#b91c1c', marginBottom: 0 }}>
            {error}
          </p>
        )}
      </form>

      {result && (
        <div style={{ marginTop: 20 }}>
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>Runway Selection</h3>

            <div style={{
              fontSize: 24,
              fontWeight: 700,
              marginBottom: 8
            }}>
              {result.selectedRunway
                ? `RWY ${result.selectedRunway}`
                : result.status}
            </div>

            <p style={{ color: '#64748b', marginBottom: 0 }}>
              {result.selectedRunway
                ? `Preferred runway based on wind direction. Angular difference: ${format(result.angle)}°.`
                : 'No wind-based runway preference.'}
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 16,
            marginTop: 16
          }}>
            {[
              ['Headwind', result.headwind],
              ['Tailwind', result.tailwind],
              ['Crosswind', result.crosswind]
            ].map(([label, value]) => (
              <div key={label} style={cardStyle}>
                <div style={{ color: '#64748b' }}>{label}</div>
                <div style={{
                  fontSize: 29,
                  fontWeight: 700,
                  marginTop: 8
                }}>
                  {format(value)} KT
                </div>
              </div>
            ))}
          </div>

          <div style={{ ...cardStyle, marginTop: 16 }}>
            <h3 style={{ marginTop: 0 }}>Crosswind Direction</h3>
            <div style={{ fontSize: 20, fontWeight: 600 }}>
              {result.crosswindSide === 'NONE'
                ? 'No crosswind'
                : `From ${result.crosswindSide}`}
            </div>
          </div>

          <div style={{ ...cardStyle, marginTop: 16, overflowX: 'auto' }}>
            <h3 style={{ marginTop: 0 }}>Runway Comparison</h3>

            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left'
            }}>
              <thead>
                <tr>
                  {['Runway', 'Heading', 'Angle', 'Headwind (+) / Tailwind (-)', 'Crosswind', 'Side'].map((heading) => (
                    <th key={heading} style={{
                      padding: 10,
                      borderBottom: '1px solid #cbd5e1'
                    }}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.runwayResults.map((item) => (
                  <tr key={item.runway}>
                    <td style={{ padding: 10 }}>RWY {item.runway}</td>
                    <td style={{ padding: 10 }}>{item.heading}°</td>
                    <td style={{ padding: 10 }}>{format(item.angle)}°</td>
                    <td style={{ padding: 10 }}>{format(item.headwind)} KT</td>
                    <td style={{ padding: 10 }}>{format(item.crosswind)} KT</td>
                    <td style={{ padding: 10 }}>{item.crosswindSide}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p style={{
        marginTop: 24,
        fontSize: 12,
        color: '#64748b'
      }}>
        FOR TRAINING PURPOSES ONLY — NOT FOR OPERATIONAL USE.
        Runway headings are approximated from runway designators.
        Wind direction and runway headings must use the same reference
        (magnetic or true). Actual runway availability, ATC instructions,
        runway conditions and aircraft limitations are not evaluated.
      </p>
    </div>
  )
}
