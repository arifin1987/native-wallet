import {neon} from "@neondatabase/serverless";
import "dotenv/config";

// Creates sql connection using our database url
export const sql = neon(process.env.DATABASE_URL)