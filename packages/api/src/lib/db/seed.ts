import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as dotenv from "dotenv";
import * as schema from "./schema";
import { hashPassword } from "better-auth/crypto";

dotenv.config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString, { max: 1 });
const db = drizzle(client, { schema });

async function seed() {
  console.log("Seeding database...");

  // Clean existing data (reverse dependency order)
  await db.delete(schema.announcementRead);
  await db.delete(schema.announcement);
  await db.delete(schema.maintenanceRequest);
  await db.delete(schema.buildingContact);
  await db.delete(schema.overvisMapping);
  await db.delete(schema.tenantProfile);
  await db.delete(schema.apartment);
  await db.delete(schema.session);
  await db.delete(schema.account);
  await db.delete(schema.verification);
  await db.delete(schema.user);

  console.log("Cleared existing data.");

  const defaultPassword = "password";
  const hashedPassword = await hashPassword(defaultPassword);

  // ─── Admin User ───────────────────────────────────────────────────
  const [adminUser] = await db
    .insert(schema.user)
    .values({
      id: "admin-001",
      name: "Building Manager",
      email: "admin@sysdispatch.com",
      emailVerified: true,
      role: "ADMIN",
    })
    .returning();

  await db.insert(schema.account).values({
    id: "account-admin-001",
    userId: adminUser.id,
    accountId: adminUser.email,
    providerId: "credential",
    password: hashedPassword,
  });

  // ─── Tenant Users ────────────────────────────────────────────────
  const tenantUsers = [
    { id: "tenant-001", name: "Anna Tamm", email: "anna.tamm@email.com" },
    { id: "tenant-002", name: "Peeter Kask", email: "peeter.kask@email.com" },
    { id: "tenant-003", name: "Maria Ivanova", email: "maria.i@email.com" },
    { id: "tenant-004", name: "Jaan Mets", email: "jaan.mets@email.com" },
    { id: "tenant-005", name: "Olga Petrova", email: "olga.p@email.com" },
  ];

  for (const tu of tenantUsers) {
    await db.insert(schema.user).values({
      ...tu,
      emailVerified: true,
      role: "TENANT",
    });
    await db.insert(schema.account).values({
      id: `account-${tu.id}`,
      userId: tu.id,
      accountId: tu.email,
      providerId: "credential",
      password: hashedPassword,
    });
  }

  console.log(
    "Created users (password: 'password'):",
    [adminUser.email, ...tenantUsers.map((t) => t.email)].join(", ")
  );

  // ─── Apartments ───────────────────────────────────────────────────
  const apartmentData = [
    { unitNumber: "1A", floor: 1, type: "studio", area: 35 },
    { unitNumber: "1B", floor: 1, type: "1BR", area: 48 },
    { unitNumber: "2A", floor: 2, type: "1BR", area: 48 },
    { unitNumber: "2B", floor: 2, type: "2BR", area: 65 },
    { unitNumber: "3A", floor: 3, type: "2BR", area: 65 },
    { unitNumber: "3B", floor: 3, type: "3BR", area: 85 },
    { unitNumber: "4A", floor: 4, type: "3BR", area: 85 },
    { unitNumber: "4B", floor: 4, type: "2BR", area: 70 },
    { unitNumber: "5A", floor: 5, type: "penthouse", area: 120 },
    { unitNumber: "5B", floor: 5, type: "2BR", area: 72 },
  ];

  const apartments = await db.insert(schema.apartment).values(apartmentData).returning();
  console.log(`Created ${apartments.length} apartments.`);

  // ─── Tenant Profiles (link users to apartments) ───────────────────
  const profiles = [
    {
      userId: "tenant-001",
      apartmentId: apartments[0].id,
      firstName: "Anna",
      lastName: "Tamm",
      phone: "+372 5123 4567",
      locale: "et",
    },
    {
      userId: "tenant-002",
      apartmentId: apartments[1].id,
      firstName: "Peeter",
      lastName: "Kask",
      phone: "+372 5234 5678",
      locale: "et",
    },
    {
      userId: "tenant-003",
      apartmentId: apartments[2].id,
      firstName: "Maria",
      lastName: "Ivanova",
      phone: "+372 5345 6789",
      locale: "en",
    },
    {
      userId: "tenant-004",
      apartmentId: apartments[3].id,
      firstName: "Jaan",
      lastName: "Mets",
      phone: "+372 5456 7890",
      locale: "et",
    },
    {
      userId: "tenant-005",
      apartmentId: apartments[5].id,
      firstName: "Olga",
      lastName: "Petrova",
      phone: "+372 5567 8901",
      locale: "en",
    },
  ];

  const tenantProfiles = await db.insert(schema.tenantProfile).values(profiles).returning();
  console.log(`Created ${tenantProfiles.length} tenant profiles.`);

  // ─── Overvis Mappings ─────────────────────────────────────────────
  const mappings = apartments.flatMap((apt, idx) => [
    {
      apartmentId: apt.id,
      utilityType: "ELECTRICITY" as const,
      overvisParamId: 1000 + idx * 4,
      meterSerial: `EL-${apt.unitNumber}`,
      unit: "kWh",
    },
    {
      apartmentId: apt.id,
      utilityType: "HEATING" as const,
      overvisParamId: 1001 + idx * 4,
      meterSerial: `HT-${apt.unitNumber}`,
      unit: "Gcal",
    },
    {
      apartmentId: apt.id,
      utilityType: "WATER_HOT" as const,
      overvisParamId: 1002 + idx * 4,
      meterSerial: `WH-${apt.unitNumber}`,
      unit: "m³",
    },
    {
      apartmentId: apt.id,
      utilityType: "WATER_COLD" as const,
      overvisParamId: 1003 + idx * 4,
      meterSerial: `WC-${apt.unitNumber}`,
      unit: "m³",
    },
  ]);

  await db.insert(schema.overvisMapping).values(mappings);
  console.log(`Created ${mappings.length} Overvis mappings.`);

  // ─── Building Contacts ────────────────────────────────────────────
  await db.insert(schema.buildingContact).values([
    {
      role: "Building Manager",
      name: "Andres Kivi",
      email: "manager@nutihouse.ee",
      phone: "+372 5111 2222",
      isPrimary: true,
    },
    {
      role: "Maintenance Technician",
      name: "Mart Tamm",
      email: "maintenance@nutihouse.ee",
      phone: "+372 5333 4444",
      isPrimary: false,
    },
    {
      role: "Emergency Contact",
      name: "24h Security",
      phone: "+372 5555 0000",
      isPrimary: false,
    },
  ]);
  console.log("Created building contacts.");

  // ─── Sample Announcements ─────────────────────────────────────────
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  await db.insert(schema.announcement).values([
    {
      title: "Water Shut-off Notice",
      titleEt: "Vee sulgemise teade",
      body: "Hot water will be shut off on Monday, Feb 17 from 9:00-13:00 for maintenance. Please plan accordingly. Cold water will remain available.",
      bodyEt: "Soe vesi suletakse esmaspäeval, 17. veebruaril kell 9:00-13:00 hooldustööde tõttu. Palun arvestage sellega. Külm vesi jääb kättesaadavaks.",
      category: "MAINTENANCE",
      priority: "HIGH",
      isPinned: true,
      publishedAt: twoDaysAgo,
    },
    {
      title: "Building Meeting",
      titleEt: "Maja koosolek",
      body: "Annual building meeting will be held on March 1st at 18:00 in the ground floor meeting room. All tenants are welcome.",
      bodyEt: "Maja aastakoosolek toimub 1. märtsil kell 18:00 esimese korruse koosolekuruumis. Kõik elanikud on oodatud.",
      category: "EVENT",
      priority: "NORMAL",
      publishedAt: oneWeekAgo,
      expiresAt: nextWeek,
    },
    {
      title: "Recycling Reminder",
      titleEt: "Sorteerimise meeldetuletus",
      body: "Please remember to sort your waste properly. Cardboard goes in the blue bin, plastic in yellow, and bio-waste in brown. Thank you for keeping our building clean!",
      bodyEt: "Palun sorteerige jäätmed õigesti. Papp sinisesse konteinerisse, plast kollasesse ja biojäätmed pruuni. Täname, et hoiate meie maja puhtana!",
      category: "GENERAL",
      priority: "LOW",
      publishedAt: oneWeekAgo,
    },
    {
      title: "Elevator Maintenance Complete",
      titleEt: "Lifti hooldus lõpetatud",
      body: "The elevator maintenance has been completed successfully. Both elevators are now operational. Thank you for your patience.",
      bodyEt: "Lifti hooldus on edukalt lõpetatud. Mõlemad liftid on nüüd töökorras. Täname teid kannatlikkuse eest.",
      category: "MAINTENANCE",
      priority: "NORMAL",
      publishedAt: twoDaysAgo,
    },
  ]);
  console.log("Created sample announcements.");

  // ─── Sample Maintenance Requests ──────────────────────────────────
  await db.insert(schema.maintenanceRequest).values([
    {
      tenantId: tenantProfiles[0].id,
      apartmentId: apartments[0].id,
      category: "PLUMBING",
      title: "Leaky kitchen faucet",
      description: "The kitchen faucet has been dripping constantly for the past week. It's wasting water and the sound is disturbing at night.",
      status: "IN_PROGRESS",
      priority: "MEDIUM",
      adminNotes: "Technician scheduled for Monday.",
    },
    {
      tenantId: tenantProfiles[0].id,
      apartmentId: apartments[0].id,
      category: "ELECTRICAL",
      title: "Hallway light flickering",
      description: "The light in the entrance hallway keeps flickering. Already tried changing the bulb but the issue persists.",
      status: "PENDING",
      priority: "LOW",
    },
  ]);
  console.log("Created sample maintenance requests.");

  // Mark one announcement as read by first tenant
  const announcements = await db.select().from(schema.announcement);
  if (announcements.length > 0 && tenantProfiles.length > 0) {
    await db.insert(schema.announcementRead).values({
      announcementId: announcements[0].id,
      tenantId: tenantProfiles[0].id,
    });
    console.log("Marked first announcement as read by first tenant.");
  }

  console.log("\nSeed completed successfully!");
  console.log("\nTest login credentials:");
  console.log("  Tenant: anna.tamm@email.com / password");
  console.log("  Admin:  admin@sysdispatch.com / password");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
