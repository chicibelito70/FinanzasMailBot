const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const TOKEN_PATH = path.join(__dirname, 'token.json');
const CREDENTIALS_PATH = path.join(__dirname, 'credentials.json');

async function getSheetsClient() {
  const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));
  const { client_secret, client_id, redirect_uris } = credentials.installed;

  const oAuth2Client = new google.auth.OAuth2(
    client_id, client_secret, redirect_uris[0]
  );

  oAuth2Client.setCredentials(JSON.parse(fs.readFileSync(TOKEN_PATH)));

  return google.sheets({ version: 'v4', auth: oAuth2Client });
}

async function appendRow(sheetId, row) {
  const sheets = await getSheetsClient();

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'A:E', // 5 columnas: Fecha, Asunto, Resumen, Monto, Tipo
    valueInputOption: 'RAW',
    requestBody: {
      values: [row],
    },
  });
}

module.exports = { appendRow };
