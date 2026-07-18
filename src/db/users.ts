import { db } from "./index.ts";
import { users } from "./schema.ts";
import { eq } from "drizzle-orm";
import crypto from "crypto";

export async function getOrCreateUser(uid: string, email: string, username?: string) {
  try {
    // 1. Check if user already exists by UID
    let existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    
    if (existing.length > 0) {
      return existing[0];
    }

    // 2. Check if user exists by Email (for legacy users who haven't linked their Firebase account yet)
    existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      console.log(`Merging legacy user ${email} with Firebase UID ${uid}`);
      const updated = await db.update(users)
        .set({ uid })
        .where(eq(users.id, existing[0].id))
        .returning();
      return updated[0];
    }

    // 3. Create new user if not exists at all
    const referralCode = "REF-" + crypto.randomBytes(4).toString("hex").toUpperCase();
    const finalUsername = username || email.split("@")[0] + "_" + crypto.randomBytes(2).toString("hex");

    const result = await db.insert(users)
      .values({
        uid,
        email,
        username: finalUsername,
        referralCode,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Error in getOrCreateUser:", error);
    throw new Error("Failed to sync user data.");
  }
}
