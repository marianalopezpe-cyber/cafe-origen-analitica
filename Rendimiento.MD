# Informe de rendimiento · Motor de analítica de Café Origen (v1.0)

Este documento presenta el análisis técnico del rendimiento del motor de analítica de Café Origen. Su objetivo es explicar cómo varían el tiempo de ejecución y el consumo de memoria de cada función a medida que aumenta la cantidad de ventas procesadas. Las conclusiones están respaldadas por mediciones que pueden repetirse utilizando los scripts descritos en la sección [Cómo reproducir](#cómo-reproducir).

> **Evolución del informe:** durante el Día 2 se desarrolló la versión v0.2, en la que se identificó un problema de rendimiento en la función `clientesRecurrentes`. En el Día 3, con la versión v1.0, se implementó una solución y se evaluaron tanto las nuevas funciones como las diferencias entre las versiones. Los datos de la versión anterior que siguen siendo útiles se mantienen identificados como «Día 2».

## Resumen de resultados

- **Se solucionó el problema identificado en la v0.2.** La función `clientesRecurrentes` pasó de una complejidad O(n²) a O(n) mediante el uso de `Set` y `Map`. Para 100.000 ventas, su tiempo de ejecución pasó de 38,8 s y 59,0 s (mediciones realizadas en días diferentes con el mismo equipo) a aproximadamente 11 ms.

- **El reporte final cumple el requisito del marketplace.** Con 100.000 ventas, la versión v1.0 realiza los cálculos en aproximadamente 122 ms. La ejecución completa de `node src/reporte.js 100000` tarda cerca de 0,27 s. Al aumentar el volumen a 1.000.000 de ventas, el cálculo requiere 1,4 s y el comando completo 2,3 s.

- **El reporte final no contiene funciones O(n²).** Las funciones utilizadas tienen una complejidad O(n) o inferior. La de mayor complejidad dentro de este grupo es `topProductosPorValor`, con O(n + p log p), debido al ordenamiento de los productos.

- **La optimización implica un mayor uso de memoria.** Las estructuras `Set` y `Map` pueden reservar entre 14 y 20 MB cuando se procesan 1.000.000 de ventas. También se observó que el costo por venta aumenta cuando existen muchos clientes diferentes. Este comportamiento se explica con más detalle en [Evidencia de la optimización (Día 3)](#evidencia-de-la-optimización-día-3).

- **Se identificaron dos resultados importantes:** para el catálogo actual de ocho productos, la búsqueda por fuerza bruta del combo de regalo es más rápida que la alternativa con `Map`. La segunda comienza a ofrecer ventajas aproximadamente desde los 50 productos. Por otra parte, `totalCiudadCadena` requiere 115 MB adicionales con 1.000.000 de ventas, mientras que `totalCiudadUnaPasada` necesita cerca de 3 MB.

## Convenciones utilizadas

Para interpretar las mediciones y los análisis de complejidad se utilizan las siguientes variables:

- `n`: cantidad total de ventas.
- `c`: número de ciudades diferentes.
- `p`: número de productos distintos.
- `k`: cantidad de clientes diferentes.
- `d`: número de ventas correspondientes a un día.
- `m`: cantidad de productos del catálogo.
- `D`: número de días del periodo analizado.

Otros criterios del análisis:

- **Tiempo:** representa cómo aumenta el trabajo que debe realizar una función cuando crece `n`.
- **Espacio:** corresponde a la memoria adicional que utiliza una función, sin incluir los datos que recibe.
- Para expresar la complejidad se eliminan las constantes y los términos de menor importancia. Por ejemplo, O(4n) se simplifica a O(n).
- Las operaciones `has`, `add`, `get` y `set` de `Set` y `Map` tienen un costo promedio O(1).
- El conteo de operaciones considera las visitas a los elementos y las comparaciones realizadas. Para obtenerlo se utilizaron las versiones instrumentadas del archivo `src/medir.js`.

## Entorno de las pruebas

Las mediciones se realizaron bajo las siguientes condiciones:

| Característica | Configuración |
|----------------|---------------|
| Node.js | v22.23.5 |
| Equipo | Contenedor Linux con 1 CPU |
| Datos | `generarVentas(n)`: registros aleatorios con 5 productos, 4 ciudades, 30 días de septiembre y hasta `n/3` clientes diferentes |
| Método estadístico | Mediana de varias ejecuciones después del calentamiento. Para las mediciones que duran varios segundos se utilizó una sola ejecución. |

**Variación de los resultados:** los tiempos no son idénticos en todas las ejecuciones y pueden presentar diferencias considerables. Por ejemplo, `clientesRecurrentes` con 100.000 ventas registró 59,0 s durante el Día 2 y 38,8 s durante el Día 3, utilizando el mismo equipo.

Por esta razón, los valores absolutos dependen de las condiciones del computador. Lo más importante para validar los resultados es observar las proporciones entre diferentes tamaños de datos y entre las versiones del motor.

## Complejidad de las funciones

La siguiente tabla reúne las funciones implementadas, su propósito, la complejidad temporal y espacial, la razón técnica de esa clasificación y los resultados obtenidos en las pruebas.

Los tiempos de la columna correspondiente a 10.000 ventas provienen de las ejecuciones del Día 2 para las funciones iniciales y del Día 3 (`node src/tiempos.js`) para las incorporaciones posteriores. Las funciones que trabajan con el catálogo de ocho productos se midieron en nanosegundos por llamada. Las funciones que analizan ventanas se evaluaron con 10.000 días.

| Función | Operación que realiza | Tiempo | Espacio | Explicación técnica | Medición con 10.000 ventas |
|---------|------------------------|--------|---------|---------------------|----------------------------|
| `valorVenta` | Multiplica la cantidad por el precio de una venta | O(1) | O(1) | Ejecuta una multiplicación, sin ciclos. | 1,7 ns por llamada |
| `esVentaValida` | Comprueba si `cantidad > 0` | O(1) | O(1) | Realiza una comparación. | 4,5 ns por llamada |
| `normalizarTexto` | Elimina espacios sobrantes y convierte a minúsculas | O(1)¹ | O(1)¹ | Procesa una cadena de texto corta. | 30,8 ns por llamada |
| `nombreCiudad` | Normaliza el nombre de una ciudad y ajusta su escritura | O(1)¹ | O(1)¹ | Utiliza `split`, `map` y `join` sobre una o dos palabras. | 139,9 ns por llamada |
| `primeraVenta` | Obtiene el primer registro de ventas | **O(1)** | O(1) | Accede directamente a `ventas[0]`, independientemente de `n`. | 1 operación con cualquier `n` |
| `totalVendido` | Calcula la suma del valor de todas las ventas | O(n) | O(1) | Recorre las ventas una vez mediante `for...of` y acumula el resultado. | 0,130 ms · 10.000 operaciones |
| `unidadesVendidas` | Suma todas las unidades comercializadas | O(n) | O(1) | Utiliza un ciclo y una variable acumuladora. | 0,113 ms |
| `ventaMayor` | Encuentra el registro con el valor de venta más alto | O(n) | O(1) | Recorre los registros y ejecuta tres operaciones constantes por venta (`3n` se simplifica a `n`). | 0,117 ms · 30.000 operaciones |
| `ticketPromedio` | Divide el valor vendido entre las ventas válidas | O(n) | O(1) | Realiza un recorrido con dos acumuladores. | 0,128 ms |
| `ventasPorCiudad` | Calcula cuánto se vendió en una ciudad determinada | O(n) | O(1) | Revisa cada venta y compara el texto normalizado de la ciudad. | 0,355 ms |
| `totalVendidoM` | Calcula el total mediante `map` y `reduce` | O(n) | **O(n)** | `map` genera un nuevo arreglo con `n` valores numéricos. | 0,161 ms |
| `unidadesVendidasM` | Obtiene las unidades mediante `map` y `reduce` | O(n) | **O(n)** | `map` crea un arreglo adicional con `n` cantidades. | 0,166 ms |
| `ventasPorCiudadM` | Suma las ventas de una ciudad con `filter`, `map` y `reduce` | O(n) | **O(n)** | `filter` y `map` generan dos arreglos intermedios de tamaño `m ≤ n`. | 0,385 ms |
| `totalPorCiudad` | Construye un objeto con el total vendido en cada ciudad | O(n) | O(c) | Utiliza `reduce` y almacena una entrada por cada ciudad diferente. | 2,287 ms · 20.000 operaciones |
| `unidadesPorProducto` | Agrupa las unidades por producto | O(n) | O(p) | `reduce` acumula los resultados en una entrada por producto distinto. | 0,418 ms |
| `topProductosPorValor` | Identifica los `k` productos que más ingresos generaron | O(n + p log p) | O(p) | Primero utiliza `reduce` con O(n), después ordena una copia de las `p` entradas y finalmente aplica `slice`. | 0,427 ms |
| `ventasDelDia` | Obtiene las ventas correspondientes a una fecha | O(n) | O(d) | `filter` revisa todos los registros y crea un arreglo con las ventas del día. | 0,103 ms |
| `resumenGeneral` | Calcula total, unidades, ventas válidas, ticket y venta mayor | O(n) | **O(n)** | Realiza cinco recorridos (`5n` se simplifica a `n`). Además, `filter(esVentaValida)` crea un arreglo para contar las ventas válidas. | 0,549 ms |
| `clientesRecurrentes` (**original, ya no utilizada en el reporte**) | Identifica los clientes con más de una compra | **O(n²) típico, O(n³) en el peor caso** | O(k) ≤ O(n) | Utiliza ciclos anidados que generan `n(n−1)/2` comparaciones. En cada pareja también puede ejecutar `includes` sobre el arreglo de recurrentes. | 321,794 ms (Día 2) · 251,2 ms (Día 3) · 49.995.000 comparaciones |
| `totalCiudadCadena` | Obtiene el total de una ciudad encadenando `map`, `filter`, `map` y `reduce` | O(n) | **O(n)** | Realiza cuatro recorridos (`2n + 2m`), genera tres arreglos intermedios y copia `n` objetos. | 0,675 ms |
| `totalCiudadUnaPasada` (`totalCiudad`) | Calcula el total de una ciudad mediante un único ciclo | O(n) | O(1) | Recorre los datos una vez y no crea arreglos intermedios. | 0,440 ms |
| `generarVentas` | Produce `n` registros de ventas para las pruebas | O(n) | O(n) | Ejecuta un ciclo que construye `n` objetos. | 2,442 ms |
| **`clientesRecurrentesSet`** | Encuentra clientes recurrentes utilizando dos estructuras `Set` | **O(n)** | O(k) | Realiza un solo `for...of`; las operaciones `has` y `add` tienen costo promedio O(1). | 0,699 ms |
| **`comprasPorCliente`** | Guarda en un `Map` la cantidad de compras de cada cliente | **O(n)** | O(k) | Recorre las ventas y utiliza `get` y `set` para actualizar los contadores. | 0,601 ms |
| `recurrentesDesdeCompras` | Obtiene las claves del `Map` cuyo número de compras supera uno | O(k) | O(r) | Revisa los `k` clientes diferentes; `r` representa los clientes recurrentes. | Incluido en la siguiente |
| **`clientesRecurrentesMap`** | Identifica los clientes recurrentes utilizando `Map` (implementación utilizada por el motor) | **O(n)** | O(k) | Combina `comprasPorCliente` (O(n)) con `recurrentesDesdeCompras` (O(k ≤ n)). | 0,631 ms |
| `comboRegaloBruta` | Busca dos productos cuyo precio combinado sea exactamente el valor indicado, probando todas las parejas | O(m²) | O(1) | Utiliza dos ciclos anidados y revisa `m(m−1)/2` parejas. | 14,8 ns (con solución) · 43,3 ns (sin solución), m = 8 |
| **`comboRegalo`** | Realiza la misma búsqueda mediante un `Map` de precios previamente encontrados | **O(m)** | O(m) | Recorre el catálogo una vez y consulta en el `Map` el complemento entre el valor objetivo y el precio actual. | 42,6 ns (con solución) · 224,7 ns (sin solución), m = 8 |
| **`productoEstrellaPorCiudad`** | Encuentra el producto con más apariciones en cada ciudad | **O(n)** | O(c·p) | Recorre las ventas utilizando un `Map` dentro de otro `Map`. Después revisa las parejas de ciudad y producto, que no superan `n`. | 2,348 ms |
| **`primerClienteUnico`** | Identifica al primer cliente que aparece una sola vez | **O(n)** | O(k) | Realiza dos recorridos (`2n` se simplifica a `n`) y utiliza un `Map` para contar frecuencias. | 0,610 ms |
| `mejorSemanaBruta` | Busca el bloque de `k` días con mayor venta sumando cada bloque completo | O(n·k) | O(1) | Revisa `n−k+1` bloques y suma `k` valores para cada uno. | 0,074 ms (k = 7) · 6,142 ms (k = 1.000), 10.000 días |
| **`mejorSemana`** | Encuentra el mejor bloque de `k` días usando una ventana deslizante | **O(n)** | O(1) | Calcula la primera ventana con `k` sumas y luego realiza dos operaciones por desplazamiento: `k + 2(n−k) ≤ 2n`. | 0,018 ms (k = 7) · 0,016 ms (k = 1.000), 10.000 días |
| **`parMasCercano`** | Encuentra la pareja de productos cuya suma se aproxima más al presupuesto sin superarlo | **O(m log m)** | O(m) | Ordena una copia con `sort` (O(m log m)) y utiliza dos punteros durante un máximo de `m−1` pasos. | 268,2 ns, m = 8 |
| **`totalesPorDia`** | Calcula el total de cada día, incluyendo aquellos sin ventas con valor 0 | **O(n + D)** | O(D) | Recorre las ventas con un `Map` por fecha y después revisa los `D` días del periodo. | 0,591 ms |
| **`calcularReporte`** (reporte v1.0) | Ejecuta las nueve secciones del informe | **O(n)** | O(n) | Combina una cantidad constante de funciones O(n). El mayor consumo de memoria proviene de `resumenGeneral` y del `Map` utilizado para los clientes. | 8,47 ms (10.000) · 122,4 ms (100.000) · 1,4 s (1.000.000) |

¹ El costo depende de la longitud del texto procesado, pero estas cadenas son cortas y su tamaño no aumenta con la cantidad de ventas.

Las versiones instrumentadas (`...Instrumentada`) mantienen la misma complejidad que sus respectivas funciones originales. El contador de operaciones agrega un costo constante O(1).

## Evidencia del crecimiento

### Día 2: conteo de operaciones

Comando utilizado: `node src/medir.js`

La siguiente prueba permite observar cómo aumenta el número de operaciones de algunas funciones cuando se incrementa la cantidad de ventas:

| n | `totalVendido` | `ventaMayor` | `totalPorCiudad` | `primeraVenta` |
|---|----------------|--------------|------------------|----------------|
| 100 | 100 | 300 | 200 | 1 |
| 1.000 | 1.000 | 3.000 | 2.000 | 1 |
| 10.000 | 10.000 | 30.000 | 20.000 | 1 |
| 100.000 | 100.000 | 300.000 | 200.000 | 1 |

Los resultados muestran que las operaciones de las funciones que recorren los registros aumentan proporcionalmente con `n`. En cambio, `primeraVenta` mantiene una sola operación porque realiza un acceso directo al primer elemento.

### Día 2: comportamiento cuadrático de `clientesRecurrentes`

Comando utilizado: `node src/medirRecurrentes.js`

| n | Comparaciones | Tiempo | Variación frente a la fila anterior |
|---|---------------|--------|------------------------------------|
| 1.000 | 499.500 | 3,41 ms | — |
| 2.000 | 1.999.000 | 13,14 ms | ×3,86 |
| 4.000 | 7.998.000 | 50,22 ms | ×3,82 |
| 8.000 | 31.996.000 | 190,61 ms | ×3,80 |
| 16.000 | 127.992.000 | 864,90 ms | ×4,54 |

Al duplicar el número de registros, el tiempo aumenta aproximadamente cuatro veces. Este patrón corresponde a una complejidad O(n²).

En escenarios desfavorables, la función también puede alcanzar O(n³), porque `includes` realiza búsquedas adicionales dentro del arreglo de clientes recurrentes. Al duplicar `n`, los elementos revisados pueden multiplicarse por ocho.

### Evidencia de la optimización (Día 3)

**Comparación de clientes recurrentes: implementación original, `Set` y `Map`.**

Comando utilizado: `node src/medirOptimizacion.js`

| n | Original | Set | Map | Original: ns por venta | Set: ns por venta | Map: ns por venta |
|---|----------|-----|-----|------------------------|-------------------|-------------------|
| 1.000 | 5,006 ms | 0,051 ms | 0,109 ms | 5.006 | 51 | 109 |
| 10.000 | 391,7 ms | 0,728 ms | 0,655 ms | 39.170 | 73 | 66 |
| **100.000** | 38,8 s (Día 3) · 59,0 s (Día 2) | **12,0 ms** | **10,6 ms** | — | 120 | 106 |
| 1.000.000 | No se ejecuta | 270,2 ms | 265,6 ms | — | 270 | 266 |

Los resultados permiten extraer varias conclusiones:

- **Implementación original:** el costo individual por venta aumenta a medida que crece `n`. Pasa de 5.006 a 39.170 ns por venta cuando la cantidad de registros se multiplica por diez. Esto significa que cada nuevo registro implica más trabajo que el anterior, comportamiento característico de O(n²).

- **Alternativas con Set y Map:** hasta 100.000 ventas, el costo por registro se mantiene aproximadamente entre 50 y 120 ns. Con 100.000 ventas, estas alternativas resultan entre 3.200 y 5.600 veces más rápidas que la función original, que registró entre 38,8 y 59,0 segundos frente a los 10,6–12,0 ms de las versiones optimizadas.

- **Prueba con 1.000.000 de ventas:** el costo individual aumenta hasta unos 270 ns. Las pruebas adicionales muestran que este comportamiento también está relacionado con la cantidad de clientes distintos. Cuando `k` permanece fijo en 1.000, el costo se mantiene entre 55 y 83 ns por venta para conjuntos de 10.000, 100.000 y 1.000.000 de registros. En cambio, con 1.000.000 de ventas aumenta a 198 ns cuando `k` es 100.000 y a 221 ns cuando `k` es 316.713. El generador produce aproximadamente `k ≈ n/3` clientes diferentes a medida que crece el conjunto de datos.

  Por lo tanto, el número de operaciones sigue siendo O(n), aunque el costo de cada operación aumenta cuando las tablas almacenadas crecen. Una posible explicación es que las estructuras dejan de caber en la memoria rápida del procesador, pero esta interpretación no fue comprobada con herramientas adicionales.

- **Consumo de memoria:** mediante una estimación con recolección manual de basura, se observó que un `Map` con 1.000.000 de ventas y 316.856 clientes distintos retiene aproximadamente 14 MB, equivalentes a unos 46 bytes por cliente. Los dos `Set` utilizados consumen cerca de 20 MB. Con 100.000 ventas, los valores son aproximadamente 0,9 MB para `Map` y 1,3 MB para `Set`.

### Mejor semana: ventana deslizante frente a fuerza bruta

Comando utilizado: `node src/medirVentana.js`

| n (días) | k | Sumas de la fuerza bruta `(n−k+1)·k` | Operaciones de la ventana | Fuerza bruta | Ventana |
|----------|---|-------------------------------------|----------------------------|--------------|---------|
| 100.000 | 7 | 699.958 | 199.993 | 0,754 ms | 0,196 ms |
| 100.000 | 1.000 | 99.001.000 | 199.000 | 83,1 ms | 0,210 ms |
| 100.000 | 10.000 | 900.010.000 | 190.000 | 753,4 ms | 0,182 ms |
| 1.000.000 | 1.000 | 999.001.000 | 1.999.000 | 890,5 ms | 2,007 ms |

La técnica de ventana deslizante mantiene un tiempo de ejecución que no depende directamente del tamaño de `k`. Además, cuando `n` aumenta diez veces, su tiempo también crece aproximadamente diez veces.

La alternativa de fuerza bruta, por el contrario, requiere un trabajo proporcional a `n·k`, porque vuelve a sumar todos los valores de cada bloque.

### Combo de regalo: comparación de las dos estrategias

Comando utilizado: `node src/tiempos.js`

Esta prueba analiza en qué tamaño de catálogo resulta conveniente utilizar `Map` para encontrar dos productos cuyo precio combinado alcance el valor buscado. Se considera el peor escenario, es decir, cuando no existe una solución.

| Productos `m` | Parejas revisadas por fuerza bruta | Fuerza bruta | Con `Map` | Alternativa más rápida |
|---------------|-----------------------------------|--------------|-----------|-------------------------|
| **8 (catálogo real)** | 28 | 0,12 µs | 0,26 µs | **Fuerza bruta** |
| 50 | 1.225 | 1,59 µs | 1,34 µs | Map |
| 200 | 19.900 | 33,3 µs | 10,1 µs | Map |
| 1.000 | 499.500 | 501,9 µs | 33,6 µs | Map |
| 5.000 | 12.497.500 | 13.767,8 µs | 378,7 µs | Map |

Para un catálogo pequeño, como el de Café Origen, construir y consultar un `Map` puede costar más que realizar directamente las 28 comparaciones necesarias.

Esto demuestra que Big O describe el comportamiento del crecimiento, pero no determina automáticamente cuál implementación es más rápida con cantidades pequeñas de datos.

Con los ocho productos actuales, ambas alternativas tardan menos de un microsegundo. La solución con `Map` se conserva como una alternativa preparada para catálogos de mayor tamaño.

## Comparación entre las versiones v0.1, v0.2 y v1.0

Se midió el tiempo requerido para realizar los cálculos del reporte, sin incluir la impresión en consola. Las tres versiones utilizaron los mismos conjuntos de datos.

Comando utilizado: `node src/compararVersiones.js`

- **v0.1:** contiene las cuatro secciones desarrolladas durante el Día 1: resumen general, ciudades, productos y top 3, además de los dos resúmenes correspondientes a un día.

- **v0.2:** conserva las funcionalidades de v0.1 e incorpora el análisis de clientes recurrentes con la implementación original, que fue rechazada por el marketplace debido a su rendimiento.

- **v1.0:** corresponde al reporte final. Incluye las nueve secciones y las funciones que fueron optimizadas durante el Día 3.

| n | v0.1 | v0.2 | **v1.0** | v0.2 ÷ v1.0 | ¿v1.0 tarda menos de 1 s? |
|---|------|------|----------|-------------|---------------------------|
| 10.000 | 3,64 ms | 357,3 ms | **8,47 ms** | ×42 | Sí |
| 100.000 | 41,7 ms | **38,8 s** | **122,4 ms** | ×317 | Sí |
| 1.000.000 | 570,3 ms | No se ejecuta (proyección: 65 a 98 min) | **1,4 s** | — | No (1,4 s) |

### Tiempo de ejecución del comando completo

También se midió la ejecución de `node src/reporte.js n`, considerando el inicio de Node.js, la generación de los datos, los cálculos y la impresión del resultado. Los valores corresponden a la mediana de tres ejecuciones.

| Comando | Tiempo total | ¿Menos de 5 s? |
|---------|--------------|----------------|
| `node src/reporte.js 10000` | 102,3 ms | Sí |
| `node src/reporte.js 100000` | **265,6 ms** | Sí |
| `node src/reporte.js 1000000` | 2,3 s | Sí |

### Interpretación de la comparación

- La v1.0 realiza más operaciones que la v0.1 porque genera nueve secciones en lugar de cuatro. Por eso, con 100.000 ventas tarda aproximadamente tres veces más en calcular el reporte (122 ms frente a 42 ms). A pesar de ello, conserva un crecimiento lineal.

- La versión v0.2 fue la que se presentó inicialmente al marketplace. Al procesar 100.000 ventas, la v1.0 consigue reducir el tiempo aproximadamente 300 veces: pasa de 38,8 segundos a 122 ms. Si se toma como referencia la medición de 59,0 segundos del Día 2, la diferencia llega a unas 480 veces.

- Con 1.000.000 de ventas, el cálculo de la v1.0 requiere 1,4 segundos. Por lo tanto, cumple ampliamente el requisito establecido para 100.000 registros, pero todavía no alcanza el objetivo de menos de un segundo cuando se procesa un millón. En caso de necesitar esa mejora, existen alternativas descritas en [Siguientes pasos](#siguientes-pasos).

## Proyecciones de rendimiento

Se estimó el tiempo de procesamiento para un conjunto de 1.000.000 de ventas. Las proyecciones se calcularon a partir de las mediciones previas y después se contrastaron ejecutando las funciones con un millón de registros reales.

| Reporte o función | Tiempo proyectado con 1.000.000 | Tiempo medido con 1.000.000 | Método de proyección |
|-------------------|---------------------------------|------------------------------|----------------------|
| **Reporte completo v1.0** | 1,22 s | **1,4 s** (×1,14) | 122,4 ms con 100.000 × 10 |
| Reporte completo v1.0 | 0,85 s | 1,4 s (×1,7) | 8,47 ms con 10.000 × 100 (estimación inferior a la real; ver nota) |
| Reporte del Día 1 (v0.1) | 0,32 s | 0,42 s (×1,30) | Día 2, 10.000 × 100 |
| **Clientes recurrentes, versión original** | **65 a 98 min** | No se ejecuta | Modelo cuadrático basado en las dos mediciones con 100.000 ventas (38,8 s y 59,0 s) × 100 |
| Clientes recurrentes con `Map` | 63 ms | 271 ms (×4,3) | 0,631 ms con 10.000 × 100 |

### Comprobación de las proyecciones por función

La siguiente tabla compara la estimación obtenida al multiplicar por 100 el tiempo registrado con 10.000 ventas frente al tiempo medido realmente con 1.000.000 de registros.

Comando utilizado: `node src/tiempos.js`

| Función | Proyección (ms) | Medición real (ms) | Real ÷ proyección |
|---------|-----------------|--------------------|-------------------|
| `totalVendido` | 13,7 | 7,7 | ×0,57 |
| `ventaMayor` | 17,9 | 8,6 | ×0,48 |
| `ticketPromedio` | 15,5 | 6,6 | ×0,43 |
| `ventasPorCiudad` | 45,6 | 25,5 | ×0,56 |
| `totalVendidoM` | 24,1 | 24,8 | ×1,03 |
| `unidadesVendidasM` | 25,2 | 19,0 | ×0,75 |
| `ventasPorCiudadM` | 51,3 | 43,8 | ×0,85 |
| `totalPorCiudad` | 329,8 | 220,5 | ×0,67 |
| `unidadesPorProducto` | 51,5 | 36,0 | ×0,70 |
| `topProductosPorValor` | 53,4 | 47,3 | ×0,89 |
| `ventasDelDia` | 10,3 | 12,9 | ×1,25 |
| `resumenGeneral` | 54,9 | 69,2 | ×1,26 |
| `totalCiudadCadena` | 69,9 | 491,1 | **×7,03** |
| `totalCiudadUnaPasada` | 34,5 | 31,1 | ×0,90 |
| `clientesRecurrentesSet` | 69,9 | 351,9 | **×5,03** |
| `comprasPorCliente` | 60,1 | 288,6 | **×4,80** |
| `clientesRecurrentesMap` | 63,1 | 271,2 | **×4,30** |
| `productoEstrellaPorCiudad` | 234,8 | 218,9 | ×0,93 |
| `primerClienteUnico` | 61,0 | 273,9 | **×4,49** |
| `totalesPorDia` | 59,1 | 55,5 | ×0,94 |

`unidadesVendidas` no se incluye en esta comparación. Su medición con 10.000 ventas fue de apenas 0,02 ms, un valor demasiado pequeño para obtener una proyección confiable.

### Interpretación de los resultados

En 15 de las 20 funciones, las proyecciones lineales presentan diferencias que van desde ×0,43 hasta ×1,26 respecto a los resultados reales.

Las principales excepciones corresponden a las funciones que utilizan estructuras de almacenamiento grandes, como los `Map` y `Set` de clientes, cuyos resultados se ubican entre ×4 y ×5. También sobresale `totalCiudadCadena`, con una diferencia de ×7.

Esto indica que el costo por venta aumenta cuando crece la cantidad de información almacenada en memoria.

Además, las pruebas con 10.000 ventas producen tiempos de fracciones de milisegundo, por lo que están sujetas a variaciones importantes. Las proyecciones deben interpretarse como estimaciones de orden de magnitud, no como valores exactos. Para obtener resultados más cercanos a la realidad, conviene proyectar desde un volumen de datos mayor, como 100.000 ventas.

### Revisión de una hipótesis del Día 2

Durante el Día 2 se obtuvo una medición de 59,0 segundos para `clientesRecurrentes` con 100.000 ventas. El costo por comparación fue de aproximadamente 11,8 ns, frente a los 6,8 ns registrados con 16.000 ventas.

A partir de esa diferencia se planteó la posibilidad de que, al aumentar el volumen de datos, las estructuras dejaran de caber en la memoria rápida del procesador.

Sin embargo, en el Día 3 la misma prueba registró 38,8 segundos, equivalentes a unos 7,8 ns por comparación. Este resultado es mucho más cercano al obtenido con conjuntos pequeños.

Como las dos mediciones presentan una diferencia aproximada del 50 %, no es posible confirmar la hipótesis inicial. Es más probable que el resultado de 59 segundos estuviera afectado por variaciones del entorno de ejecución, aunque esta causa tampoco fue investigada.

Por ese motivo, la proyección para un millón de ventas se presenta como un intervalo de **65 a 98 minutos**, en lugar de considerar únicamente los 98 minutos como un mínimo razonable, tal como se había planteado en la v0.2.

La conclusión principal permanece: la implementación original de esta función no es adecuada para procesar grandes cantidades de registros.

## Evaluación de riesgos

Las funciones se organizan a continuación desde la que representa mayor riesgo hasta la que tiene menor impacto potencial cuando aumenta el volumen de ventas.

También se incluyen implementaciones anteriores que ya no participan en el reporte final, pero que siguen disponibles en el código y podrían utilizarse nuevamente.

### Criterios de clasificación

Para establecer el orden se tuvieron en cuenta tres factores:

1. **Crecimiento del tiempo de ejecución:** se considera la complejidad en el peor caso. Las funciones con crecimiento superior al lineal representan un riesgo mayor que las lineales.

2. **Consumo de memoria:** se evalúa si la memoria adicional aumenta con `n`. Debido a que el servidor del marketplace tiene recursos limitados, una función O(n) en espacio representa mayor presión que una O(c), O(p) u O(1).

3. **Tiempo medido con 1.000.000 de ventas:** se utiliza como criterio adicional para diferenciar funciones que pertenecen a un mismo nivel de complejidad.

| # | Función | Tiempo | Espacio | Resultado con 1.000.000 de ventas | ¿Se utiliza en v1.0? | Observación |
|---|---------|--------|---------|-----------------------------------|----------------------|-------------|
| 1 | **`clientesRecurrentes`** (original) | O(n²) (O(n³) en el peor caso) | O(k) | ≈ 65 a 98 min | **No** (fue reemplazada) | Es la única función superlineal con un impacto significativo. Se conserva como referencia. |
| 2 | `comboRegaloBruta` | O(m²) | O(1) | — | No | Su crecimiento afecta al catálogo. Con ocho productos no representa un problema, pero puede serlo con miles. |
| 3 | `mejorSemanaBruta` | O(n·k) | O(1) | 890,5 ms (k = 1.000) | No | Puede alcanzar comportamiento cuadrático cuando `k` aumenta junto con `n`. |
| 4 | `totalCiudadCadena` | O(n) | O(n) | 491,1 ms · +115 MB | No | Es la implementación lineal con mayor costo y consumo adicional de memoria. |
| 5 | `clientesRecurrentesSet` | O(n) | O(k) | 351,9 ms · ≈ 20 MB | No | Utiliza dos conjuntos; la implementación seleccionada para el motor es la basada en `Map`. |
| 6 | `comprasPorCliente` / `clientesRecurrentesMap` | O(n) | O(k) | 288,6 / 271,2 ms · ≈ 14 MB | **Sí** | Mantiene una entrada por cliente diferente. Su almacenamiento crece con los datos y representa una de las partes más lentas del reporte. |
| 7 | `primerClienteUnico` | O(n) | O(k) | 273,9 ms | **Sí** | Genera un segundo `Map` de clientes, aunque el reporte ya dispone de otro. |
| 8 | `resumenGeneral` | O(n) | O(n) | 69,2 ms | **Sí** | Realiza cinco recorridos y crea un arreglo adicional para contar las ventas válidas. |
| 9 | `ventasPorCiudadM` | O(n) | O(n) | 43,8 ms | No | Utiliza dos arreglos intermedios. |
| 10 | `totalVendidoM`, `unidadesVendidasM` | O(n) | O(n) | 24,8 / 19,0 ms | No | Cada implementación genera un arreglo adicional de tamaño `n`. |
| 11 | `ventasDelDia` | O(n) | O(d) | 12,9 ms | **Sí** (2 veces) | El arreglo adicional contiene únicamente las ventas de una fecha. |
| 12 | `totalPorCiudad` | O(n) | O(c) | 220,5 ms | **Sí** | Su consumo de memoria es limitado, pero el procesamiento de `nombreCiudad` en cada venta aumenta el tiempo. |
| 13 | `productoEstrellaPorCiudad` | O(n) | O(c·p) | 218,9 ms | **Sí** | También ejecuta `nombreCiudad` para cada registro. |
| 14 | `totalesPorDia` | O(n + D) | O(D) | 55,5 ms | **Sí** | `D` representa la cantidad de días del periodo, que corresponde a 30 en septiembre. |
| 15 | `topProductosPorValor`, `unidadesPorProducto` | O(n + p log p), O(n) | O(p) | 47,3 / 36,0 ms | **Sí** | El ordenamiento se aplica sobre los productos y no sobre todas las ventas. |
| 16 | `totalCiudadUnaPasada`, `ventasPorCiudad`, `ventaMayor`, `ticketPromedio`, `totalVendido`, `unidadesVendidas` | O(n) | O(1) | 4 a 31 ms | Sí (`ventaMayor`, `ticketPromedio`, etc., dentro de `resumenGeneral`) | Son implementaciones que utilizan un recorrido sencillo. |
| 17 | `mejorSemana`, `parMasCercano`, `comboRegalo`, `valorVenta`, `esVentaValida`, `normalizarTexto`, `nombreCiudad`, `primeraVenta` | O(n) sobre días / O(m log m) / O(m) / O(1) | O(1) a O(m) | No crecen con las ventas | Sí | Su comportamiento depende de los días o del catálogo, no de la cantidad de registros de ventas. |

`generarVentas` no se incluye en esta clasificación porque es una herramienta para preparar datos de prueba y no forma parte de los reportes del motor.

## Plan de optimización: resultados y mejoras futuras

### Revisión del plan definido en la v0.2

Durante el desarrollo de la v0.2 se detectaron dos operaciones repetitivas dentro de `clientesRecurrentes`:

1. Para cada venta se volvían a buscar las demás compras realizadas por el mismo cliente, generando `n(n−1)/2` comparaciones.
2. En cada pareja encontrada se volvía a recorrer el arreglo `recurrentes` mediante `includes`.

Como alternativa se propuso construir un diccionario de clientes y registrar las compras mediante un único recorrido de las ventas. Esta solución se implementó durante el MiniReto 9.

| Aspecto | Objetivo planteado en v0.2 | Resultado obtenido en v1.0 |
|---------|----------------------------|----------------------------|
| Trabajo | Reducir `n(n−1)/2` comparaciones a aproximadamente `n` consultas. | Cumplido: el número de operaciones disminuye unas 50.000 veces con 100.000 ventas (`n(n−1)/2 ÷ n`). |
| Tiempo | Pasar de O(n²) a O(n). | Cumplido: con 100.000 ventas se pasó de 38,8–59,0 s a aproximadamente 11 ms. |
| Memoria | Cambiar O(k_r) por O(clientes distintos). | Cumplido: el consumo estimado es de 14 MB con `Map` y 20 MB con `Set` para 1.000.000 de ventas. |
| Orden de salida | Conservar el orden de la primera aparición de cada cliente. | Cumplido con la versión `Map`, cuyo resultado se comprobó frente a la implementación original. |

Aunque el número de operaciones se redujo aproximadamente 50.000 veces, el tiempo de ejecución mejoró entre 3.200 y 5.600 veces. Esto sucede porque una consulta a `Map` tiene un costo mayor que una comparación sencilla: aproximadamente 100 ns frente a 7 ns.

Por lo tanto, reducir la cantidad de operaciones no significa necesariamente obtener una reducción idéntica en el tiempo de ejecución.

Todas las condiciones de aceptación fueron verificadas: la nueva implementación produce los mismos resultados que la original con los datos del Día 1 y con 5.000 ventas generadas. Además, se realizaron pruebas desde 1.000 hasta 1.000.000 de registros y se estimó el consumo de memoria con el conjunto de mayor tamaño.

### Siguientes pasos

Las siguientes oportunidades de mejora no son necesarias para cumplir el requisito de procesar 100.000 ventas. Se identificaron a partir de los resultados de las pruebas y se ordenan según su posible impacto:

1. **Compartir el `Map` de clientes:** actualmente el reporte construye dos estructuras `Map`, una dentro de `comprasPorCliente` y otra en `primerClienteUnico`. Reutilizar la primera en la segunda función permitiría evitar un recorrido adicional y ahorrar aproximadamente 14 MB cuando se procesan 1.000.000 de ventas.

2. **Reducir las llamadas a `nombreCiudad`:** esta función cuesta alrededor de 150 ns por llamada y se ejecuta una vez por venta en `totalPorCiudad` y `productoEstrellaPorCiudad`. Cada una tarda aproximadamente 220 ms con 1.000.000 de registros. Como solo existen cuatro ciudades, almacenar los nombres ya normalizados permitiría eliminar gran parte de ese trabajo repetido.

3. **Optimizar `resumenGeneral`:** en lugar de utilizar `filter` para contar las ventas válidas, se podría incrementar un contador durante el recorrido. Así se evitaría crear un arreglo adicional de tamaño `n`.

4. **Combinar recorridos:** actualmente el reporte revisa las ventas unas 16 veces, incluyendo los cinco recorridos que realiza `resumenGeneral`. Unificar algunos de estos recorridos podría reducir el tiempo de cálculo de 1,4 segundos con un millón de registros. Para 100.000 ventas, esta mejora no es necesaria.

5. **Retirar implementaciones antiguas:** cuando ya no sean necesarias para realizar comparaciones, se podrían eliminar del motor las funciones de referencia como `clientesRecurrentes` original, `totalCiudadCadena` y las implementaciones identificadas como «Bruta».

## Limitaciones del análisis

Los resultados deben interpretarse teniendo presentes las siguientes condiciones:

- **Equipo de pruebas:** las mediciones se realizaron en un único contenedor Linux con 1 CPU. Por eso, los tiempos absolutos pueden cambiar al ejecutar el proyecto en otro computador o en el servidor del marketplace.

- **Variación entre ejecuciones:** se observaron diferencias de hasta aproximadamente el 50 %. Un ejemplo es la medición de 38,8 s frente a 59,0 s para la función original con 100.000 ventas. Las proporciones son más confiables que los tiempos absolutos, especialmente cuando las mediciones duran décimas de milisegundo.

- **Datos generados:** las pruebas utilizaron registros aleatorios, con clientes que compran unas tres veces en promedio y fechas distribuidas de manera uniforme durante 30 días. Los registros reales podrían presentar una distribución distinta, como sucede con un cliente institucional que realiza miles de compras.

- **Versión original con un millón de ventas:** no se ejecutó la función original de clientes recurrentes con este volumen. El tiempo correspondiente es una proyección y no una medición directa.

- **Estimaciones de memoria:** los valores se calcularon mediante diferencias en el montón de memoria de V8 después de una recolección manual de basura o a partir de la memoria máxima utilizada por el proceso.

- **Hipótesis técnicas:** las explicaciones relacionadas con la memoria rápida del procesador y la recolección de basura son interpretaciones posibles de los resultados, no conclusiones verificadas mediante herramientas especializadas.

- **Registros con cantidad igual a cero:** las funciones del motor consideran cada registro como una aparición, incluso aquellos con `cantidad = 0`, en los análisis de frecuencias de clientes recurrentes, producto estrella y cliente único. Esta regla de negocio está pendiente de confirmación con la gerente y no modifica las conclusiones de rendimiento.

## Cómo reproducir las pruebas

Para volver a ejecutar las validaciones y mediciones descritas en este informe, utiliza los siguientes comandos desde la carpeta principal del proyecto:

```bash
node src/pruebasDia3.js        # Ejecuta las pruebas de las funciones nuevas (58 pruebas, menos de 1 s)
node src/medir.js              # Cuenta las operaciones por función (Día 2)
node src/medirRecurrentes.js   # Mide la versión original de clientesRecurrentes (Día 2, ≈ 1,5 min)
node src/comparar.js           # Compara la cadena de métodos con un recorrido único
node src/medirOptimizacion.js  # Compara la versión original, Set y Map en tiempo y memoria
node src/medirVentana.js       # Evalúa la ventana deslizante y los dos punteros
node src/tiempos.js            # Mide las funciones con 10.000 y 1.000.000 de ventas
node src/compararVersiones.js  # Contrasta v0.1, v0.2 y v1.0 (≈ 1,5 min)
node src/reporte.js 100000     # Ejecuta el reporte final con 100.000 ventas
```

El desarrollo de cada decisión, las estimaciones realizadas antes de las pruebas y las trazas utilizadas durante el proceso están registradas en [`bitacora.md`](bitacora.md).