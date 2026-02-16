import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  uuid,
  varchar,
  jsonb,
  pgEnum,
  index,
  uniqueIndex,
  real,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Enums ──────────────────────────────────────────────────────────────────

export const roleEnum = pgEnum("role", ["TENANT", "ADMIN"]);

export const utilityTypeEnum = pgEnum("utility_type", [
  "ELECTRICITY",
  "HEATING",
  "WATER_HOT",
  "WATER_COLD",
]);

export const maintenanceStatusEnum = pgEnum("maintenance_status", [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
]);

export const maintenancePriorityEnum = pgEnum("maintenance_priority", [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
]);

export const maintenanceCategoryEnum = pgEnum("maintenance_category", [
  "PLUMBING",
  "ELECTRICAL",
  "HEATING",
  "APPLIANCE",
  "STRUCTURAL",
  "PEST_CONTROL",
  "OTHER",
]);

export const announcementCategoryEnum = pgEnum("announcement_category", [
  "GENERAL",
  "MAINTENANCE",
  "EMERGENCY",
  "EVENT",
  "BILLING",
]);

export const announcementPriorityEnum = pgEnum("announcement_priority", [
  "LOW",
  "NORMAL",
  "HIGH",
  "URGENT",
]);

// ─── Better Auth Tables ─────────────────────────────────────────────────────

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: roleEnum("role").notNull().default("TENANT"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});

// ─── Domain Tables ──────────────────────────────────────────────────────────

export const apartment = pgTable("apartment", {
  id: uuid("id").defaultRandom().primaryKey(),
  unitNumber: varchar("unit_number", { length: 20 }).notNull().unique(),
  floor: integer("floor").notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  area: real("area"),
  section: varchar("section", { length: 50 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const tenantProfile = pgTable(
  "tenant_profile",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    apartmentId: uuid("apartment_id")
      .notNull()
      .references(() => apartment.id, { onDelete: "cascade" }),
    firstName: varchar("first_name", { length: 100 }).notNull(),
    lastName: varchar("last_name", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 30 }),
    locale: varchar("locale", { length: 5 }).notNull().default("en"),
    pushToken: text("push_token"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_tenant_profile_user").on(table.userId),
    index("idx_tenant_profile_apartment").on(table.apartmentId),
  ]
);

export const overvisMapping = pgTable(
  "overvis_mapping",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    apartmentId: uuid("apartment_id")
      .notNull()
      .references(() => apartment.id, { onDelete: "cascade" }),
    utilityType: utilityTypeEnum("utility_type").notNull(),
    overvisParamId: integer("overvis_param_id").notNull().unique(),
    meterSerial: varchar("meter_serial", { length: 100 }),
    unit: varchar("unit", { length: 20 }).notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_overvis_mapping_apartment").on(table.apartmentId),
    uniqueIndex("idx_overvis_mapping_param").on(table.overvisParamId),
  ]
);

export const maintenanceRequest = pgTable(
  "maintenance_request",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenantProfile.id, { onDelete: "cascade" }),
    apartmentId: uuid("apartment_id")
      .notNull()
      .references(() => apartment.id, { onDelete: "cascade" }),
    category: maintenanceCategoryEnum("category").notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description").notNull(),
    status: maintenanceStatusEnum("status").notNull().default("PENDING"),
    priority: maintenancePriorityEnum("priority").notNull().default("MEDIUM"),
    images: jsonb("images").$type<string[]>().default([]),
    adminNotes: text("admin_notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_maintenance_tenant").on(table.tenantId),
    index("idx_maintenance_apartment").on(table.apartmentId),
    index("idx_maintenance_status").on(table.status),
  ]
);

export const announcement = pgTable(
  "announcement",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: varchar("title", { length: 200 }).notNull(),
    titleEt: varchar("title_et", { length: 200 }),
    body: text("body").notNull(),
    bodyEt: text("body_et"),
    category: announcementCategoryEnum("category").notNull().default("GENERAL"),
    priority: announcementPriorityEnum("priority").notNull().default("NORMAL"),
    isPinned: boolean("is_pinned").notNull().default(false),
    publishedAt: timestamp("published_at").notNull().defaultNow(),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_announcement_published").on(table.publishedAt),
    index("idx_announcement_pinned").on(table.isPinned),
  ]
);

export const announcementRead = pgTable(
  "announcement_read",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    announcementId: uuid("announcement_id")
      .notNull()
      .references(() => announcement.id, { onDelete: "cascade" }),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenantProfile.id, { onDelete: "cascade" }),
    readAt: timestamp("read_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("idx_announcement_read_unique").on(
      table.announcementId,
      table.tenantId
    ),
  ]
);

export const buildingContact = pgTable("building_contact", {
  id: uuid("id").defaultRandom().primaryKey(),
  role: varchar("role", { length: 100 }).notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 30 }),
  isPrimary: boolean("is_primary").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ─── Relations ──────────────────────────────────────────────────────────────

export const userRelations = relations(user, ({ one, many }) => ({
  tenantProfile: one(tenantProfile),
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const apartmentRelations = relations(apartment, ({ many }) => ({
  tenantProfiles: many(tenantProfile),
  mappings: many(overvisMapping),
  maintenanceRequests: many(maintenanceRequest),
}));

export const tenantProfileRelations = relations(tenantProfile, ({ one, many }) => ({
  user: one(user, { fields: [tenantProfile.userId], references: [user.id] }),
  apartment: one(apartment, {
    fields: [tenantProfile.apartmentId],
    references: [apartment.id],
  }),
  maintenanceRequests: many(maintenanceRequest),
  announcementReads: many(announcementRead),
}));

export const overvisMappingRelations = relations(overvisMapping, ({ one }) => ({
  apartment: one(apartment, {
    fields: [overvisMapping.apartmentId],
    references: [apartment.id],
  }),
}));

export const maintenanceRequestRelations = relations(maintenanceRequest, ({ one }) => ({
  tenant: one(tenantProfile, {
    fields: [maintenanceRequest.tenantId],
    references: [tenantProfile.id],
  }),
  apartment: one(apartment, {
    fields: [maintenanceRequest.apartmentId],
    references: [apartment.id],
  }),
}));

export const announcementRelations = relations(announcement, ({ many }) => ({
  reads: many(announcementRead),
}));

export const announcementReadRelations = relations(announcementRead, ({ one }) => ({
  announcement: one(announcement, {
    fields: [announcementRead.announcementId],
    references: [announcement.id],
  }),
  tenant: one(tenantProfile, {
    fields: [announcementRead.tenantId],
    references: [tenantProfile.id],
  }),
}));
