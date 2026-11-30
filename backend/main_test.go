package main

import (
	"encoding/json"
	"math"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestCalculateRejectsOverflow(t *testing.T) {
	_, err := calculate("multiply", math.MaxFloat64, 2)
	const want = "result is outside the supported numeric range"
	if err == nil || err.Error() != want {
		t.Fatalf("calculate returned error %v, want %q", err, want)
	}
}

func TestCalculateEndpoint(t *testing.T) {
	tests := []struct {
		name string
		body string
		want float64
	}{
		{"add", `{"operation":"add","a":2,"b":3}`, 5},
		{"subtract", `{"operation":"subtract","a":-2.5,"b":1.25}`, -3.75},
		{"multiply", `{"operation":"multiply","a":-2,"b":1.5}`, -3},
		{"divide", `{"operation":"divide","a":5,"b":2}`, 2.5},
		{"zero_divided_by_five", `{"operation":"divide","a":0,"b":5}`, 0},
		{"power", `{"operation":"power","a":2,"b":3}`, 8},
		{"zero_exponent", `{"operation":"power","a":9,"b":0}`, 1},
		{"zero_to_zero", `{"operation":"power","a":0,"b":0}`, 1},
		{"square_root", `{"operation":"sqrt","a":9}`, 3},
		{"square_root_of_zero", `{"operation":"sqrt","a":0}`, 0},
		{"percentage", `{"operation":"percentage","a":25}`, 0.25},
	}

	handler := newHandler(nil)
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "/api/calculate", strings.NewReader(tt.body))
			req.Header.Set("Content-Type", "application/json")
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)

			if rec.Code != http.StatusOK {
				t.Fatalf("status = %d, want %d: %s", rec.Code, http.StatusOK, rec.Body)
			}
			if contentType := rec.Header().Get("Content-Type"); contentType != "application/json" {
				t.Fatalf("Content-Type = %q, want application/json", contentType)
			}

			var response struct {
				Result *float64 `json:"result"`
			}
			if err := json.Unmarshal(rec.Body.Bytes(), &response); err != nil {
				t.Fatalf("invalid JSON response: %v", err)
			}
			if response.Result == nil {
				t.Fatal("response is missing a numeric result")
			}
			if *response.Result != tt.want {
				t.Errorf("result = %g, want %g", *response.Result, tt.want)
			}
		})
	}
}

func TestCalculateEndpointErrors(t *testing.T) {
	tests := []struct {
		name string
		body string
	}{
		{"missing_a", `{"operation":"add","b":3}`},
		{"missing_b", `{"operation":"add","a":2}`},
		{"null_operand", `{"operation":"add","a":2,"b":null}`},
		{"nonnumeric_operand", `{"operation":"add","a":"2","b":3}`},
		{"malformed_json", `{"operation":"add","a":2,"b":3`},
		{"trailing_json", `{"operation":"add","a":2,"b":3} {}`},
		{"unknown_operation", `{"operation":"modulo","a":2,"b":3}`},
		{"five_divided_by_zero", `{"operation":"divide","a":5,"b":0}`},
		{"missing_exponent", `{"operation":"power","a":9}`},
		{"missing_sqrt_operand", `{"operation":"sqrt","b":0}`},
		{"missing_percentage_operand", `{"operation":"percentage"}`},
		{"negative_square_root", `{"operation":"sqrt","a":-9}`},
		{"zero_to_negative_power", `{"operation":"power","a":0,"b":-1}`},
		{"nan_power", `{"operation":"power","a":-2,"b":0.5}`},
		{"infinite_power", `{"operation":"power","a":2,"b":1024}`},
	}

	handler := newHandler(nil)
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "/api/calculate", strings.NewReader(tt.body))
			req.Header.Set("Content-Type", "application/json")
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)

			if rec.Code != http.StatusBadRequest {
				t.Fatalf("status = %d, want %d: %s", rec.Code, http.StatusBadRequest, rec.Body)
			}
			if contentType := rec.Header().Get("Content-Type"); contentType != "application/json" {
				t.Fatalf("Content-Type = %q, want application/json", contentType)
			}

			var response struct {
				Error string `json:"error"`
			}
			if err := json.Unmarshal(rec.Body.Bytes(), &response); err != nil {
				t.Fatalf("invalid JSON response: %v", err)
			}
			if strings.TrimSpace(response.Error) == "" {
				t.Error("response is missing an error message")
			}
		})
	}
}

func TestHealthEndpoint(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/health", nil)
	rec := httptest.NewRecorder()
	newHandler(nil).ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d: %s", rec.Code, http.StatusOK, rec.Body)
	}
	if contentType := rec.Header().Get("Content-Type"); contentType != "application/json" {
		t.Fatalf("Content-Type = %q, want application/json", contentType)
	}
	if got := strings.TrimSpace(rec.Body.String()); got != `{"status":"ok"}` {
		t.Errorf("body = %q, want {\"status\":\"ok\"}", got)
	}
}

func TestFrontendAndAPIRouting(t *testing.T) {
	dir := t.TempDir()
	for name, content := range map[string]string{
		"index.html":     "<html>Calculator</html>",
		"assets/app.js":  "console.log('calculator')",
		"api/index.html": "static file under the API prefix",
		"api/unknown":    "static file under the API prefix",
	} {
		path := filepath.Join(dir, name)
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	handler := newHandler(os.DirFS(dir))
	tests := []struct {
		method string
		path   string
		status int
		body   string
	}{
		{http.MethodGet, "/", http.StatusOK, "<html>Calculator</html>"},
		{http.MethodGet, "/assets/app.js", http.StatusOK, "console.log('calculator')"},
		{http.MethodGet, "/assets/missing.js", http.StatusNotFound, ""},
		{http.MethodGet, "/api", http.StatusNotFound, ""},
		{http.MethodGet, "/api/", http.StatusNotFound, ""},
		{http.MethodGet, "/api/unknown", http.StatusNotFound, ""},
		{http.MethodPost, "/api/unknown", http.StatusNotFound, ""},
		{http.MethodGet, "/api/calculate", http.StatusMethodNotAllowed, ""},
		{http.MethodPost, "/api/calculate", http.StatusOK, "{\"result\":5}\n"},
		{http.MethodGet, "/health", http.StatusOK, "{\"status\":\"ok\"}\n"},
	}
	for _, tt := range tests {
		t.Run(tt.method+" "+tt.path, func(t *testing.T) {
			req := httptest.NewRequest(tt.method, tt.path, strings.NewReader(`{"operation":"add","a":2,"b":3}`))
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)
			if rec.Code != tt.status {
				t.Fatalf("status = %d, want %d: %s", rec.Code, tt.status, rec.Body)
			}
			if tt.body != "" && rec.Body.String() != tt.body {
				t.Errorf("body = %q, want %q", rec.Body.String(), tt.body)
			}
		})
	}
}
