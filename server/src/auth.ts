import { randomUUID } from "node:crypto";
import "dotenv/config";
import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { fromNodeHeaders } from "better-auth/node";
import type { NextFunction, Request, Response } from "express";
import { prisma } from "./db.js";

// where the phone app may be sent back to after signing in; expo go uses exp:// links in development
const appOrigins = ["cafeluvrs://", ...(process.env.NODE_ENV === "production" ? [] : ["exp://", "exp://**"])];

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: appOrigins,
  plugins: [expo()],
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  // everything a person made goes with them (the foreign keys cascade). needs a sign-in from the last day
  user: { deleteUser: { enabled: true } },
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  socialProviders:
    GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET ? { google: { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET, prompt: "select_account" } } : {},
  account: {
    encryptOAuthTokens: true,
    // we do not verify emails yet, so a password account must never be joined to a google one by
    // address alone: anyone could have registered it first
    accountLinking: { enabled: false },
  },
  advanced: { database: { generateId: () => randomUUID() } },
});

/** 401s unless signed in; handlers read res.locals.userId */
export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) {
    res.status(401).json({ error: "sign in first" });
    return;
  }
  res.locals.userId = session.user.id;
  next();
}
