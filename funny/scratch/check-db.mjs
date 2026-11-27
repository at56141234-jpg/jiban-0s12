import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ooiunsbdftqsodemhmeg.supabase.co';
const supabaseKey = 'sb_publishable_LDdIdrvKMXs-TXIpnSGXVg_ML-eV2Ex';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data, error } = await supabase.from('site_settings').select('*').in('key', ['home_signature_lines', 'ceo_name']);
  if (error) {
    console.error('Error:', error);
  } else {
    console.log(JSON.stringify(data, null, 2));
  }
}
check();
