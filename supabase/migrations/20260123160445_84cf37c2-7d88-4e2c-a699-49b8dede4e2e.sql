-- Add 'dropped' to the transformation_status enum
ALTER TYPE transformation_status ADD VALUE IF NOT EXISTS 'dropped';