package main

import (
	"encoding/json"
	"io"
	"io/fs"
	"log"
	"net/http"
	"os"
)

func main() {
	addr := "localhost:8080"
	var frontend fs.FS
	if dir := os.Getenv("FRONTEND_DIR"); dir != "" {
		frontend = os.DirFS(dir)
		addr = ":8080"
	}
	log.Printf("Listening on http://%s", addr)
	log.Fatal(http.ListenAndServe(addr, newHandler(frontend)))
}

func newHandler(frontend fs.FS) http.Handler {
	endpoints := http.NewServeMux()
	endpoints.HandleFunc("GET /health", health)
	endpoints.HandleFunc("POST /api/calculate", handleCalculate)

	mux := http.NewServeMux()
	mux.Handle("/health", endpoints)
	mux.Handle("/api", endpoints)
	mux.Handle("/api/", endpoints)
	if frontend != nil {
		static := http.NewServeMux()
		static.Handle("GET /", http.FileServer(http.FS(frontend)))
		mux.Handle("/", static)
	}
	return mux
}

func health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func handleCalculate(w http.ResponseWriter, r *http.Request) {
	var request struct {
		Operation string   `json:"operation"`
		A         *float64 `json:"a"`
		B         *float64 `json:"b"`
	}

	decoder := json.NewDecoder(r.Body)
	var extra json.RawMessage
	if err := decoder.Decode(&request); err != nil || decoder.Decode(&extra) != io.EOF {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON"})
		return
	}
	unary := request.Operation == "sqrt" || request.Operation == "percentage"
	if unary && request.A == nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "operand a is required"})
		return
	}
	if !unary && (request.A == nil || request.B == nil) {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "operands a and b are required"})
		return
	}

	var b float64
	if request.B != nil {
		b = *request.B
	}
	result, err := calculate(request.Operation, *request.A, b)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]float64{"result": result})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		log.Printf("Writing JSON response: %v", err)
	}
}
