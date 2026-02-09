import axios from "axios";

export async function createKeycloakUser(adminToken: string, userData: any, role?: string) {
  try {
    console.log("🔹 Creating user in Keycloak...");
    const response = await axios.post(
      `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users`,
      {
        username: userData.username,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        enabled: true,
        credentials: userData.credentials,
        requiredActions: [], // No required actions for now
        emailVerified: true,
      },
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Get the user ID from the location header
    const locationHeader = response.headers.location;
    if (!locationHeader) {
      throw new Error("User created but no location header returned");
    }
    const userId = locationHeader.split("/").pop();
    console.log("✅ User created in Keycloak with ID:", userId);

    // Assign role if provided
    if (role) {
      await assignRoleToUser(adminToken, userId, role);
    }

    return { id: userId };
  } catch (error) {
    console.error("  Error creating Keycloak user:", error);
    if (axios.isAxiosError(error)) {
      console.error("Response data:", error.response?.data);
      console.error("Status code:", error.response?.status);
    }
    throw error;
  }
}

async function assignRoleToUser(adminToken: string, userId: string, roleName: string) {
  try {
    // Get the role ID
    const rolesResponse = await axios.get(
      `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/roles`,
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      }
    );
    const role = rolesResponse.data.find((r: any) => r.name === roleName);
    if (!role) {
      throw new Error(`Role ${roleName} not found in Keycloak`);
    }

    // Assign the role to the user
    await axios.post(
      `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users/${userId}/role-mappings/realm`,
      [role],
      {
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log(`✅ Assigned role ${roleName} to user ${userId}`);
  } catch (error) {
    console.error("  Error assigning role:", error);
    throw error;
  }
}
