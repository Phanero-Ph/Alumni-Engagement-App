import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tqguhjxhifdvncnzlfzh.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxZ3VoanhoaWZkdm5jbnpsZnpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY3Mjg1MjgsImV4cCI6MjA2MjMwNDUyOH0.1CdSbSZEsqWdh2G9q8Jg4K3DOMFizV4RozIbj1VY1Pk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);