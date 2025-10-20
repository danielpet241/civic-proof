-- Create storage bucket for credential files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'credentials',
  'credentials',
  false,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
);

-- Allow users to upload their own credential files
CREATE POLICY "Users can upload their own credential files"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'credentials' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to view their own credential files
CREATE POLICY "Users can view their own credential files"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'credentials' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own credential files
CREATE POLICY "Users can delete their own credential files"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'credentials' AND
  auth.uid()::text = (storage.foldername(name))[1]
);