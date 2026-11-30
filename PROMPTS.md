Ya tengo abierta en VS Code la carpeta sezzle-calculator. Usala como raíz del proyecto. Creá frontend/ para React con TypeScript y Vite, y backend/ para una API REST en Go.\
\
En esta primera etapa quiero comprobar que ambos proyectos arrancan. Dejá la pantalla inicial de Vite en el frontend. En el backend, implementá un endpoint GET /health que responda con {"status":"ok"} en formato JSON.\
\
Indicame qué comandos ejecutar desde la raíz en dos terminales de PowerShell y qué URL abrir para probar cada parte. Frená ahí. Voy a implementar el formulario y las operaciones en la siguiente etapa.\
\
Creá PROMPTS.md en la raíz y guardá este mensaje tal cual.

---

Al ejecutar \`go run .\` desde la carpeta backend, PowerShell dice que no reconoce el comando \`go\`. ¿Me ayudás a comprobar si ya tengo Go instalado en Windows? Si está instalado, ayudame a corregir el PATH. Si falta, guiame para instalarlo con el instalador oficial.\
\
Quiero poder ejecutar \`go version\` desde una terminal nueva y levantar el backend para probar /health. Agregá este prompt a PROMPTS.md.

---

Implementá POST /api/calculate en el backend de Go para sumar, restar, multiplicar y dividir. Usá los nombres add, subtract, multiply y divide para las operaciones. Por ejemplo, con {"operation":"add","a":2,"b":3} espero HTTP 200 y {"result":5}.\
\
Separá el cálculo del manejo de HTTP. Aceptá negativos, decimales y cero. Si falta un operando, el JSON es inválido, la operación es desconocida o se intenta dividir por cero, respondé con HTTP 400 y un mensaje de error en JSON. Conservá GET /health.\
\
Agregá tests para las cuatro operaciones y los errores principales. Incluí dos casos que me interesa distinguir: dividir 0 por 5 debe devolver 0 y dividir 5 por 0 debe devolver un error. Ejecutá los tests y mostrame el resultado.\
\
Dejame un ejemplo de PowerShell para probar el endpoint después de reiniciar el servidor. El formulario de React lo voy a trabajar en el siguiente paso. Agregá este mensaje tal cual a PROMPTS.md.

---

Quiero agregar pruebas al formulario React. Revisá frontend/package.json y configurá lo que falte para usar Vitest, jsdom y React Testing Library. Agregá scripts para ejecutar los tests y generar el reporte de cobertura. Conservá la configuración de Vite y el proxy a la API.\
\
En frontend/src/App.test.tsx escribí un solo test de ejemplo: al pulsar Calculate con los campos vacíos, aparece “Enter both numbers.” y no se envía ninguna petición a la API. Consultá el botón por su rol y nombre. Dejá el mock de fetch aislado para que no afecte otras pruebas.\
\
Ejecutá el test y el build del frontend. Mostrame el resultado y explicame brevemente cómo se prepara el formulario, cómo se simula el clic y cómo se comprueba lo que pasó. Quiero agregar el siguiente caso a partir de ese ejemplo. Registrá este prompt en PROMPTS.md.

---

Revisá los tests actuales y agregá cobertura para estos comportamientos.\
\
En Go, probá una multiplicación entre math.MaxFloat64 y 2. La función calculate debe devolver el error de resultado fuera del rango numérico admitido.\
\
En React, agregá pruebas del teclado para introducir decimales, cambiar el signo, borrar el último dígito y manejar una petición fetch rechazada. En el caso de error de conexión, comprobá que se muestra el aviso y que el botón Equals vuelve a estar habilitado para reintentar.\
\
Reutilizá la estructura de los tests existentes. Ejecutá las pruebas de ambas capas, regenerá los reportes de cobertura y ejecutá el build del frontend. Informá los resultados reales y agregá este prompt a PROMPTS.md.

---

Creá README.md en la raíz del repositorio, en inglés, para que mi cliente pueda clonar el proyecto, ejecutarlo y evaluarlo.\
\
Revisá el código y la configuración actuales antes de escribirlo. Incluí:\
\
\- Descripción breve de la calculadora y sus cuatro operaciones.\
\- Requisitos de Node.js, npm y Go, basados en las versiones compatibles con el proyecto.\
\- Instalación desde un clon limpio usando npm ci.\
\- Comandos para ejecutar frontend y backend en dos terminales de PowerShell, indicando desde qué carpeta se ejecuta cada uno y qué URL abrir.\
\- Uso del teclado: decimales, cambio de signo, AC, DEL y Equals.\
\- Documentación de GET /health y POST /api/calculate: operaciones aceptadas, formato JSON y códigos HTTP.\
\- Ejemplos ejecutables en PowerShell para una suma correcta y una división por cero.\
\- Comandos para ejecutar los tests y generar y abrir los reportes de cobertura de ambas capas. En los argumentos de Go usá comillas compatibles con PowerShell, como "-coverprofile=coverage.out".\
\- Resultados de cobertura realmente obtenidos, aclarando qué métrica corresponde a cada porcentaje.\
\- Decisiones de diseño respaldadas por el código: cálculo en el backend, separación entre lógica aritmética y HTTP, validación en ambas capas, proxy de Vite y manejo de errores.\
\- Límites de precisión de float64 y del tipo number de JavaScript, y comportamiento al encadenar operaciones.\
\- Build de producción del frontend y configuración necesaria para que /api llegue a Go fuera del servidor de desarrollo.\
\- Enlace a PROMPTS.md.\
\
Comprobá que los comandos, rutas y ejemplos coincidan con la implementación. Indicá cualquier verificación que no puedas ejecutar. Usá documentación breve y concreta.\
\
Mi cliente solicita un reporte de cobertura como entregable. Revisá si los reportes actuales están ignorados por Git y dejá una versión consultable en docs/coverage/, con enlaces relativos desde el README. Generá los reportes a partir de los tests actuales.\
\
Agregá este prompt tal cual a PROMPTS.md. Al terminar, mostrame qué archivos creaste o modificaste para revisar antes del commit.

---

Agregá potencia, raíz cuadrada y porcentaje a la calculadora existente, tanto en Go como en React.\
\
Definí estas operaciones en POST /api/calculate:\
\- power: recibe a y b y calcula a elevado a b.\
\- sqrt: recibe a y calcula su raíz cuadrada.\
\- percentage: recibe a y devuelve a / 100. Por ejemplo, 25 se convierte en 0.25.\
\
Las cuatro operaciones actuales deben seguir funcionando con su contrato existente. Para sqrt y percentage, permití omitir b. Conservá la diferencia entre un operando ausente y un cero válido.\
\
Validá los dominios y resultados. La raíz de un negativo, cero elevado a un exponente negativo y cualquier resultado NaN o infinito deben devolver HTTP 400 con un error JSON claro. Documentá el comportamiento elegido para 0 elevado a 0.\
\
En React:\
\- Agregá una fila de tres botones: xʸ, √ y %.\
\- Potencia debe funcionar como las operaciones binarias actuales: primer número, xʸ, segundo número, igual.\
\- Raíz y porcentaje deben operar sobre el número visible mediante una llamada a la API.\
\- Si hay una operación binaria pendiente, aplicá la operación unaria al segundo operando ingresado y permití completar después la cuenta.\
\- Mostrá un error claro si falta el operando.\
\- Conservá el estilo actual y verificá que las teclas entren a 375 px.\
\- Usá nombres accesibles para los nuevos botones.\
\
Agregá tests significativos en Go y React para:\
\- 2 elevado a 3 devuelve 8.\
\- 9 elevado a 0 devuelve 1.\
\- Raíz de 9 devuelve 3 y raíz de 0 devuelve 0.\
\- Raíz de un negativo devuelve un error.\
\- Porcentaje de 25 devuelve 0.25.\
\- Una operación unaria sobre un segundo operando puede completarse después con igual.\
\- Las cuatro operaciones anteriores siguen funcionando.\
\
Actualizá el README con el contrato, los ejemplos y la definición de porcentaje. Ejecutá los tests, el build y regenerá los reportes de docs/coverage. Registrá este prompt en PROMPTS.md y mostrame los resultados antes del commit.

---

Docker Desktop ya está funcionando con contenedores Linux en mi PC. Agregá un Dockerfile en la raíz para ejecutar la calculadora completa en un solo contenedor.\

Usá un build de varias etapas:\
\- Compilá React con npm ci y npm run build.\
\- Compilá el backend de Go.\
\- Creá una imagen final pequeña que ejecute el servidor como usuario sin privilegios de administrador.\

Elegí versiones de las imágenes compatibles con package.json, package-lock.json y go.mod.\

Adaptá el servidor Go para servir los archivos compilados del frontend y atender /api/calculate y /health en el mismo puerto 8080. La calculadora debe poder llamar a /api/calculate desde el navegador usando su ruta relativa. Conservá el flujo de desarrollo con Vite y su proxy. Las rutas /api desconocidas deben devolver un error HTTP adecuado.\

Agregá .dockerignore para excluir node_modules, builds locales, .git y reportes de cobertura del contexto de construcción.\

Construí la imagen con el nombre calculator-react-go y ejecutala publicando el puerto 8081 de mi PC hacia el 8080 del contenedor. Verificá:\
\- La interfaz y sus recursos cargan desde http\://localhost:8081.\
\- GET /health devuelve 200.\
\- Una suma y una potencia devuelven el resultado esperado.\
\- La división por cero devuelve 400.\

Ejecutá los tests y el build. Si modificás código de Go, agregá las pruebas relevantes y actualizá los reportes de docs/coverage.\

Documentá en el README los comandos para construir, ejecutar y detener el contenedor, la URL de acceso y cómo funciona el despliegue. Indicá cualquier verificación que no puedas realizar.\

Agregá este prompt tal cual a PROMPTS.md y resumí los cambios y los resultados.
