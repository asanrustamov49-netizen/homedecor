import { Client } from "pg";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  throw new Error("Usage: npm run admin:grant -- <email>");
}

const client = new Client({
  connectionString:
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
});
await client.connect();

try {
  const { rowCount } = await client.query(
    "UPDATE users SET role = 'admin', updated_at = now() WHERE email = $1",
    [email],
  );

  if (rowCount === 0) {
    throw new Error("No user with this email. Register on the site first.");
  }
  console.log("The user is now an administrator.");
} finally {
  await client.end();
}
