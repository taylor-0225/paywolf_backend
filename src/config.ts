import { config } from "dotenv";
import * as process from "process";

config();

export const IS_PRODUCTION = process.env.NODE_ENV != "development" ?? true;

export const PORT = process.env.PORT;
export const SITE_URL = IS_PRODUCTION ? "https://app.paywolf.io" : "http://localhost:3000";
export const BASE_URL = IS_PRODUCTION ? "https://app.paywolf.io" : `http://127.0.0.1:${PORT}`;

export const DATABASE_CONFIG = {
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT),
  database: process.env.DATABASE_NAME,
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
};

export const LOG_LEVEL = Number(process.env.LOG_LEVEL) || 30;
export const LOG_LEVEL_TYPEORM = LOG_LEVEL < 20 ? "all" : ["schema", "error", "warn", "info", "log", "migration"];

console.log("IS_PRODUCTION: ", IS_PRODUCTION);
console.log("Database: ", DATABASE_CONFIG.host);

export const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY as string;

// D7
export const D7_API_KEY = process.env.D7_API_KEY as string;

// Recaptcha
export const CAPTCHA_SITE_SECRET = process.env.CAPTCHA_SITE_SECRET as string;

// Linkedin
export const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID as string;
export const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET as string;
export const LINKEDIN_REDIRECT_URI = "https://app.paywolf.io/api/user/linkedin/callback";

// OpenAI
export const OPENAI_API_KEY = process.env.OPENAI_API_KEY as string;

// Plan
export const DAILY_CREDIT_LIMIT = 500;
export const DAILY_SEARCH_LIMIT = 0;
export const DEFAULT_CREDITS = 100;

// Paddle
export const PADDLE_API_KEY = process.env.PADDLE_API_KEY as string;
export const PADDLE_IS_SANDBOX = process.env.PADDLE_IS_SANDBOX == "true";
export const PAYWOLF_PRODUCT_ID = "pro_01hqnm4bv600gk2sadd8bnptkr";