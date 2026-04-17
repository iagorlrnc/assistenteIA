-- Enable the UUID extension simply if not available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create the spreadsheets table securely
CREATE TABLE public.spreadsheets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Turn on Row Level Security (RLS)
ALTER TABLE public.spreadsheets ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only CREATE their own spreadsheets
CREATE POLICY "Users can create their own spreadsheets"
ON public.spreadsheets
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only READ their own spreadsheets
CREATE POLICY "Users can access their own spreadsheets"
ON public.spreadsheets
FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Users can only DELETE their own spreadsheets
CREATE POLICY "Users can delete their own spreadsheets"
ON public.spreadsheets
FOR DELETE
USING (auth.uid() = user_id);

-- (Update option omitted generally since we treat uploaded sheets as immutable entities in this scope, but could be added if needed)
