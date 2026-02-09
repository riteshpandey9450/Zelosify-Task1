
import type { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";
import { AuthenticatedRequest } from "../../types/typeIndex.js";
import { isValidRole } from "../../utils/RBAC/isValidRole.js";

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080/auth";
const REALM_NAME = process.env.KEYCLOAK_REALM || "Zelosify";

const keycloakJwksClient = jwksClient({
  jwksUri: `${KEYCLOAK_URL}/realms/${REALM_NAME}/protocol/openid-connect/certs`,
  cache: true,
  cacheMaxAge: 86400000, // 24 hours
  rateLimit: true,
  jwksRequestsPerMinute: 10,
});

// 🔹 Authorize Role Middleware
export function authorizeRole(requiredrole: string) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    const token =
      req.headers.authorization?.split(" ")[1] || req.cookies.access_token;

    if (!token) {
      res.status(401).json({ message: "Missing token" });
      return;
    }

    // Validate the provided role
    if (!isValidRole(requiredrole)) {
      res.status(400).json({ message: "Invalid role provided." });
      return;
    }

    try {
      const decoded = jwt.decode(token, { complete: true });
      if (!decoded || !decoded.payload) {
        res.status(401).json({ message: "Invalid token format" });
        return;
      }

      const key = await keycloakJwksClient.getSigningKey(decoded.header.kid);
      const signingKey = key.getPublicKey();

      jwt.verify(
        token,
        signingKey,
        { algorithms: ["RS256"], issuer: `${KEYCLOAK_URL}/realms/${REALM_NAME}` },
        (err, decoded) => {
          if (err || typeof decoded !== "object") {
            return res.status(401).json({
              message: "Token verification failed",
              error: err?.message,
            });
          }

          const role = decoded.realm_access?.roles || [];
          if (!role.includes(requiredrole)) {
            return res.status(403).json({
              message: `Access Denied: User does not have required role ${requiredrole}`,
            });
          }
          console.log("Authorize Role Middleware Passed ✅ : ", req.user);
          next();
        }
      );
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  };
}
