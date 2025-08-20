function classifyEmail(text) {
  let type = 'Otro';
  let amount = 0;

  if (text.includes('compra') || text.includes('gasto')) {
    type = 'Gasto';
  } else if (text.includes('depósito') || text.includes('ingreso')) {
    type = 'Ingreso';
  }

  // Buscar número en el texto
  const match = text.match(/([0-9]+[.,]?[0-9]*)/);
  if (match) amount = parseFloat(match[0].replace(',', ''));

  return {
    type,
    description: text.substring(0, 50), // solo un resumen
    amount
  };
}

module.exports = classifyEmail;
