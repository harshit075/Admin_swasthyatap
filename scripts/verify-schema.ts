import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { connectToDatabase } from '../src/lib/db/mongoose';
import mongoose from 'mongoose';

// Register all TS Mongoose models
import '../src/lib/db/models/Citizen';
import '../src/lib/db/models/Hospital';
import '../src/lib/db/models/Phc';
import '../src/lib/db/models/BloodBank';
import '../src/lib/db/models/Order';
import '../src/lib/db/models/HealthReport';
import '../src/lib/db/models/NfcCard';
import '../src/lib/db/models/BloodRequest';

async function verifySchema() {
  console.log('🔍 Checking MongoDB Atlas schema drift against TypeScript models...\n');
  await connectToDatabase();

  const collections = [
    { name: 'citizens', model: 'Citizen' },
    { name: 'hospitals', model: 'Hospital' },
    { name: 'phcs', model: 'Phc' },
    { name: 'bloodbanks', model: 'BloodBank' },
    { name: 'orders', model: 'Order' },
    { name: 'healthreports', model: 'HealthReport' },
    { name: 'nfccards', model: 'NfcCard' },
    { name: 'bloodrequests', model: 'BloodRequest' },
  ];

  const db = mongoose.connection.db;
  if (!db) {
    console.error('❌ Database connection not initialized.');
    process.exit(1);
  }

  let totalDrifts = 0;

  for (const item of collections) {
    const col = db.collection(item.name);
    const doc = await col.findOne();
    if (!doc) {
      console.log(`ℹ️ Collection '${item.name}' is empty (no document to compare).`);
      continue;
    }

    const docKeys = Object.keys(doc);
    const modelDef = mongoose.models[item.model];
    const schemaKeys = modelDef ? Object.keys(modelDef.schema.paths) : [];

    const unmappedInSchema = docKeys.filter(
      (k) => !k.startsWith('_') && !schemaKeys.includes(k)
    );

    if (unmappedInSchema.length > 0) {
      totalDrifts += unmappedInSchema.length;
      console.log(`⚠️ Drift detected in collection '${item.name}' (${item.model}):`);
      console.log(`   Fields in MongoDB document but missing from TS Schema:`, unmappedInSchema);
    } else {
      console.log(`✅ Collection '${item.name}' matches TS model ${item.model}`);
    }
  }

  console.log('\n----------------------------------------');
  if (totalDrifts === 0) {
    console.log('🎉 Schema verification complete: ALL collections match TS models with 0 drift!');
  } else {
    console.log(`⚠️ Schema verification complete: ${totalDrifts} unmapped field(s) found across collections.`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

verifySchema().catch((err) => {
  console.error('❌ Schema verification failed:', err);
  process.exit(1);
});
