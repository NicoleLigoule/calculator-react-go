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
