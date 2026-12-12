require('dotenv').config();
const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
client.on('serverHeartbeatFailed', (ev) =>
  console.log('FAILED:', ev.connectionId, '->', ev.failure && ev.failure.message)
);

client.connect()
  .then(() => { console.log('CONNECTED'); return client.close(); })
  .catch((e) => console.log('ERROR:', e.name))
  .finally(() => setTimeout(() => process.exit(), 500));