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
