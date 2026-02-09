// import prisma from "../config/prisma/prisma.js";

// /**
//  * Seeds the database with sample job openings for testing purposes.
//  */
// async function seedOpenings() {
//   try {
//     console.log("🌱 Seeding openings data...");

//     // Implement seeding logic (if required)
//   } catch (error) {
//     console.error("  Error seeding openings:", error);
//   } finally {
//     await prisma.$disconnect();
//   }
// }

// // Run the seed function
// seedOpenings();
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
import { OpeningStatus } from "@prisma/client"; // 👈 import enum
import bcrypt from "bcrypt";
import { authenticator } from "otplib";
import axios from "axios";
import { createKeycloakUser } from "../utils/keycloak/createKeycloakUser.js";

async function getAdminToken() {
  const response = await axios.post(
    `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`,
    new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.KEYCLOAK_CLIENT_ID || "",
      client_secret: process.env.KEYCLOAK_CLIENT_SECRET || "",
    }),
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );
  return response.data.access_token;
}

async function seedOpenings() {
  try {
    console.log("🌱 Seeding openings data...");

    // Upsert tenant
    const tenant = await prisma.tenants.upsert({
      where: { tenantId: "3b795491-a52d-4ec9-870c-7c9e84a63b60" },
      update: {},
      create: {
        tenantId: "3b795491-a52d-4ec9-870c-7c9e84a63b60",
        companyName: "Bruce Wayne Corp",
      },
    });

    // Check if hiring manager (rahul) exists for the tenant
    let rahul = await prisma.user.findFirst({
      where: {
        tenantId: tenant.tenantId,
        role: "IT_VENDOR",
      },
    });

    // If no hiring manager is found, create a new one
    if (!rahul) {
      console.log("No hiring manager found, creating one...");
      const hashedPassword = await bcrypt.hash("Test@1234", 10); // Use bcrypt to hash
      const totpSecret = authenticator.generateSecret();
      rahul = await prisma.user.create({
        data: {
          username: "ritesh02",
          email: "ritesh01@gmail.com",
          firstName: "Aman",
          lastName: "Pandey",
          phoneNumber: "+12334568890",
          department: "Resource",
          role: "IT_VENDOR",
          tenantId: tenant.tenantId,
          totpSecret,
          password: hashedPassword,
          provider: "KEYCLOAK",
          creator: "system",
        },
      });
      console.log("Created hiring manager:", rahul);
    } else {
      console.log("Found existing hiring manager:", rahul);
    }

    // Seeding job openings with the found or created hiring manager (rahul)
    const openings = [
      {
        title: "Data Analyst",
        location: "On-site (Manchester)",
        contractType: "3 Months",
        experienceMin: 1,
        experienceMax: 4,
        status: OpeningStatus.OPEN,
        hiringManagerId: rahul.id,
      },
      {
        title: "UX Designer",
        location: "Remote",
        contractType: "6 Months",
        experienceMin: 2,
        experienceMax: 6,
        status: OpeningStatus.ON_HOLD,
        hiringManagerId: rahul.id,
      },
      {
        title: "Backend Engineer",
        location: "Hybrid (London)",
        contractType: "12 Months",
        experienceMin: 3,
        experienceMax: 8,
        status: OpeningStatus.CLOSED,
        hiringManagerId: rahul.id,
      },
      {
        title: "Frontend Developer",
        location: "On-site (Birmingham)",
        contractType: "9 Months",
        experienceMin: 2,
        experienceMax: 5,
        status: OpeningStatus.OPEN,
        hiringManagerId: rahul.id,
      },
      {
        title: "Cloud Architect",
        location: "Remote",
        contractType: "12 Months",
        experienceMin: 5,
        experienceMax: 10,
        status: OpeningStatus.ON_HOLD,
        hiringManagerId: rahul.id,
      },
      {
        title: "QA Engineer",
        location: "Hybrid (Leeds)",
        contractType: "6 Months",
        experienceMin: 1,
        experienceMax: 3,
        status: OpeningStatus.CLOSED,
        hiringManagerId: rahul.id,
      },
      {
        title: "DevOps Engineer",
        location: "On-site (Liverpool)",
        contractType: "12 Months",
        experienceMin: 3,
        experienceMax: 6,
        status: OpeningStatus.OPEN,
        hiringManagerId: rahul.id,
      },
      {
        title: "Product Manager",
        location: "Remote",
        contractType: "9 Months",
        experienceMin: 4,
        experienceMax: 9,
        status: OpeningStatus.ON_HOLD,
        hiringManagerId: rahul.id,
      },
      {
        title: "Business Analyst",
        location: "Hybrid (London)",
        contractType: "6 Months",
        experienceMin: 2,
        experienceMax: 5,
        status: OpeningStatus.CLOSED,
        hiringManagerId: rahul.id,
      },
      {
        title: "Security Engineer",
        location: "On-site (Manchester)",
        contractType: "12 Months",
        experienceMin: 3,
        experienceMax: 7,
        status: OpeningStatus.OPEN,
        hiringManagerId: rahul.id,
      },
      {
        title: "UI Designer",
        location: "Remote",
        contractType: "6 Months",
        experienceMin: 1,
        experienceMax: 4,
        status: OpeningStatus.ON_HOLD,
        hiringManagerId: rahul.id,
      },
      {
        title: "AI Researcher",
        location: "On-site (Cambridge)",
        contractType: "18 Months",
        experienceMin: 5,
        experienceMax: 12,
        status: OpeningStatus.CLOSED,
        hiringManagerId: rahul.id,
      },
      {
        title: "Mobile Developer",
        location: "Hybrid (London)",
        contractType: "9 Months",
        experienceMin: 2,
        experienceMax: 6,
        status: OpeningStatus.OPEN,
        hiringManagerId: rahul.id,
      },
      {
        title: "System Admin",
        location: "On-site (Leeds)",
        contractType: "6 Months",
        experienceMin: 2,
        experienceMax: 5,
        status: OpeningStatus.ON_HOLD,
        hiringManagerId: rahul.id,
      },
      {
        title: "Blockchain Engineer",
        location: "Remote",
        contractType: "12 Months",
        experienceMin: 3,
        experienceMax: 8,
        status: OpeningStatus.CLOSED,
        hiringManagerId: rahul.id,
      },
      {
        title: "Technical Writer",
        location: "Remote",
        contractType: "3 Months",
        experienceMin: 1,
        experienceMax: 2,
        status: OpeningStatus.OPEN,
        hiringManagerId: rahul.id,
      },
      {
        title: "Data Scientist",
        location: "On-site (Oxford)",
        contractType: "12 Months",
        experienceMin: 4,
        experienceMax: 9,
        status: OpeningStatus.ON_HOLD,
        hiringManagerId: rahul.id,
      },
      {
        title: "Network Engineer",
        location: "Hybrid (Bristol)",
        contractType: "9 Months",
        experienceMin: 3,
        experienceMax: 6,
        status: OpeningStatus.CLOSED,
        hiringManagerId: rahul.id,
      },
      {
        title: "Full Stack Developer",
        location: "Remote",
        contractType: "12 Months",
        experienceMin: 3,
        experienceMax: 7,
        status: OpeningStatus.OPEN,
        hiringManagerId: rahul.id,
      },
      {
        title: "HR Tech Specialist",
        location: "On-site (London)",
        contractType: "6 Months",
        experienceMin: 2,
        experienceMax: 5,
        status: OpeningStatus.ON_HOLD,
        hiringManagerId: rahul.id,
      },
    ];

    await prisma.opening.createMany({
      data: openings.map((o) => ({
        tenantId: tenant.tenantId,
        title: o.title,
        description: `${o.title} role at Bruce Wayne Corp.`,
        location: o.location,
        contractType: o.contractType,
        hiringManagerId: o.hiringManagerId,
        experienceMin: o.experienceMin,
        experienceMax: o.experienceMax,
        status: o.status, // ✅ enum-safe now
      })),
      skipDuplicates: true, // Prevent duplicates if any
    });

    console.log("✅ Seed completed with openings");
  } catch (error) {
    console.error("  Error seeding openings:", error);
  } finally {
    await prisma.$disconnect();
  }
}

seedOpenings();

// Assign role to existing user
async function assignRoleToExistingUser() {
  try {
    const adminToken = await getAdminToken();
    const usersResponse = await axios.get(
      `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users?username=abdulla`,
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      }
    );
    const user = usersResponse.data[0];
    if (user) {
      // Get the role
      const rolesResponse = await axios.get(
        `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/roles`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
      const role = rolesResponse.data.find((r: any) => r.name === "IT_VENDOR");
      if (role) {
        await axios.post(
          `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users/${user.id}/role-mappings/realm`,
          [role],
          {
            headers: {
              Authorization: `Bearer ${adminToken}`,
              "Content-Type": "application/json",
            },
          }
        );
        console.log("Assigned IT_VENDOR role to abdulla");
      }
    }
  } catch (error) {
    console.error("Error assigning role:", error);
  }
}

assignRoleToExistingUser();

// Seed the new user
async function seedNewUser() {
  try {
    console.log("🌱 Seeding new user...");

    // Update existing user to IT_VENDOR
    const updatedUser = await prisma.user.updateMany({
      where: {
        email: "ritesh01@example.com",
      },
      data: {
        role: "IT_VENDOR",
      },
    });

    console.log("Updated user:", updatedUser);
  } catch (error) {
    console.error("  Error seeding new user:", error);
  }
}

seedNewUser();
