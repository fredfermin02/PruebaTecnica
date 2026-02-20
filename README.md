# Guía Para probar Proyecto


### 1.1 Prerequisitos

```bash
# Opción A: Docker Compose (recomendado) Ya tiene las env hardcodeadas para la prueba.
docker-compose up --build

# Opción B: Local
# Terminal 1: MongoDB
docker run -d --name mongodb -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password123 \
  mongo:7

# Terminal 2: MS #2
cd ms-profile-management
npm install
npm run dev

# Terminal 3: MS #1
cd ms-profile-query
npm install
npm run dev
```

### 1.2 Probar Creación de Perfil (BR1: REST JSON)

```bash
curl -X POST http://localhost:3001/api/v1/profiles \
  -H "Content-Type: application/json" \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b" \
  -d '{
    "firstName": "Juan",
    "lastName": "Pérez",
    "cellphone": "+521234567890",
    "email": "juan.perez@example.com",
    "address": {
      "street": "Av. Reforma 123",
      "city": "Ciudad de México",
      "state": "CDMX",
      "zipCode": "06600",
      "country": "MX"
    }
  }'
```

**Respuesta esperada (201):**

```json
{
  "success": true,
  "data": {
    "id": "67a...",
    "firstName": "Juan",
    "lastName": "Pérez",
    "cellphone": "+521234567890",
    "email": "juan.perez@example.com",
    "address": {
      "street": "Av. Reforma 123",
      "city": "Ciudad de México",
      "state": "CDMX",
      "zipCode": "06600",
      "country": "MX"
    },
    "createdAt": "2025-02-12T...",
    "updatedAt": "2025-02-12T..."
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Profile created successfully"
}
```

**GUARDAR el `token` y el `id`.**

### 1.3 Probar Postcondición: Token retornado al crear perfil

Verifica que la respuesta anterior contiene el campo `token`. Puedes decodificarlo en https://jwt.io para ver:

```json
{
  "profileId": "67a...",
  "email": "juan.perez@example.com",
  "iat": 1739366400,
  "exp": 1739452800
}
```

### 1.4 Probar Lectura de Perfil vía MS #1

```bash
# Reemplaza PROFILE_ID y TOKEN con los valores reales
curl http://localhost:3002/api/v1/get-profile/PROFILE_ID \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b" \
  -H "Authorization: Bearer TOKEN"
```

**Esto prueba:** MS #1 comunica con MS #2 de forma segura (inter-service).

### 1.5 Probar Listado con Paginación

```bash
# Listar todos (MS #2 directo)
curl "http://localhost:3001/api/v1/profiles?page=1&limit=5" \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b" \
  -H "Authorization: Bearer TOKEN"

# Listar con búsqueda (MS #1)
curl "http://localhost:3002/api/v1/get-profiles?search=Juan" \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b" \
  -H "Authorization: Bearer TOKEN"
```

### 1.6 Probar Actualización

```bash
curl -X PUT http://localhost:3001/api/v1/profiles/PROFILE_ID \
  -H "Content-Type: application/json" \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b" \
  -H "Authorization: Bearer TOKEN" \
  -d '{ "firstName": "Carlos", "address": { "city": "Santiago" } }'
```

**Verifica que:** `firstName` cambió a "Carlos", `address.city` cambió a "Santiago", pero `address.street` sigue siendo "Av. 123".

### 1.7 Probar Eliminación

```bash
curl -X DELETE http://localhost:3001/api/v1/profiles/PROFILE_ID \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b" \
  -H "Authorization: Bearer TOKEN"
```

**Después, intentar obtener el mismo perfil → debe retornar 404.**

### 1.8 Probar Validación de Seguridad

#### Sin API Keys (debe fallar con 401)

```bash
curl -X POST http://localhost:3001/api/v1/profiles \
  -H "Content-Type: application/json" \
  -d '{"firstName": "Test"}'
```

**Respuesta esperada:** `{ "success": false, "message": "Missing API key credentials", "statusCode": 401 }`

#### Con API Keys incorrectas (debe fallar con 401)

```bash
curl -X POST http://localhost:3001/api/v1/profiles \
  -H "Content-Type: application/json" \
  -H "X-API-Key: llave-incorrecta" \
  -H "X-API-Secret: secreto-incorrecto" \
  -d '{"firstName": "Test"}'
```

**Respuesta esperada:** `{ "success": false, "message": "Invalid API key credentials", "statusCode": 401 }`

#### Sin JWT en endpoint protegido (debe fallar con 401)

```bash
curl http://localhost:3001/api/v1/profiles \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b"
```

**Respuesta esperada:** `{ "success": false, "message": "Missing or malformed authorization token", "statusCode": 401 }`

#### Con JWT expirado o manipulado (debe fallar con 401)

```bash
curl http://localhost:3001/api/v1/profiles \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0ZXN0IjoidGVzdCJ9.fake"
```

**Respuesta esperada:** `{ "success": false, "message": "Invalid token", "statusCode": 401 }`

### 1.9 Probar Validación de Datos

#### Email inválido

```bash
curl -X POST http://localhost:3001/api/v1/profiles \
  -H "Content-Type: application/json" \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b" \
  -d '{ "firstName": "Test", "lastName": "User", "cellphone": "123", "email": "no-es-email", "address": { "street": "St", "city": "C", "state": "S", "zipCode": "1", "country": "MX" } }'
```

**Respuesta esperada (400):** Error de validación indicando "Invalid email format".

#### Email duplicado

```bash
# Crear el mismo perfil dos veces → segundo intento falla con 409
```

**Respuesta esperada (409):** `{ "success": false, "message": "Profile with email 'juan.perez@example.com' already exists" }`

#### Campos faltantes

```bash
curl -X POST http://localhost:3001/api/v1/profiles \
  -H "Content-Type: application/json" \
  -H "X-API-Key: ms-api-key-2f8a9c4e-b6d1-4e3f-a7c8-9d0e1f2a3b4c" \
  -H "X-API-Secret: ms-api-secret-5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b" \
  -d '{ "firstName": "Solo nombre" }'
```

**Respuesta esperada (400):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "body.lastName": ["Required"],
    "body.cellphone": ["Required"],
    "body.email": ["Required"],
    "body.address": ["Required"]
  }
}
```

### 1.10 Probar Health Check

```bash
# MS #2
curl http://localhost:3001/api/v1/health

# MS #1
curl http://localhost:3002/api/v1/health
```

**Respuesta esperada:** `{ "success": true, "service": "ms-profile-management", "status": "healthy", "timestamp": "..." }`

**No requiere autenticación.**

### 1.11 Probar Swagger/API Docs

Abre en navegador:
- MS #2: http://localhost:3001/api/docs
- MS #1: http://localhost:3002/api/docs

### 1.12 Probar Docker

```bash
# Desde la raíz del proyecto
docker-compose up --build

# Verificar que los 3 contenedores están corriendo
docker ps

# Verificar health checks
docker inspect --format='{{json .State.Health}}' ms-profile-management
docker inspect --format='{{json .State.Health}}' ms-profile-query

# Ver logs
docker-compose logs ms-profile-management
docker-compose logs ms-profile-query
```

### 1.13 Probar Tests Automatizados

```bash
cd ms-profile-management
npm test
```

Los tests cubren:
- Creación de perfil y retorno de token
- Rechazo de emails duplicados
- Rechazo de datos inválidos
- Rechazo sin API keys
- Rechazo con API keys incorrectas
- Lectura por ID
- 404 para ID inexistente
- Rechazo sin JWT
- Listado con paginación
- Búsqueda
- Actualización parcial
- Actualización de address anidada
- Eliminación y verificación posterior

### 1.14 Probar Rate Limiting

```bash
# Enviar muchas peticiones rápido
for i in $(seq 1 110); do
  curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/api/v1/health
done
```

**Después de 100 peticiones:** Debe retornar `429 Too Many Requests`.

### 1.15 Probar en Kubernetes

```bash
# Aplicar manifiestos
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/mongodb.yaml
kubectl apply -f k8s/ms-management-deployment.yaml
kubectl apply -f k8s/ms-query-deployment.yaml
kubectl apply -f k8s/ingress.yaml

# Verificar pods
kubectl get pods -n profile-services

# Verificar servicios
kubectl get svc -n profile-services

# Ver logs
kubectl logs -f deployment/ms-profile-management -n profile-services

# Port forward para probar localmente
kubectl port-forward svc/ms-profile-management-service 3001:3001 -n profile-services
kubectl port-forward svc/ms-profile-query-service 3002:3002 -n profile-services
```

---
