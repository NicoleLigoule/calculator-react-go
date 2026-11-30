FROM node:24.15.0-alpine AS frontend
WORKDIR /src
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM golang:1.27.4-alpine AS backend
WORKDIR /src
COPY backend/go.mod backend/*.go ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /calculator .

FROM scratch
COPY --from=backend /calculator /calculator
COPY --from=frontend /src/dist /app/dist
ENV FRONTEND_DIR=/app/dist
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/calculator"]
