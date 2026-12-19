
# Café Origen - Analítica de ventas

## Descripción

Proyecto de análisis exploratorio de datos de ventas
de Café Origen utilizando JavaScript y Node.js.

## Tecnologías

- JavaScript
- Node.js
- Git
- GitHub

## Estructura del proyecto

cafe-origen-analitica/
├── src/
│   ├── datos.js
│   ├── analitica.js
│   └── explorar.js
├── bitacora.md
└── README.md

## Ejecución

Para explorar los datos ejecuta:

bash
node src/explorar.js

# Café Origen · Motor de analítica (v1.0)

Herramienta de análisis de ventas desarrollada para **Café Origen**, una tostadora de café de especialidad ubicada en Medellín. La empresa comercializa sus productos en su tienda física, participa en ferias y recibe pedidos en línea desde diferentes ciudades de Colombia. El desarrollo está a cargo de **Nodo Digital**.

El propósito del proyecto es convertir el registro histórico de ventas en información útil para el negocio. Permite consultar datos como el producto con mayores ventas, las ciudades con más compras y los clientes que regresan. Además, genera un informe completo en la consola en menos de un segundo cuando procesa 100.000 registros de ventas.

El motor está construido con JavaScript puro y funciona mediante Node.js. No utiliza interfaces gráficas ni requiere una base de datos.


## Ejecución del proyecto

Abre una terminal desde la carpeta principal del proyecto y utiliza alguno de los siguientes comandos:

```bash
node src/reporte.js            # Genera el informe con las 12 ventas reales del Día 1
node src/reporte.js 100000     # Genera el informe con 100.000 ventas aleatorias
```

El tamaño del conjunto de ventas se indica como argumento numérico, utilizando únicamente dígitos, sin separadores de miles. Se admiten valores entre 1 y 5.000.000. Si el argumento ingresado no cumple las condiciones, el programa muestra el motivo y finaliza indicando un error.

Ejemplo de salida con los datos reales:

```text
1. RESUMEN GENERAL
   Total vendido                                    $ 985.000
   Ticket promedio por compra                        $ 89.545
   Venta más grande                                 $ 168.000
...
8. CLIENTE PARA EL CUPÓN DE REGRESO
   Primer cliente que compró una sola vez                 C04
9. MEJOR SEMANA DE VENTAS
   7 días consecutivos con mayor venta            $ 3.670.000
   Del 2026-09-24 al 2026-09-30
```

### Pruebas y herramientas disponibles

El proyecto incluye varios archivos para comprobar los resultados, revisar los datos y validar el comportamiento de las funciones:

```bash
node src/pruebas.js            # Comprueba los indicadores básicos (Día 1)
node src/verificar.js          # Verifica que las versiones con métodos coincidan con las de ciclos
node src/pruebasDia3.js        # Evalúa las funciones optimizadas y el reporte (58 pruebas)
node src/explorar.js           # Permite revisar y conocer los datos
node src/depurar.js            # Reproduce los dos errores identificados y comprueba su corrección
```

Para estudiar el rendimiento también se incorporaron los siguientes comandos. Los resultados de las mediciones y su interpretación se encuentran documentados en [`RENDIMIENTO.md`](RENDIMIENTO.md).

```bash
node src/compararVersiones.js  # Compara v0.1, v0.2 y v1.0 (duración aproximada: 1,5 minutos)
node src/tiempos.js            # Mide todas las funciones con 10.000 y 1.000.000 de ventas
node src/medirOptimizacion.js  # Compara clientes recurrentes con la versión original, Set y Map
node src/medirVentana.js       # Evalúa la ventana deslizante y la técnica de dos punteros
node src/medir.js              # Realiza el conteo de operaciones
node src/comparar.js           # Contrasta la cadena de métodos con un recorrido único
node src/medirRecurrentes.js   # Analiza el rendimiento de la versión original (duración aproximada: 1,5 minutos)
```

## Consultas de negocio que permite realizar

Las funciones implementadas permiten responder diferentes preguntas relacionadas con el comportamiento de las ventas:

| Pregunta de negocio | Función utilizada |
|---------------------|-------------------|
| ¿Cuál fue el monto total vendido, cuántas unidades se vendieron y cuál fue la venta de mayor valor? | `totalVendido`, `unidadesVendidas`, `ventaMayor` |
| ¿Cuál es el gasto promedio por compra? | `ticketPromedio` |
| ¿Qué valor de ventas corresponde a cada ciudad? | `ventasPorCiudad`, `totalPorCiudad` |
| ¿Cuántas unidades se vendieron de cada producto y cuáles aportaron más ingresos? | `unidadesPorProducto`, `topProductosPorValor` |
| ¿Cuál fue el resultado de un día específico, incluso si no hubo ventas? | `ventasDelDia`, `resumenGeneral` |
| ¿Qué clientes realizaron compras en más de una ocasión? | `clientesRecurrentesMap` (también `clientesRecurrentesSet`) |
| ¿Cuántas compras registra cada cliente? | `comprasPorCliente` |
| ¿Cuál es el producto con mejor resultado en cada ciudad? | `productoEstrellaPorCiudad` |
| ¿Qué cliente debe recibir el cupón de regreso por haber realizado una sola compra? | `primerClienteUnico` |
| ¿Qué combinación de dos productos alcanza exactamente el valor de una tarjeta de regalo de $ 87.000? | `comboRegalo` |
| ¿Qué pareja de productos se aproxima más a un presupuesto sin excederlo? | `parMasCercano` |
| ¿Cuál fue el periodo de siete días consecutivos con mayores ventas? | `totalesPorDia`, `mejorSemana` |

## Rendimiento del motor

La siguiente tabla presenta los tiempos de cálculo obtenidos al procesar 100.000 ventas en las tres versiones del proyecto:

| Indicador con 100.000 ventas | v0.1 (4 secciones) | v0.2 (con clientes recurrentes original) | **v1.0 (9 secciones)** |
|------------------------------|--------------------|-------------------------------------------|------------------------|
| Tiempo de cálculo | 41,7 ms | 38,8 s | **122,4 ms** |

Al ejecutar `node src/reporte.js 100000`, el proceso completo —incluyendo el arranque, la generación de datos, los cálculos y la impresión del informe— tarda aproximadamente **0,27 segundos**.

En la versión final, ninguna de las funciones incluidas en el reporte presenta una complejidad temporal O(n²). El detalle de la complejidad en tiempo y memoria de cada función, junto con las mediciones correspondientes, se encuentra en [`RENDIMIENTO.md`](RENDIMIENTO.md).

## Organización de los archivos

La estructura del proyecto está distribuida de la siguiente manera:

```text
cafe-origen-analitica/
├── src/
│   ├── datos.js              # Contiene las 12 ventas originales y los totales diarios de septiembre
│   ├── catalogo.js           # Define los 8 productos del catálogo y sus precios
│   ├── analitica.js          # Reúne las funciones encargadas del análisis
│   ├── generador.js          # Crea conjuntos de ventas de prueba de distintos tamaños
│   ├── reporte.js            # Presenta el informe de negocio en consola (node src/reporte.js [n])
│   ├── explorar.js           # Archivo utilizado para la exploración inicial de los datos
│   ├── pruebas.js            # Prueba los indicadores mediante ciclos (Día 1)
│   ├── verificar.js          # Compara los resultados de ciclos y métodos (Día 1)
│   ├── depurar.js            # Permite reproducir los errores detectados (Día 1)
│   ├── pruebasDia3.js        # Comprueba las funciones optimizadas y el reporte
│   ├── medir.js              # Cuenta las operaciones realizadas (Día 2)
│   ├── medirRecurrentes.js   # Examina la implementación original (Día 2)
│   ├── comparar.js           # Compara la cadena de métodos con un recorrido único (Día 2)
│   ├── tiempos.js            # Registra los tiempos de ejecución de las funciones (Días 2 y 3)
│   ├── medirOptimizacion.js  # Contrasta las alternativas original, Set y Map (Día 3)
│   ├── medirVentana.js       # Evalúa la ventana deslizante y los dos punteros (Día 3)
│   └── compararVersiones.js  # Compara las versiones v0.1, v0.2 y v1.0 (Día 3)
├── bitacora.md               # Registra los planes, pruebas, trazas y decisiones de los 12 MiniRetos
├── RENDIMIENTO.md            # Documenta los resultados de rendimiento en tiempo y memoria
└── README.md
```

## Criterios y decisiones sobre los datos

Los registros originales ubicados en `src/datos.js` se mantienen sin modificaciones. Esto permite conservar las condiciones de entrada tal como fueron recibidas, incluyendo algunos valores intencionalmente problemáticos, como una ciudad escrita en minúsculas y un registro cuya cantidad es 0. El tratamiento de estas situaciones se realiza desde las funciones de análisis.

Las reglas definidas para procesar la información son las siguientes:

- **Normalización de ciudades:** para comparar y agrupar las ciudades se ignoran las diferencias entre mayúsculas y minúsculas, así como los espacios sobrantes. Por ejemplo, `"medellín"` se acumula dentro de `"Medellín"`.

- **Registros con cantidad igual a 0:** estos registros no se consideran ventas válidas para calcular el ticket promedio ni para identificar la venta de mayor valor. Sin embargo, en los análisis de frecuencias —como clientes recurrentes, producto estrella y cliente único— cada registro se cuenta como una aparición. Esta última condición queda pendiente de validación con la gerente.

- **Arreglos vacíos:** las funciones contemplan la posibilidad de recibir un arreglo sin registros. En ese escenario no se generan resultados `NaN`: los totales y el ticket promedio retornan `0`, mientras que `ventaMayor`, `primerClienteUnico` y las búsquedas que no encuentran una solución retornan `null`.

- **Cálculo de la mejor semana:** cuando se trabaja con los datos reales, se utilizan los totales diarios de septiembre proporcionados por el equipo comercial. En cambio, para los conjuntos de ventas generados, los valores diarios se calculan a partir de los propios registros.

Las razones y el contexto de estas decisiones están ampliados en el archivo [`bitacora.md`](bitacora.md).

## Evolución del proyecto

El desarrollo se organizó en tres versiones, cada una con nuevas funcionalidades y mejoras:

| Versión | Descripción |
|---------|-------------|
| v0.1 | Incluye los indicadores principales, agrupaciones, rankings y generación del reporte por consola. |
| v0.2 | Incorpora la generación de datos de prueba, el conteo de operaciones, el análisis de complejidad y el documento de rendimiento. |
| **v1.0** | Optimiza el cálculo de clientes recurrentes para alcanzar O(n), agrega análisis para la campaña de fin de año (combo de regalo, producto estrella, cupón y mejor semana) e integra todas las funcionalidades en un único reporte. |
