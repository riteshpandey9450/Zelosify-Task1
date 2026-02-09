

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080/auth";
const REALM_NAME = process.env.KEYCLOAK_REALM || "Zelosify";

const keycloakJwksClient = jwksClient({
  jwksUri: `${KEYCLOAK_URL}/realms/${REALM_NAME}/protocol/openid-connect/certs`,
  cache: true,
  cacheMaxAge: 86400000, // 24 hours
  rateLimit: true,
  jwksRequestsPerMinute: 10,
});

interface KeycloakJwt {
  sub: string;
  email?: string;
  preferred_username?: string;
  realm_access?: { roles?: string[] };
}

export default async function authVendor(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  let token: string | null = null;

  // ✅ First check header
  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  // ✅ Fallback to cookie
  if (!token && (req as any).cookies?.access_token) {
    token = (req as any).cookies.access_token;
  }

  if (!token) {
    res.status(401).json({ error: "Unauthorized: No token provided" });
    return;
  }

  try {
    const decoded = jwt.decode(token, { complete: true });
    if (!decoded || !decoded.payload) {
      res.status(401).json({ error: "Invalid token format" });
      return;
    }

    // Verify the token using JWKS
    const key = await keycloakJwksClient.getSigningKey(decoded.header.kid);
    const signingKey = key.getPublicKey();

    const verified = jwt.verify(token, signingKey, {
      algorithms: ["RS256"],
      issuer: `${KEYCLOAK_URL}/realms/${REALM_NAME}`,
    }) as KeycloakJwt;

    if (!verified || typeof verified !== "object") {
      throw new Error("Token verification failed");
    }

    const roles = verified.realm_access?.roles || [];
    // For testing, also check DB role if token doesn't have it
    let hasRequiredRole = roles.includes("IT_VENDOR") || roles.includes("HIRING_MANAGER");

    const user = await prisma.user.findUnique({
      where: {
        email_provider: {
          email: verified.email || "",
          provider: "KEYCLOAK",
        },
      },
      select: { id: true, email: true, tenantId: true, role: true },
    });

    if (!user) {
      res.status(401).json({ error: "User not found in system" });
      return;
    }

    // If token doesn't have role, check DB
    if (!hasRequiredRole) {
      hasRequiredRole = user.role === "IT_VENDOR" || user.role === "HIRING_MANAGER";
    }

    if (!hasRequiredRole) {
      res.status(403).json({ error: "Forbidden: IT_VENDOR or HIRING_MANAGER role required" });
      return;
    }

    (req as any).user = {
      id: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    };

    next();
  } catch (err) {
    console.error("Auth error:", err);
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }
}
