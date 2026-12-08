require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');

const HUBS = [
  { name: 'Anand Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Nadiad Hub', city: 'Nadiad', pincode: '387001', isOperational: false },
];

async function migrateCollection(db, oldName, newName) {
  const collections = await db.listCollections({ name: oldName }).toArray();
  if (collections.length === 0) return 0;

  const docs = await db.collection(oldName).find().toArray();
  if (docs.length === 0) return 0;

  let migrated = 0;
  for (const doc of docs) {
    const res = await db.collection(newName).updateOne(
      { _id: doc._id },
      { $setOnInsert: doc },
      { upsert: true }
    );
    if (res.upsertedCount > 0) migrated += 1;
  }
  return migrated;
}

async function runSeed() {
  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection.db;

  const mCust = await migrateCollection(db, 'customers', 'Customer');
  const mHub = await migrateCollection(db, 'hubs', 'Hub');
  const mParcel = await migrateCollection(db, 'parcels', 'Parcel');

  if (mCust || mHub || mParcel) {
    console.log(`Migrated records -> Customer: ${mCust}, Hub: ${mHub}, Parcel: ${mParcel}`);
  }

  for (const hub of HUBS) {
    await Hub.updateOne(
      { name: hub.name, pincode: hub.pincode },
      { $setOnInsert: hub },
      { upsert: true }
    );
  }

  const totalHubs = await Hub.countDocuments();
  console.log(`Seed complete. Total hubs in 'Hub' collection: ${totalHubs}`);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
