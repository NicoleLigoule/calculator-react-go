import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('rejects an incomplete expression without calling the API', async () => {
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Equals' }))
  expect(screen.getByRole('alert').textContent).toContain('Enter two numbers')
  expect(request).not.toHaveBeenCalled()
})

test('sends zero and displays the zero returned by the API', async () => {
  const request = vi.fn().mockResolvedValue(Response.json({ result: 0 }))
  vi.stubGlobal('fetch', request)
  const user = userEvent.setup()
  render(<App />)
  for (const name of ['0', 'Multiply', '5', 'Equals']) {
    await user.click(screen.getByRole('button', { name }))
  }
  expect(request).toHaveBeenCalledTimes(1)
  const [url, init] = request.mock.calls[0]
  expect(url).toBe('/api/calculate')
  expect(init.method).toBe('POST')
  expect(JSON.parse(init.body)).toEqual({ operation: 'multiply', a: 0, b: 5 })
  expect(screen.getByLabelText('Display').textContent).toBe('0')
})

test('displays the API error and clears the calculator with AC', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ error: 'Division by zero' }, { status: 400 })))
  const user = userEvent.setup()
  render(<App />)
  for (const name of ['5', 'Divide', '0', 'Equals']) {
    await user.click(screen.getByRole('button', { name }))
  }
  expect((await screen.findByRole('alert')).textContent).toBe('Division by zero')
  await user.click(screen.getByRole('button', { name: 'All clear' }))
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getByLabelText('Display').textContent).toBe('0')
})

test.each([
  { action: 'enters a decimal', keys: ['Decimal point', '5'], display: '0.5' },
  { action: 'changes the sign', keys: ['5', 'Change sign'], display: '-5' },
  { action: 'deletes the last digit', keys: ['1', '2', 'Backspace'], display: '1' },
])('$action using the keypad', async ({ keys, display }) => {
  const user = userEvent.setup()
  render(<App />)
  for (const name of keys) {
    await user.click(screen.getByRole('button', { name }))
  }
  expect(screen.getByLabelText('Display').textContent).toBe(display)
})

test('shows a connection error and enables Equals for a retry', async () => {
  const request = vi.fn().mockRejectedValueOnce(new TypeError('Network error'))
    .mockResolvedValueOnce(Response.json({ result: 5 }))
  vi.stubGlobal('fetch', request)
  const user = userEvent.setup()
  render(<App />)
  for (const name of ['2', 'Add', '3', 'Equals']) {
    await user.click(screen.getByRole('button', { name }))
  }
  expect((await screen.findByRole('alert')).textContent?.trim()).toBe('Could not reach the calculator API.')
  expect(request).toHaveBeenCalledTimes(1)

  const equals = screen.getByRole<HTMLButtonElement>('button', { name: 'Equals' })
  expect(equals.disabled).toBe(false)
  await user.click(equals)
  expect(request).toHaveBeenCalledTimes(2)
  expect(screen.getByLabelText('Display').textContent).toBe('5')
})

test.each([
  { keys: ['2', 'Power', '3', 'Equals'], body: { operation: 'power', a: 2, b: 3 }, result: 8 },
  { keys: ['9', 'Power', '0', 'Equals'], body: { operation: 'power', a: 9, b: 0 }, result: 1 },
  { keys: ['9', 'Square root'], body: { operation: 'sqrt', a: 9 }, result: 3 },
  { keys: ['0', 'Square root'], body: { operation: 'sqrt', a: 0 }, result: 0 },
  { keys: ['2', '5', 'Percentage'], body: { operation: 'percentage', a: 25 }, result: 0.25 },
  { keys: ['7', 'Subtract', '2', 'Equals'], body: { operation: 'subtract', a: 7, b: 2 }, result: 5 },
  { keys: ['8', 'Divide', '2', 'Equals'], body: { operation: 'divide', a: 8, b: 2 }, result: 4 },
])('sends $body and displays $result', async ({ keys, body, result }) => {
  const request = vi.fn().mockResolvedValue(Response.json({ result }))
  vi.stubGlobal('fetch', request)
  const user = userEvent.setup()
  render(<App />)
  for (const name of keys) {
    await user.click(screen.getByRole('button', { name }))
  }
  expect(request).toHaveBeenCalledTimes(1)
  const [url, init] = request.mock.calls[0]
  expect(url).toBe('/api/calculate')
  expect(init.method).toBe('POST')
  expect(JSON.parse(init.body)).toEqual(body)
  expect(screen.getByLabelText('Display').textContent).toBe(String(result))
})

test('applies a square root to the second operand before Equals', async () => {
  const request = vi.fn()
    .mockResolvedValueOnce(Response.json({ result: 3 }))
    .mockResolvedValueOnce(Response.json({ result: 5 }))
  vi.stubGlobal('fetch', request)
  const user = userEvent.setup()
  render(<App />)
  for (const name of ['2', 'Add', '9', 'Square root']) {
    await user.click(screen.getByRole('button', { name }))
  }
  expect(JSON.parse(request.mock.calls[0][1].body)).toEqual({ operation: 'sqrt', a: 9 })
  expect(screen.getByLabelText('Display').textContent).toBe('3')

  await user.click(screen.getByRole('button', { name: 'Equals' }))
  expect(request).toHaveBeenCalledTimes(2)
  expect(JSON.parse(request.mock.calls[1][1].body)).toEqual({ operation: 'add', a: 2, b: 3 })
  expect(screen.getByLabelText('Display').textContent).toBe('5')
})

test('displays the API error for a negative square root', async () => {
  const error = 'cannot take the square root of a negative number'
  const request = vi.fn().mockResolvedValue(Response.json({ error }, { status: 400 }))
  vi.stubGlobal('fetch', request)
  const user = userEvent.setup()
  render(<App />)
  for (const name of ['9', 'Change sign', 'Square root']) {
    await user.click(screen.getByRole('button', { name }))
  }
  expect(JSON.parse(request.mock.calls[0][1].body)).toEqual({ operation: 'sqrt', a: -9 })
  expect((await screen.findByRole('alert')).textContent).toBe(error)
})

test('requires an entered second operand before applying a unary operation', async () => {
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  const user = userEvent.setup()
  render(<App />)
  for (const name of ['2', 'Add', 'Percentage']) {
    await user.click(screen.getByRole('button', { name }))
  }
  expect(screen.getByRole('alert').textContent).toBe('Enter a number first.')
  expect(request).not.toHaveBeenCalled()
})
