import fs from "fs";
import path from "path";
import { db } from "./index.ts";
import { users, orders, topups, vipRequests, withdraws, vouchers, settings } from "./schema.ts";
import { count, eq } from "drizzle-orm";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

export async function migrateJsonToPostgres() {
  try {
    console.log("Starting JSON to Postgres migration...");
    const jsonDb = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));

    // Migrate Users
    const idMap: Record<string, number> = {};
    if (jsonDb.users && jsonDb.users.length > 0) {
      console.log(`Migrating ${jsonDb.users.length} users...`);
      for (const u of jsonDb.users) {
        const [inserted] = await db.insert(users).values({
          uid: u.uid || `legacy_${u.id}`,
          username: u.username,
          email: u.email,
          whatsapp: u.whatsapp,
          role: u.role,
          balance: u.balance,
          referralCode: u.referralCode,
          referredBy: u.referredBy,
          referralBalance: u.referralBalance || 0,
          vipType: u.vipMember?.type || "Regular",
          vipExpiresAt: u.vipMember?.expiresAt ? new Date(u.vipMember.expiresAt) : null,
          createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
        }).onConflictDoUpdate({
          target: users.uid,
          set: {
            balance: u.balance,
            referralBalance: u.referralBalance || 0
          }
        }).returning();
        
        if (inserted) {
          idMap[u.id] = inserted.id;
        } else {
          // If already exists, find it to get the ID
          const existing = await db.select().from(users).where(eq(users.email, u.email)).limit(1);
          if (existing.length > 0) {
            idMap[u.id] = existing[0].id;
          }
        }
      }
    }

    // Migrate Orders
    if (jsonDb.orders && jsonDb.orders.length > 0) {
      console.log(`Migrating ${jsonDb.orders.length} orders...`);
      for (const o of jsonDb.orders) {
        const userId = idMap[o.userId];
        if (!userId) continue;
        await db.insert(orders).values({
          id: o.id,
          userId: userId,
          usernameShopee: o.usernameShopee,
          liveLink: o.liveLink,
          views: o.views,
          duration: o.duration,
          notes: o.notes,
          viewPrice: o.viewPrice,
          durationPrice: o.durationPrice,
          discountApplied: o.discountApplied,
          voucherDiscount: o.voucherDiscount,
          adminFee: o.adminFee,
          totalPayment: o.totalPayment,
          paymentMethod: o.paymentMethod,
          status: o.status,
          paymentProofUrl: o.paymentProofUrl || null,
          createdAt: o.createdAt ? new Date(o.createdAt) : new Date(),
          updatedAt: o.createdAt ? new Date(o.createdAt) : new Date(),
        }).onConflictDoNothing();
      }
    }

    // Migrate Topups
    if (jsonDb.topups && jsonDb.topups.length > 0) {
      console.log(`Migrating ${jsonDb.topups.length} topups...`);
      for (const t of jsonDb.topups) {
        const userId = idMap[t.userId];
        if (!userId) continue;
        await db.insert(topups).values({
          id: t.id,
          userId: userId,
          amount: t.amount,
          status: t.status,
          paymentProofUrl: t.paymentProofUrl || null,
          createdAt: t.createdAt ? new Date(t.createdAt) : new Date(),
        }).onConflictDoNothing();
      }
    }

    // Migrate Withdraws
    if (jsonDb.withdraws && jsonDb.withdraws.length > 0) {
      console.log(`Migrating ${jsonDb.withdraws.length} withdraws...`);
      for (const w of jsonDb.withdraws) {
        const userId = idMap[w.userId];
        if (!userId) continue;
        await db.insert(withdraws).values({
          id: w.id,
          userId: userId,
          amount: w.amount,
          bankName: w.bankName,
          accountNumber: w.accountNumber,
          accountName: w.accountName,
          status: w.status,
          createdAt: w.createdAt ? new Date(w.createdAt) : new Date(),
        }).onConflictDoNothing();
      }
    }

    // Migrate VIP Requests
    if (jsonDb.vipRequests && jsonDb.vipRequests.length > 0) {
      console.log(`Migrating ${jsonDb.vipRequests.length} VIP requests...`);
      for (const vr of jsonDb.vipRequests) {
        const userId = idMap[vr.userId];
        if (!userId) continue;
        await db.insert(vipRequests).values({
          id: vr.id,
          userId: userId,
          username: vr.username,
          vipType: vr.vipType,
          amount: vr.amount,
          status: vr.status,
          paymentProofUrl: vr.paymentProofUrl || null,
          createdAt: vr.createdAt ? new Date(vr.createdAt) : new Date(),
        }).onConflictDoNothing();
      }
    }

    // Migrate Vouchers
    if (jsonDb.vouchers && jsonDb.vouchers.length > 0) {
      console.log(`Migrating ${jsonDb.vouchers.length} vouchers...`);
      for (const v of jsonDb.vouchers) {
        await db.insert(vouchers).values({
          code: v.code,
          discountType: v.discountType,
          value: v.value,
          minOrder: v.minOrder,
          maxUses: v.maxUses,
          usesCount: v.usesCount,
          isActive: v.isActive,
          expiresAt: v.expiresAt ? new Date(v.expiresAt) : null,
        }).onConflictDoNothing();
      }
    }

    // Migrate Settings
    if (jsonDb.settings) {
      console.log("Migrating settings...");
      await db.insert(settings).values({
        id: 1,
        websiteName: jsonDb.settings.websiteName,
        logoUrl: jsonDb.settings.logoUrl,
        bannerUrl: jsonDb.settings.bannerUrl,
        bannerText: jsonDb.settings.bannerText,
        whatsappNumber: jsonDb.settings.whatsappNumber,
        contactEmail: jsonDb.settings.contactEmail,
        minWithdraw: jsonDb.settings.minWithdraw,
        bonusReferral: jsonDb.settings.bonusReferral,
        minTopUp: jsonDb.settings.minTopUp,
        maxTopUp: jsonDb.settings.maxTopUp,
        adminFee: jsonDb.settings.adminFee,
        pricing: jsonDb.settings.pricing,
        durationPricing: jsonDb.settings.durationPricing,
        vips: jsonDb.settings.vips,
        qrisList: jsonDb.settings.qrisList,
        seo: jsonDb.settings.seo,
        faq: jsonDb.settings.faq,
        themeColor: jsonDb.settings.themeColor,
        footerText: jsonDb.settings.footerText,
        copyright: jsonDb.settings.copyright,
      }).onConflictDoUpdate({
        target: settings.id,
        set: { websiteName: jsonDb.settings.websiteName }
      });
    }

    console.log("Migration complete!");
  } catch (error) {
    console.error("Migration failed:", error);
  }
}
