const { google } = require('googleapis');
const { authorize } = require('./auth');
const { classifyEmail } = require('./classifier');
const { appendRow } = require('./sheets');

const SHEET_ID = "AQUI_TU_ID_DE_HOJA"; // Copia el ID de tu Google Sheet

(async () => {
  const auth = await authorize();
  const gmail = google.gmail({ version: 'v1', auth });

  // Buscar últimos 10 correos financieros
  const res = await gmail.users.messages.list({
    userId: 'me',
    maxResults: 10,
    q: 'from:(@bhd.com.do OR @popularenlinea.com OR @scotiabank.com OR "estado de cuenta" OR "depósito" OR "compra")'
  });

  const messages = res.data.messages || [];

  for (let msg of messages) {
    const full = await gmail.users.messages.get({
      userId: 'me',
      id: msg.id,
    });

    const headers = full.data.payload.headers;
    const subject = headers.find(h => h.name === 'Subject')?.value || 'Sin asunto';
    const snippet = full.data.snippet;
    const date = headers.find(h => h.name === 'Date')?.value || new Date().toISOString();

    const { tipo, monto } = classifyEmail(subject + ' ' + snippet);

    const row = [date, subject, snippet, monto, tipo];
    await appendRow(SHEET_ID, row);

    console.log("✅ Guardado en Sheets:", row);
  }

  console.log("📊 Todos los correos se guardaron en Google Sheets.");
})();
