-- Add profile_picture_url column to contacts table
ALTER TABLE public.contacts 
ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;