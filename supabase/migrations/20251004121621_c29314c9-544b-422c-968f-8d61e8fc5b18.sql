-- Create workers table with latitude/longitude
CREATE TABLE public.workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 18 AND age <= 55),
  phone TEXT NOT NULL CHECK (phone ~ '^[6-9][0-9]{9}$'),
  job_types TEXT[] NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  profile_photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read worker profiles (public app)
CREATE POLICY "Anyone can view workers"
  ON public.workers
  FOR SELECT
  USING (true);

-- Allow anyone to insert (worker registration is open)
CREATE POLICY "Anyone can register as worker"
  ON public.workers
  FOR INSERT
  WITH CHECK (true);

-- Create indexes for location queries
CREATE INDEX idx_workers_latitude ON public.workers(latitude);
CREATE INDEX idx_workers_longitude ON public.workers(longitude);

-- Create storage bucket for profile photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('worker-profiles', 'worker-profiles', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for profile photos
CREATE POLICY "Anyone can view profile photos"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'worker-profiles');

CREATE POLICY "Anyone can upload profile photos"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'worker-profiles');