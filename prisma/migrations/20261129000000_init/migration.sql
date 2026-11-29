CREATE EXTENSION IF NOT EXISTS citext;

CREATE TYPE "UserRoleType" AS ENUM ('ROOM_SEEKER', 'TENANT', 'GROUP_RENTAL_SEEKER', 'PROPERTY_OWNER', 'PROPERTY_MANAGER', 'CORPORATE_RELOCATION_MANAGER', 'ADMIN', 'SUPER_ADMIN');
CREATE TYPE "PropertyStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'PAUSED', 'RENTED', 'ARCHIVED');
CREATE TYPE "PropertyType" AS ENUM ('APARTMENT', 'INDEPENDENT_HOUSE', 'CO_LIVING');
CREATE TYPE "RoomType" AS ENUM ('PRIVATE_ROOM', 'SHARED_ROOM', 'ENTIRE_APARTMENT');
CREATE TYPE "FurnishingType" AS ENUM ('FURNISHED', 'SEMI_FURNISHED', 'UNFURNISHED');

CREATE TABLE "User" ("id" UUID NOT NULL, "email" CITEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "User_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE TABLE "Profile" ("id" UUID NOT NULL, "userId" UUID NOT NULL, "fullName" VARCHAR(120), "avatarPath" VARCHAR(512), "city" VARCHAR(120), "preferredLocalities" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[], "occupation" VARCHAR(160), "monthlyBudget" DECIMAL(12,2), "moveInDate" DATE, "preferredRoomType" "RoomType", "completionPercent" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Profile_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Profile_userId_key" ON "Profile"("userId");

CREATE TABLE "UserRole" ("id" UUID NOT NULL, "userId" UUID NOT NULL, "role" "UserRoleType" NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "UserRole_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "UserRole_userId_role_key" ON "UserRole"("userId", "role");
CREATE INDEX "UserRole_role_idx" ON "UserRole"("role");

CREATE TABLE "Property" ("id" UUID NOT NULL, "creatorId" UUID NOT NULL, "title" VARCHAR(180) NOT NULL, "description" TEXT NOT NULL, "city" VARCHAR(120) NOT NULL, "locality" VARCHAR(120) NOT NULL, "approximateArea" VARCHAR(255), "propertyType" "PropertyType" NOT NULL, "roomType" "RoomType" NOT NULL, "monthlyRent" DECIMAL(12,2) NOT NULL, "securityDeposit" DECIMAL(12,2) NOT NULL, "maintenance" DECIMAL(12,2), "furnishing" "FurnishingType" NOT NULL, "availableFrom" DATE NOT NULL, "occupantCount" INTEGER NOT NULL DEFAULT 0, "houseRules" TEXT, "status" "PropertyStatus" NOT NULL DEFAULT 'DRAFT', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Property_pkey" PRIMARY KEY ("id"));
CREATE INDEX "Property_status_city_locality_idx" ON "Property"("status", "city", "locality");
CREATE INDEX "Property_status_monthlyRent_idx" ON "Property"("status", "monthlyRent");
CREATE INDEX "Property_creatorId_status_idx" ON "Property"("creatorId", "status");
CREATE INDEX "Property_availableFrom_idx" ON "Property"("availableFrom");

CREATE TABLE "PropertyMedia" ("id" UUID NOT NULL, "propertyId" UUID NOT NULL, "storagePath" VARCHAR(512) NOT NULL, "altText" VARCHAR(180), "mediaType" VARCHAR(40) NOT NULL, "sortOrder" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "PropertyMedia_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "PropertyMedia_propertyId_sortOrder_key" ON "PropertyMedia"("propertyId", "sortOrder");
CREATE INDEX "PropertyMedia_propertyId_idx" ON "PropertyMedia"("propertyId");

CREATE TABLE "Amenity" ("id" UUID NOT NULL, "slug" VARCHAR(80) NOT NULL, "label" VARCHAR(120) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "Amenity_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "Amenity_slug_key" ON "Amenity"("slug");

CREATE TABLE "PropertyAmenity" ("propertyId" UUID NOT NULL, "amenityId" UUID NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "PropertyAmenity_pkey" PRIMARY KEY ("propertyId", "amenityId"));
CREATE INDEX "PropertyAmenity_amenityId_idx" ON "PropertyAmenity"("amenityId");

CREATE TABLE "SavedProperty" ("id" UUID NOT NULL, "userId" UUID NOT NULL, "propertyId" UUID NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "SavedProperty_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "SavedProperty_userId_propertyId_key" ON "SavedProperty"("userId", "propertyId");
CREATE INDEX "SavedProperty_userId_createdAt_idx" ON "SavedProperty"("userId", "createdAt");

ALTER TABLE "Profile" ADD CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Property" ADD CONSTRAINT "Property_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PropertyMedia" ADD CONSTRAINT "PropertyMedia_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PropertyAmenity" ADD CONSTRAINT "PropertyAmenity_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PropertyAmenity" ADD CONSTRAINT "PropertyAmenity_amenityId_fkey" FOREIGN KEY ("amenityId") REFERENCES "Amenity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SavedProperty" ADD CONSTRAINT "SavedProperty_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SavedProperty" ADD CONSTRAINT "SavedProperty_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;
