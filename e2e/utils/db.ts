import { Client } from 'pg';
import dotenv from 'dotenv';


dotenv.config({ path: '.env.local' });

export const db = new Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

let isConnected = false;

export async function connectDb() {
  if (!isConnected) {
    await db.connect();
    isConnected = true;
  }
}

export async function disconnectDb() {
  if (isConnected) {
    await db.end();
    isConnected = false;
  }
}