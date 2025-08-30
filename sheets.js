const { google } = require('googleapis');
const fs = require('fs');

async function writeToSheet(auth, values) {
  const sheets = google.sheets({ version: 'v4', auth });
  const spreadsheetId = '1jnUV_JrxChmSEpjicb5VYSuqBo2DJYEk2xL69pMopvk';

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'RegistrosDiarios',
    valueInputOption: 'RAW',
    resource: {
      values: [values],
    },
  });

  console.log('✅ Datos guardados en Google Sheets:', values);
}



module.exports = writeToSheet;
