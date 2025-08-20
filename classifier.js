function classifyEmail(text) {
  const t = text.toLowerCase();

  // Detectar monto en formato RD$ o USD
  const montoMatch = text.match(/(\$|rd\$|usd)\s?[\d,]+(\.\d{1,2})?/i);
  const monto = montoMatch ? montoMatch[0] : 'N/A';

  let tipo = 'desconocido';

  if (
    t.includes('depósito') ||
    t.includes('credited') ||
    t.includes('recibiste') ||
    t.includes('transferencia recibida')
  ) {
    tipo = 'ingreso';
  } else if (
    t.includes('compra') ||
    t.includes('pagaste') ||
    t.includes('purchase') ||
    t.includes('se descontó') ||
    t.includes('payment')
  ) {
    tipo = 'gasto';
  } else if (
    t.includes('retiro') ||
    t.includes('withdrawal') ||
    t.includes('atm') ||
    t.includes('cajero automático')
  ) {
    tipo = 'retiro';
  } else if (t.includes('saldo') || t.includes('estado de cuenta')) {
    tipo = 'reporte';
  }

  return { tipo, monto };
}

module.exports = { classifyEmail };
