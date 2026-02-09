import { Request, Response } from "express";
import asyncHandler from "../../../../utils/handler/asyncHandler.js";
import { RegisterRequest, RegisterResponse } from "../../../../types/auth.js";
import prisma from "../../../../config/prisma/prisma.js";
import QRCode from "qrcode";
import { authenticator } from "otplib";
import bcrypt from "bcrypt";
import { AuthProvider, Role } from "@prisma/client";
import { isValidRole } from "../../../../utils/RBAC/isValidRole.js";
import { getAdminToken } from "../../../../utils/keycloak/getAdminToken.js";
import { createKeycloakUser } from "../../../../utils/keycloak/createKeycloakUser.js";

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080/auth";
const REALM_NAME = process.env.KEYCLOAK_REALM || "Zelosify";
const CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID || "dynamic-client";

/**
 * Register a new user with TOTP 2FA setup
 * @param req - Express request with RegisterRequest body
 * @param res - Express response with success or error data
 */
export const register = asyncHandler(
  async (req: Request<{}, any, RegisterRequest>, res: Response) => {
    try {
      console.log("Register request body:", req.body);

      // Check if body is parsed
      if (!req.body || Object.keys(req.body).length === 0) {
        res.status(400).json({ error: "Invalid request body. Ensure Content-Type is application/json" });
        return;
      }

      const {
        username,
        email,
        password,
        firstName,
        lastName,
        phoneNumber,
        companyName,
        tenantId: providedTenantId,
        department,
        role,
      } = req.body;

      // Validate required fields
      const missingFields = [];
      if (!username) missingFields.push('username');
      if (!email) missingFields.push('email');
      if (!password) missingFields.push('password');
      if (!firstName) missingFields.push('firstName');
      if (!lastName) missingFields.push('lastName');
      if (!phoneNumber) missingFields.push('phoneNumber');
      if (!department) missingFields.push('department');
      if (!role) missingFields.push('role');
      if (!companyName && !providedTenantId) missingFields.push('companyName or tenantId');

      if (missingFields.length > 0) {
        res.status(400).json({ error: `Missing required fields: ${missingFields.join(', ')}` });
        return;
      }

      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: { OR: [{ username }, { email }] },
      });
      if (existingUser) {
        res.status(400).json({ message: "User already exists." });
        return;
      }

      // Find or create tenant
      let tenant;
      if (providedTenantId) {
        // Use provided tenantId, create if not exists
        tenant = await prisma.tenants.upsert({
          where: { tenantId: providedTenantId },
          update: {},
          create: { tenantId: providedTenantId, companyName: companyName || "Default Company" },
        });
      } else {
        // Find or create tenant by company name
        tenant = await prisma.tenants.findFirst({
          where: { companyName },
        });

        if (!tenant) {
          // Create new tenant if it doesn't exist
          tenant = await prisma.tenants.create({
            data: { companyName: companyName! },
          });
        }
      }

      const tenantId = tenant.tenantId;

      // Validate the provided role
      if (!isValidRole(role)) {
        res.status(400).json({ message: "Invalid role provided." });
        return;
      }

      // Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Generate a TOTP secret for 2FA
      const totpSecret = authenticator.generateSecret();

      // Create user in database
      const user = await prisma.user.create({
        data: {
          username,
          email,
          firstName,
          lastName,
          phoneNumber,
          department,
          role: role as Role,
          tenantId,
          totpSecret,
          password: hashedPassword,
          provider: AuthProvider.KEYCLOAK, // Keep as KEYCLOAK for now
          creator: username,
        },
        select: {
          id: true,
          username: true,
          email: true,
          firstName: true,
          lastName: true,
          phoneNumber: true,
          department: true,
          role: true,
          tenantId: true,
          provider: true,
        },
      });

      // Create user in Keycloak
      try {
        const adminToken = await getAdminToken();
        await createKeycloakUser(adminToken, {
          username,
          email,
          firstName,
          lastName,
          credentials: [
            {
              type: "password",
              value: password, // Use the plain password
              temporary: false,
            },
          ],
        }, role);
      } catch (keycloakError) {
        console.error("Failed to create user in Keycloak:", keycloakError);
        // Optionally, delete the user from DB if Keycloak fails
        await prisma.user.delete({ where: { id: user.id } });
        res.status(500).json({ message: "Failed to register user in authentication system" });
        return;
      }

      // Generate QR code for TOTP
      const otpAuthUrl = authenticator.keyuri(email, REALM_NAME, totpSecret);
      const qrCode = await QRCode.toDataURL(otpAuthUrl);

      // Return registration response with proper typing
      const response: RegisterResponse = {
        message:
          "User registered successfully. Scan the QR Code to configure TOTP.",
        user: {
          id: user.id,
          username: user.username || "",
          email: user.email,
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          phoneNumber: user.phoneNumber || "",
          department: user.department || "",
          role: user.role,
          tenantId: user.tenantId || "",
          provider: user.provider,
        },
        qrCode,
        otpAuthUrl,
      };

      res.status(201).json(response);
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Error registering user" });
    }
  }
);
