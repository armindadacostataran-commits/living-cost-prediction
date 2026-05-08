import { createClient } from '@supabase/supabase-js';

// Ini alamat database kamu
const supabaseUrl = 'https://zbksbasdegszthytdkst.supabase.co';

// Ini kunci akses anonim kamu (ey...)
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpia3NiYXNkZWdzenRoeXRka3N0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3MTE4OTAsImV4cCI6MjA5MjI4Nzg5MH0.oJzn8T5vyimNmTuxaxiFGkXnd3_3KCGnNjYdv28hNNY';

export const supabase = createClient(supabaseUrl, supabaseKey);