import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  APP_URL: z.string().url().default("http://localhost:3000"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  LOG_LEVEL: z.string().default("info"),
  DATABASE_URL: z.string().default("postgres://corridorpay:corridorpay@localhost:5432/corridorpay"),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  STELLAR_NETWORK: z.enum(["testnet", "public"]).default("testnet"),
  STELLAR_HORIZON_URL: z.string().url().default("https://horizon-testnet.stellar.org"),
  STELLAR_SOROBAN_RPC_URL: z.string().url().default("https://soroban-testnet.stellar.org"),
  STELLAR_NETWORK_PASSPHRASE: z.string().default("Test SDF Network ; September 2015"),
  STELLAR_USDC_ISSUER: z.string().optional().default(""),
  STELLAR_EURC_ISSUER: z.string().optional().default(""),
  ANCHOR_NG_DOMAIN: z.string().optional().default(""),
  ANCHOR_GH_DOMAIN: z.string().optional().default(""),
  ANCHOR_KE_DOMAIN: z.string().optional().default(""),
  ANCHOR_ZA_DOMAIN: z.string().optional().default(""),
  SOROBAN_REGISTRY_CONTRACT_ID: z.string().optional().default("")
});

const parsed = schema.parse(process.env);
export const env = parsed;
