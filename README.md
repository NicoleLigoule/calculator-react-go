# Sezzle Calculator

A React calculator for addition, subtraction, multiplication, and division. The Go API performs the arithmetic and returns the result to the on-screen keypad.

## Requirements

- Use Node.js 22.22.2+ on the 22.x line, 24.15.0+ on the 24.x line, or 26.0.0+ with its bundled npm. The verified setup was Node.js 24.15.0 with npm 11.12.1.
- Go 1.22 or later. Verified with Go 1.27.4.

## Install and run

From the folder where you want to clone the project, run these commands in PowerShell.

```powershell
git clone https://github.com/NicoleLigoule/calculator-react-go.git
Set-Location calculator-react-go
npm.cmd --prefix frontend ci
```

Open two PowerShell terminals at the repository root.

**Terminal 1 · Backend**

```powershell
Set-Location backend
go run .
```

Open [http://localhost:8080/health](http://localhost:8080/health) to check the API.

**Terminal 2 · Frontend**

```powershell
Set-Location frontend
npm.cmd run dev -- --strictPort
```

Open [http://localhost:5173/](http://localhost:5173/) to use the calculator.

## Keypad

Enter the first number, choose an operator, enter the second number, and press **Equals** (`=`). Use **.** for decimals and **±** to toggle the sign of the current entry. **AC** clears the calculator. **DEL** is the backspace key shown as **⌫** and removes the last character of the current entry.

Each request evaluates two operands. To chain calculations, press **Equals** after each pair, then select the next operator to reuse the displayed result. For example, `2 + 3 = × 4 =` gives `20`. The keypad requires **Equals** before accepting a new operator once the second operand has been entered.

## REST API

| Endpoint | Request | Response |
| --- | --- | --- |
| `GET /health` | No body | `200 OK` with `{"status":"ok"}` |
| `POST /api/calculate` | `Content-Type: application/json` with `operation` and numeric operands `a` and `b` | `200 OK` with `{"result":5}` for a successful calculation |
| `POST /api/calculate` | Invalid JSON, missing or null operands, nonnumeric operands, unknown operation, division by zero, or a non-finite result | `400 Bad Request` with `{"error":"message"}` |

Accepted operation names are `add`, `subtract`, `multiply`, and `divide`. Run these examples in PowerShell while Go is running. The `-i` flag shows the HTTP status and headers.

```powershell
# HTTP 200 with {"result":5}
'{"operation":"add","a":2,"b":3}' | curl.exe -sS -i 'http://localhost:8080/api/calculate' -H 'Content-Type: application/json' --data-binary '@-'

# HTTP 400 with {"error":"cannot divide by zero"}
'{"operation":"divide","a":5,"b":0}' | curl.exe -sS -i 'http://localhost:8080/api/calculate' -H 'Content-Type: application/json' --data-binary '@-'
```

## Tests and coverage

From the repository root, run the frontend tests and open the generated report.

```powershell
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run test:coverage
Invoke-Item .\frontend\coverage\index.html
```

From the repository root, run the Go tests with coverage, generate the HTML report, and open it.

```powershell
Set-Location backend
go test "-coverprofile=coverage.out" ./...
go tool cover "-html=coverage.out" "-o=coverage.html"
Invoke-Item .\coverage.html
```

| Suite | Verified result | HTML snapshot |
| --- | --- | --- |
| Go | Passed. 89.5% statement coverage overall and 100% statement coverage for `calculate`. | [Go coverage](docs/coverage/go.html) |
| React | 7 tests passed. `App.tsx` reached 92.18% statements, 80.30% branches, 100% functions, and 93.44% lines. | [React coverage](docs/coverage/react/index.html) |

## Design and precision

- React checks that the expression has two operands and an operator before calling the API. Go validates the JSON and rejects invalid arithmetic inputs. The arithmetic lives in `backend/calculate.go` and the HTTP routing and JSON responses live in `backend/main.go`.
- React displays API and connection errors on the keypad. The controls are disabled while the request is pending and re-enabled when it finishes.
- The browser uses the relative path `/api/calculate`. During development, Vite proxies `/api` to Go on `localhost:8080`.
- Go `float64` and JavaScript `number` both use binary64 floating point. Decimal fractions such as `0.1` can round, and consecutive integers are reliably distinct only within the safe integer range of ±(2⁵³ − 1). Chaining operations can carry rounding forward. Go rejects results that overflow to infinity.

## Production build

From the repository root, run `npm.cmd --prefix frontend run build`. Serve the resulting `frontend/dist/` directory with a static web server. Configure that server or its reverse proxy to forward same-origin `/api/*` requests to Go at `http://localhost:8080`, preserving the path. The development proxy is a Vite server setting. Go listens on loopback, so the proxy needs to reach that listener from the same host or network namespace.

See [PROMPTS.md](PROMPTS.md) for the project prompts.
