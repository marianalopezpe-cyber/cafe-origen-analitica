const ventas = [
  { id: 1, fecha: "2026-09-01", cliente: "C01", producto: "Origen Huila 500 g", ciudad: "Medellín", cantidad: 2, precio: 42000 },
  { id: 2, fecha: "2026-09-01", cliente: "C02", producto: "Origen Nariño 250 g", ciudad: "Bogotá", cantidad: 1, precio: 26000 },
  { id: 3, fecha: "2026-09-02", cliente: "C03", producto: "Prensa francesa", ciudad: "Cali", cantidad: 1, precio: 95000 },
  { id: 4, fecha: "2026-09-02", cliente: "C01", producto: "Origen Huila 500 g", ciudad: "Medellín", cantidad: 1, precio: 42000 },
  { id: 5, fecha: "2026-09-03", cliente: "C04", producto: "Origen Sierra 500 g", ciudad: "medellín", cantidad: 3, precio: 45000 },
  { id: 6, fecha: "2026-09-03", cliente: "C05", producto: "Origen Nariño 250 g", ciudad: "Bogotá", cantidad: 2, precio: 26000 },
  { id: 7, fecha: "2026-09-04", cliente: "C02", producto: "Molino manual", ciudad: "Bogotá", cantidad: 1, precio: 120000 },
  { id: 8, fecha: "2026-09-04", cliente: "C06", producto: "Origen Huila 500 g", ciudad: "Cali", cantidad: 0, precio: 42000 },
  { id: 9, fecha: "2026-09-05", cliente: "C03", producto: "Origen Sierra 500 g", ciudad: "Cali", cantidad: 2, precio: 45000 },
  { id: 10, fecha: "2026-09-05", cliente: "C07", producto: "Origen Huila 500 g", ciudad: "Pereira", cantidad: 4, precio: 42000 },
  { id: 11, fecha: "2026-09-06", cliente: "C01", producto: "Prensa francesa", ciudad: "Medellín", cantidad: 1, precio: 95000 },
  { id: 12, fecha: "2026-09-06", cliente: "C08", producto: "Origen Nariño 250 g", ciudad: "Bogotá", cantidad: 3, precio: 26000 },
];

const valorVenta = (venta) => venta.cantidad * venta.precio;

function totalVendido(ventas) {
    let totalV = 0
    
    for (let value of ventas){
       totalV +=  valorVenta(value)
    }
    return totalV


}
function unidadesVendidas(ventas) {
let totalcantidadv = 0
for (let value of ventas){
    totalcantidadv +=  value.cantidad
} return totalcantidadv
}

// Devuelve el registro completo, no solo el valor
function ventaMayor(ventas) {
    let ventaM = null
    for(const brian of ventas){
        if(ventaM === null || valorVenta(brian)>valorVenta(ventaM)){
            ventaM = brian
        }
    } return ventaM
    
}


// Total ÷ cantidad de ventas válidas (cantidad > 0)
function ticketPromedio(ventas) {
  return Math.floor(totalVendido(ventas)/ unidadesVendidas(ventas));
}

// Ignora mayúsculas y espacios sobrantes
function ventasPorCiudad(ventas) {

    let resultado = {};

    for (let i = 0; i < ventas.length; i++) {

        let ciudad = ventas[i].ciudad.trim().toLowerCase();
        let valor = ventas[i].cantidad;

        if (resultado[ciudad]) {
            resultado[ciudad] += valor;
        } else {
            resultado[ciudad] = valor;
        }
    }

    console.log(resultado);
    return resultado;
}
function ventasPorCiudadMed(ventas,ciudad = "Medellín"){
    let total = 0
    let ventasMed = new Map ()

    for (let i = 0; i < ventas.length; i++) {
    if (ciudad == ventas[i].ciudad){
        //valorVenta(ventas)+total=total;
        // ventasMed.set(ciudad,ventas.cantidad * ventas.precio)
        
    } 
    return total
    }


}

console.log(ventasPorCiudadMed(ventas))


