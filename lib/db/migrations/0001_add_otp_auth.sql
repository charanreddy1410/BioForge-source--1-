-- Migration: Add OTP and Phone Authentication to Users Table
-- Date: 2026-05-05
-- Description: Update users table to support OTP-based authentication and phone number

-- Add phone column with unique constraint
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20) UNIQUE;

-- Add OTP authentication columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS otp VARCHAR(6);
ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_expiry TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_attempts INT DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_phone_verified BOOLEAN DEFAULT FALSE;

-- Add forgot password columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS forgot_password_token VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS forgot_password_expiry TIMESTAMP WITH TIME ZONE;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_phone_verified ON users(phone) WHERE is_phone_verified = true;
CREATE INDEX IF NOT EXISTS idx_users_otp_expiry ON users(otp_expiry) WHERE otp IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_forgot_token ON users(forgot_password_token) WHERE forgot_password_token IS NOT NULL;

-- Add comments to columns (optional, for documentation)
COMMENT ON COLUMN users.phone IS 'User phone number for OTP-based authentication';
COMMENT ON COLUMN users.otp IS 'Current 6-digit OTP for authentication';
COMMENT ON COLUMN users.otp_expiry IS 'Timestamp when the OTP expires (10 minutes from generation)';
COMMENT ON COLUMN users.otp_attempts IS 'Number of failed OTP verification attempts';
COMMENT ON COLUMN users.is_phone_verified IS 'Whether the phone number has been verified via OTP';
COMMENT ON COLUMN users.forgot_password_token IS 'Token for password reset flow';
COMMENT ON COLUMN users.forgot_password_expiry IS 'Timestamp when the password reset token expires';
