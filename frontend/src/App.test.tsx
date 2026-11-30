import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('shows a validation error without calling the API when both numbers are empty', async () => {
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  const user = userEvent.setup()
  render(<App />)

  await user.click(screen.getByRole('button', { name: 'Calculate' }))

  expect(screen.getByRole('alert').textContent).toBe('Enter both numbers.')
  expect(fetchMock).not.toHaveBeenCalled()
})

test('sends zero as an operand and displays a zero result', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ result: 0 }))
  vi.stubGlobal('fetch', fetchMock)

  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByRole('spinbutton', { name: 'First number' }), '0')
  await user.selectOptions(screen.getByRole('combobox', { name: 'Operation' }), 'multiply')
  await user.type(screen.getByRole('spinbutton', { name: 'Second number' }), '5')
  await user.click(screen.getByRole('button', { name: 'Calculate' }))

  expect(fetchMock).toHaveBeenCalledTimes(1)
  const [url, request] = fetchMock.mock.calls[0]
  expect(url).toBe('/api/calculate')
  expect(request.method).toBe('POST')
  expect(JSON.parse(request.body)).toEqual({ operation: 'multiply', a: 0, b: 5 })

  const result = await screen.findByRole('status')
  expect(result.textContent).toBe('Result: 0')
})