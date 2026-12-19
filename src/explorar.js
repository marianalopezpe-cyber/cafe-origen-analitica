const {
    valorVenta,
    totalVendido,
    unidadesVendidas
} = require("./analitica");


const ventas = require("./datos");

// 1. Cantidad de registros
console.log("Cantidad de ventas:");
console.log(ventas.length);

// 2. Primer registro
console.log("Primer registro:");
console.log(ventas[0]);

// 3. Último registro
console.log("Último registro:");
console.log(ventas[ventas.length - 1]);

// 4. Producto del registro en la posición 4
console.log("Producto en la posición 4:");
console.log(ventas[4].producto);

// 5. Tabla completa
console.log("Historial completo de ventas:");
console.table(ventas);

console.log("Valor de la primera venta:");
console.log(valorVenta(ventas[0]));

console.log("Total vendido:");
console.log(totalVendido(ventas));

console.log("Unidades vendidas:");
console.log(unidadesVendidas(ventas));


const { ventas } = require("./datos");

console.log("=== Exploración de ventas ===");
console.log("\nTabla completa:");
