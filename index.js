const fs = require('fs');
const { google } = require('googleapis');
const classifyEmail = require('./classify');
const writeToSheet = require('./sheets');
const readline = require('readline');

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/spreadsheets'
];
const TOKEN_PATH = 'token.json';

fs.readFile('credentials.json', (err, content) => {
  if (err) return console.error('Error loading client secret file:', err);
  authorize(JSON.parse(content), listMessages);
});

function authorize(credentials, callback) {
  const { client_secret, client_id, redirect_uris } = credentials.installed;
  const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

  fs.readFile(TOKEN_PATH, (err, token) => {
    if (err) return getNewToken(oAuth2Client, callback);
    oAuth2Client.setCredentials(JSON.parse(token));
    callback(oAuth2Client);
  });
}

function getNewToken(oAuth2Client, callback) {
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
  });
  console.log('Autoriza esta app visitando esta URL:', authUrl);

  // Solicita el código en la terminal
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  rl.question('Introduce el código de autorización aquí: ', (code) => {
    rl.close();
    oAuth2Client.getToken(code, (err, token) => {
      if (err) return console.error('Error recuperando el token', err);
      oAuth2Client.setCredentials(token);
      // Guarda el token para futuras ejecuciones
      fs.writeFile(TOKEN_PATH, JSON.stringify(token), (err) => {
        if (err) return console.error(err);
        console.log('Token almacenado en', TOKEN_PATH);
      });
      callback(oAuth2Client);
    });
  });
}

async function listMessages(auth) {
  const gmail = google.gmail({ version: 'v1', auth });
  const res = await gmail.users.messages.list({
    userId: 'me',
    maxResults: 5, // ejemplo: últimos 5 correos
  });

  const messages = res.data.messages || [];
  for (let msg of messages) {
    const email = await gmail.users.messages.get({
      userId: 'me',
      id: msg.id,
    });

    const snippet = email.data.snippet;
    const classification = classifyEmail(snippet);

    // Guardamos en Sheets
    await writeToSheet(auth, [
      new Date().toLocaleString(),
      classification.type,
      classification.description,
      classification.amount
    ]);
  }
}
