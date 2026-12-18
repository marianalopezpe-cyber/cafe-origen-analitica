
# Café Origen - Analítica de ventas

## Descripción del proyecto

Proyecto de exploración y análisis de una muestra del historial
de ventas de Café Origen.

El objetivo inicial es representar los datos mediante un
arreglo de objetos en JavaScript, identificar su estructura
y detectar posibles problemas de calidad.

## Diccionario de datos

| Propiedad | Tipo de dato | Significado |
|---|---|---|
| id | Number | Identificador único de cada venta. |
| fecha | String | Fecha en que se registró la venta. |
| cliente | String | Código identificador del cliente. |
| producto | String | Nombre del producto vendido. |
| ciudad | String | Ciudad asociada a la venta. |
| cantidad | Number | Unidades registradas en la venta. |
| precio | Number | Precio registrado para el producto. |

## Casos borde detectados

### 1. Inconsistencia en el nombre de la ciudad

Se encontró el valor "medellín" en minúscula,
mientras que los demás registros utilizan "Medellín".

**Decisión:** conservar el dato original durante la
exploración. Posteriormente se normalizarán los nombres
de las ciudades.

### 2. Cantidad igual a cero

El registro con id 8 tiene una cantidad de cero unidades.

**Decisión:** conservar el registro y marcarlo para
validación. No se eliminará automáticamente porque
primero debemos conocer el motivo del valor.

### 3. Códigos de clientes repetidos

Los códigos C01, C02 y C03 aparecen en diferentes
registros de ventas.

**Decisión:** conservar los registros porque un mismo
cliente puede realizar varias compras. El código del
cliente no representa una venta individual.

## Observaciones

Se identificaron 12 registros de ventas.

La información original se conserva sin modificaciones
para permitir una futura etapa de limpieza y análisis.
