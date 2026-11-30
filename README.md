# Sezzle Calculator

A React calculator for addition, subtraction, multiplication, division, powers, square roots, and percentages. The Go API performs the arithmetic and returns the result to the on-screen keypad.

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

Use **xʸ** like any other two-operand key. For example, `2 xʸ 3 =` gives `8`. **√** and **%** evaluate the entered number immediately. With a binary operation pending, they replace only the second operand. For example, `2 + 9 √ =` gives `5`. Enter an actual operand before using either key, including `0` when you want to calculate with zero.

To chain binary calculations, press **Equals** after each pair, then select the next operator to reuse the displayed result. For example, `2 + 3 = × 4 =` gives `20`.

## REST API

| Endpoint | Request | Response |
| --- | --- | --- |
| `GET /health` | No body | `200 OK` with `{"status":"ok"}` |
| `POST /api/calculate` | `Content-Type: application/json` with `operation`, a numeric `a`, and a numeric `b` for binary operations | `200 OK` with `{"result":5}` for a successful calculation |
| `POST /api/calculate` | Invalid JSON, a missing or null required operand, a nonnumeric operand, an unknown operation, a domain error, or a non-finite result | `400 Bad Request` with `{"error":"message"}` |

| Operation | Calculation |
| --- | --- |
| `add`, `subtract`, `multiply`, `divide` | Use `a` and `b`. Division requires a nonzero `b`. |
| `power` | Raise `a` to `b`. Zero to the power of zero returns `1`. Zero to a negative exponent returns HTTP 400. |
| `sqrt` | Return the square root of `a`. Omit `b`. A negative `a` returns HTTP 400. |
| `percentage` | Return `a / 100`. Omit `b`. For example, `25` becomes `0.25`. |

Run these examples in PowerShell while Go is running. The `-i` flag shows the HTTP status and headers.

```powershell
# HTTP 200 with {"result":5}
'{"operation":"add","a":2,"b":3}' | curl.exe -sS -i 'http://localhost:8080/api/calculate' -H 'Content-Type: application/json' --data-binary '@-'

# HTTP 400 with {"error":"cannot divide by zero"}
'{"operation":"divide","a":5,"b":0}' | curl.exe -sS -i 'http://localhost:8080/api/calculate' -H 'Content-Type: application/json' --data-binary '@-'

# HTTP 200 with {"result":8}
'{"operation":"power","a":2,"b":3}' | curl.exe -sS -i 'http://localhost:8080/api/calculate' -H 'Content-Type: application/json' --data-binary '@-'

# HTTP 200 with {"result":3}
'{"operation":"sqrt","a":9}' | curl.exe -sS -i 'http://localhost:8080/api/calculate' -H 'Content-Type: application/json' --data-binary '@-'

# HTTP 200 with {"result":0.25}
'{"operation":"percentage","a":25}' | curl.exe -sS -i 'http://localhost:8080/api/calculate' -H 'Content-Type: application/json' --data-binary '@-'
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
| Go | Passed. 87.5% statement coverage overall and 100% statement coverage for `calculate`. | [Go coverage](docs/coverage/go.html) |
| React | 17 tests passed. `App.tsx` reached 90.78% statements, 82.71% branches, 100% functions, and 91.78% lines. | [React coverage](docs/coverage/react/index.html) |

## Design and precision

- React checks that the selected operation has the required operands before calling the API. Go validates the JSON and rejects invalid arithmetic inputs. The arithmetic lives in `backend/calculate.go` and the HTTP routing and JSON responses live in `backend/main.go`.
- React displays API and connection errors on the keypad. The controls are disabled while the request is pending and re-enabled when it finishes.
- The browser uses the relative path `/api/calculate`. During development, Vite proxies `/api` to Go on `localhost:8080`.
- Go `float64` and JavaScript `number` both use binary64 floating point. Decimal fractions such as `0.1` can round, and consecutive integers are reliably distinct only within the safe integer range of ±(2⁵³ − 1). Chaining operations can carry rounding forward. Go rejects results that overflow to infinity.

## Run with Docker

With Docker Desktop running Linux containers, build and start the calculator from the repository root.

```powershell
docker build -t calculator-react-go .
docker run --rm -d --name calculator-react-go -p 8081:8080 calculator-react-go
```

Open [http://localhost:8081](http://localhost:8081) for the calculator and [http://localhost:8081/health](http://localhost:8081/health) for the health check.

```powershell
docker stop calculator-react-go
```

The build runs `npm ci` and `npm run build` in the Node stage and compiles a static Go binary in the Go stage. The final image contains the binary and the compiled frontend. Go runs as UID and GID 65532 and serves the frontend, `POST /api/calculate`, and `GET /health` on container port 8080. The browser calls the API on the same origin using the relative path `/api/calculate`. Unknown API paths return HTTP 404. During local development, Vite serves the frontend and proxies `/api` to the Go server on `localhost:8080`.

See [PROMPTS.md](PROMPTS.md) for the project prompts.
