-- Add DELETE policy to sharing_logs table
CREATE POLICY "Users can delete their own sharing logs"
ON public.sharing_logs
FOR DELETE
USING (auth.uid() = user_id);

-- Add DELETE policy to profiles table for GDPR compliance
CREATE POLICY "Users can delete their own profile"
ON public.profiles
FOR DELETE
USING (auth.uid() = id);