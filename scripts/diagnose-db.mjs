#!/usr/bin/env node
/**
 * Diagnose Supabase connection string issues
 */

const requiredEnvVars = [
  "DATABASE_URL_RW",
  "DATABASE_URL_RO",
  "NEXT_PUBLIC_SUPABASE_URL",
];

console.log("\n=== Supabase Connection Diagnostic ===\n");

// Check env vars exist
const missing = requiredEnvVars.filter((v) => !process.env[v]);
if (missing.length > 0) {
  console.error(`❌ Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

// Validate connection string format
function validateConnectionString(name, url) {
  console.log(`\n📋 Checking ${name}:`);
  console.log(`   Value: ${url.substring(0, 50)}...`);

  const requiredParts = [
    { pattern: /^postgresql?:\/\//, label: "Protocol (postgresql://)" },
    { pattern: /:[^@]+@/, label: "Credentials (username:password@)" },
    {
      pattern: /\.supabase\.co/,
      label: "Supabase domain (.supabase.co)",
    },
    { pattern: /:\d+/, label: "Port (:xxxx)" },
    { pattern: /\/postgres/, label: "Database (/postgres)" },
  ];

  let allValid = true;
  for (const { pattern, label } of requiredParts) {
    if (pattern.test(url)) {
      console.log(`   ✓ ${label}`);
    } else {
      console.log(`   ✗ ${label}`);
      allValid = false;
    }
  }

  // Extract and show key parts
  try {
    const urlObj = new URL(url);
    console.log(`   Hostname: ${urlObj.hostname}`);
    console.log(`   Port: ${urlObj.port}`);
    console.log(`   Database: ${urlObj.pathname}`);
    console.log(`   User: ${urlObj.username}`);
  } catch (err) {
    console.error(`   ✗ Failed to parse URL: ${err.message}`);
    allValid = false;
  }

  return allValid;
}

const rwValid = validateConnectionString(
  "DATABASE_URL_RW",
  process.env.DATABASE_URL_RW
);
const roValid = validateConnectionString(
  "DATABASE_URL_RO",
  process.env.DATABASE_URL_RO
);

console.log("\n📋 Checking NEXT_PUBLIC_SUPABASE_URL:");
console.log(`   Value: ${process.env.NEXT_PUBLIC_SUPABASE_URL}`);

if (
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes(".supabase.co")
) {
  console.log(`   ✗ Missing .supabase.co domain`);
} else {
  console.log(`   ✓ Valid Supabase project URL`);
}

console.log("\n=== Connection String Format Reference ===");
console.log(`
Expected format for DATABASE_URL_RW (Transaction Pooler, port 6543):
  postgresql://rq_read_write:PASSWORD@YOUR_PROJECT.pooler.supabase.com:6543/postgres

Expected format for DATABASE_URL_RO (Connection pooler, port 5432 or 6543):
  postgresql://rq_read_only:PASSWORD@YOUR_PROJECT.pooler.supabase.com:6543/postgres
  OR
  postgresql://rq_read_only:PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres

Expected NEXT_PUBLIC_SUPABASE_URL:
  https://YOUR_PROJECT.supabase.co
`);

if (!rwValid || !roValid) {
  console.error("\n❌ Issues found in connection strings.");
  console.log("\nSteps to fix:");
  console.log("1. Go to Supabase Dashboard → Settings → Database → Connection Pooling");
  console.log("2. Copy the Transaction Pooler connection string (port 6543)");
  console.log("3. For DATABASE_URL_RW: Use it as-is with rq_read_write user");
  console.log("4. For DATABASE_URL_RO: Use same string with rq_read_only user");
  console.log("5. Replace PASSWORD with the actual role passwords");
  process.exit(1);
}

console.log("\n✓ All connection string formats look valid!");
console.log(
  "\nNext: Verify credentials are correct by testing actual connection..."
);
