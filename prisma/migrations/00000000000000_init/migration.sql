-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "email_encrypted" TEXT,
    "email_hash" TEXT,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gender" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "encryption_keys" (
    "id" UUID NOT NULL,
    "scope_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "wrapped_key" BYTEA NOT NULL,
    "wrapping_key_name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "encryption_keys_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_hash_key" ON "users"("email_hash");

-- CreateIndex
CREATE INDEX "encryption_keys_wrapping_key_name_idx" ON "encryption_keys"("wrapping_key_name");

-- CreateIndex
CREATE UNIQUE INDEX "encryption_keys_scope_id_version_key" ON "encryption_keys"("scope_id", "version");
