const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { args: ['--no-sandbox'] }
});

client.on('qr', qr => {
  qrcode.generate(qr, {small: true});
  console.log("QR CODE UPAR HAI - SCAN KARO");
});

client.on('ready', () => console.log('Bot Ready Hai!'));

client.on('message', async msg => {
  if(msg.from.endsWith('@g.us')) return; // Group ignore
  if(msg.fromMe) return;

  console.log(`Msg: ${msg.body}`);
  
  // Gemini ko bhej rahe hain
  const reply = await getGemini(msg.body);
  if(reply) msg.reply(reply);
});

async function getGemini(text) {
  try {
    const key = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`;
    const res = await axios.post(url, {
      contents: [{ parts: [{ text: text }] }]
    });
    return res.data.candidates[0].content.parts[0].text;
  } catch(e){ console.log(e.message); }
}

client.initialize();
