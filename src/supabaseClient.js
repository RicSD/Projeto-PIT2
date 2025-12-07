// src/supabaseClient.js
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://nuuuibrssufskdibozky.supabase.co";
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im51dXVpYnJzc3Vmc2tkaWJvemt5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI3MzQ4NjYsImV4cCI6MjA3ODMxMDg2Nn0.sHdBWGArtCq3t4nrm_oMqqAoK_X9u_6sqBYDO6L3WiY'; // chave pública do Supabase


export const supabase = createClient(supabaseUrl, supabaseKey);

if (typeof window !== "undefined") {
  window.supabase = supabase;
}
