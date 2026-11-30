import { useState, type FormEvent } from 'react'

type Operation = 'add' | 'subtract' | 'multiply' | 'divide'

export default function App() {
  const [firstNumber, setFirstNumber] = useState('')
  const [secondNumber, setSecondNumber] = useState('')
  const [operation, setOperation] = useState<Operation>('add')
  const [result, setResult] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(null)
    setError('')

    if (firstNumber.trim() === '' || secondNumber.trim() === '') {
      setError('Enter both numbers.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operation,
          a: Number(firstNumber),
          b: Number(secondNumber),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(typeof data.error === 'string' ? data.error : 'Calculation failed.')
        return
      }

      if (typeof data.result !== 'number') {
        setError('The server returned an unexpected result.')
        return
      }

      setResult(data.result)
    } catch {
      setError('Could not read a response from the calculator API.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      <h1>Calculator</h1>

      <form onSubmit={handleSubmit}>
        <p>
          <label>
            First number<br />
            <input
              type="number"
              step="any"
              value={firstNumber}
              onChange={(event) => setFirstNumber(event.target.value)}
            />
          </label>
        </p>

        <p>
          <label>
            Operation<br />
            <select
              value={operation}
              onChange={(event) => setOperation(event.target.value as Operation)}
            >
              <option value="add">Add (+)</option>
              <option value="subtract">Subtract (−)</option>
              <option value="multiply">Multiply (×)</option>
              <option value="divide">Divide (÷)</option>
            </select>
          </label>
        </p>

        <p>
          <label>
            Second number<br />
            <input
              type="number"
              step="any"
              value={secondNumber}
              onChange={(event) => setSecondNumber(event.target.value)}
            />
          </label>
        </p>

        <button type="submit" disabled={loading}>
          {loading ? 'Calculating…' : 'Calculate'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
      {result !== null && <p role="status">Result: {result}</p>}
    </main>
  )
}