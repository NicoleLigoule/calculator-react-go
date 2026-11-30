import { useState } from 'react'
import './App.css'

const operations = { '+': 'add', '−': 'subtract', '×': 'multiply', '÷': 'divide', 'xʸ': 'power' } as const
const unaryOperations = { '√': 'sqrt', '%': 'percentage' } as const
type Operator = keyof typeof operations
const keys = [
  'AC', '±', '⌫', '÷',
  '7', '8', '9', '×',
  '4', '5', '6', '−',
  '1', '2', '3', '+',
  '0', '.', '=',
]
const labels: Record<string, string> = {
  AC: 'All clear', '±': 'Change sign', '⌫': 'Backspace', '.': 'Decimal point',
  '+': 'Add', '−': 'Subtract', '×': 'Multiply', '÷': 'Divide', '=': 'Equals',
  'xʸ': 'Power', '√': 'Square root', '%': 'Percentage',
}

export default function App() {
  const [entry, setEntry] = useState('')
  const [left, setLeft] = useState('')
  const [operator, setOperator] = useState<Operator | null>(null)
  const [history, setHistory] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function press(key: string) {
    if (busy) return
    setError('')
    if (key === 'AC') {
      setEntry('')
      setLeft('')
      setOperator(null)
      setHistory('')
      return
    }
    if (key in operations) {
      if (entry === '-' || (!entry && !left)) {
        setError('Enter a number first.')
        return
      }
      if (operator && entry) {
        setError('Press equals before starting another operation.')
        return
      }
      if (entry) setLeft(entry)
      setOperator(key as Operator)
      setEntry('')
      setHistory('')
      return
    }
    const unaryOperation = unaryOperations[key as keyof typeof unaryOperations]
    if (key === '=' || unaryOperation) {
      if (!entry || entry === '-') {
        setError(unaryOperation ? 'Enter a number first.' : 'Enter two numbers and an operator.')
        return
      }
      const binaryOperation = operator && operations[operator]
      if (!unaryOperation && !binaryOperation) {
        setError('Enter two numbers and an operator.')
        return
      }
      const body = unaryOperation
        ? { operation: unaryOperation, a: Number(entry) }
        : { operation: binaryOperation, a: Number(left), b: Number(entry) }
      setBusy(true)
      try {
        const response = await fetch('/api/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        const data = await response.json()
        if (!response.ok || typeof data.result !== 'number') {
          setError(typeof data.error === 'string' ? data.error : 'Calculation failed.')
          return
        }
        setEntry(String(data.result))
        if (!unaryOperation) {
          setHistory(`${left} ${operator} ${entry} =`)
          setOperator(null)
          setLeft('')
        } else if (!operator) {
          setHistory(`${labels[key]} (${entry}) =`)
        }
      } catch {
        setError('Could not reach the calculator API.')
      } finally {
        setBusy(false)
      }
      return
    }
    const current = history ? '' : entry
    setHistory('')
    if (key === '±') {
      const value = entry || '0'
      setEntry(value.startsWith('-') ? value.slice(1) : '-' + value)
    } else if (key === '⌫') {
      setEntry(current.slice(0, -1))
    } else if (key === '.') {
      if (!current.includes('.')) setEntry((current === '-' ? '-0' : current || '0') + '.')
    } else if (current.length < 15) {
      setEntry((current + key).replace(/^(-?)0(?=\d)/, '$1'))
    }
  }

  return (
    <main className="calculator">
      <h1>Calculator</h1>
      <div className="screen">
        <div className="expression">{operator ? left + ' ' + operator : history}</div>
        <output aria-label="Display">{entry || (operator ? '…' : '0')}</output>
      </div>
      <div className="keypad keypad-functions">
        {['xʸ', '√', '%'].map(key => (
          <button key={key} type="button" aria-label={labels[key]} data-kind="operator"
            onClick={() => void press(key)} disabled={busy}>{key}</button>
        ))}
      </div>
      <div className="keypad">
        {keys.map(key => (
          <button key={key} type="button" aria-label={labels[key] || key}
            data-kind={key === '=' ? 'equals' : key in operations ? 'operator' : 'key'}
            className={key === '0' ? 'wide' : undefined}
            onClick={() => void press(key)} disabled={busy}>{key}</button>
        ))}
      </div>
      {error && (
      <p role="alert" className="calculator-error">
        {error}
      </p>
    )}
    </main>
  )
}
