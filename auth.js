const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');
const readline = require('readline');

const spreadsheetId = '1jnUV_JrxChmSEpjicb5VYSuqBo2DJYEk2xL69pMopvk';

async function getAccessToken(oAuth2Client) {
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/gmail.readonly'
    ],
  });

  console.log('👉 Autoriza esta aplicación visitando esta URL:');
  console.log(authUrl);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question('📥 Ingresa el código de autorización aquí: ', (code) => {
    rl.close();
    oAuth2Client.getToken(code, (err, token) => {
      if (err) return console.error('❌ Error al obtener el token:', err);
      oAuth2Client.setCredentials(token);

      const tokenPath = path.join(__dirname, 'token.json');
      fs.writeFileSync(tokenPath, JSON.stringify(token));
      console.log('✅ Token guardado en', tokenPath);
    });
  });
}

async function authorize() {
  const credentials = JSON.parse(fs.readFileSync(path.join(__dirname, 'credentials.json')));
  const { client_secret, client_id, redirect_uris } = credentials.installed;

  const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

  await getAccessToken(oAuth2Client);
}

authorize();
