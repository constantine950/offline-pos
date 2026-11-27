import { pool } from "../db/client";
import { hashPassword } from "../services/authService";

const [username, password, name, role] = process.argv.slice(2);

if (
  !username ||
  !password ||
  !name ||
  (role !== "owner" && role !== "cashier")
) {
  console.error(
    'Usage: pnpm create-user <username> <password> "<Full Name>" <owner|cashier>',
  );
  process.exitCode = 1;
} else if (password.length < 8) {
  console.error("Password must be at least 8 characters");
  process.exitCode = 1;
} else {
  try {
    await pool.query(
      `INSERT INTO users (username, name, password_hash, role) VALUES ($1, $2, $3, $4)`,
      [username.trim().toLowerCase(), name, await hashPassword(password), role],
    );
    console.log(`Created ${role} "${username.toLowerCase()}"`);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") {
      console.error(`Username "${username}" already exists`);
    } else {
      console.error(e);
    }
    process.exitCode = 1;
  }
}

await pool.end();
