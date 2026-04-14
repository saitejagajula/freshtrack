import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://cxarptdngbauhlrdbexe.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN4YXJwdGRuZ2JhdWhscmRiZXhlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUxNTk3ODAsImV4cCI6MjA5MDczNTc4MH0.yTXSTTpjb-gEt43bbSR3-ZEx1cIetDufTEY9mdzqPR0';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
