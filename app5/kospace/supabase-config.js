
const SUPABASE_URL = 'https://rygqrzohssndwhhfacux.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_xKDCeFec31xujhZhxh5xpg_HszZiSCK';

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

window.supabaseClient = supabaseClient;

console.log('KosSpace: Supabase client berhasil diinisialisasi.');
