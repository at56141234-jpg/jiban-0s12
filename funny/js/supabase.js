/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — Data Layer (Supabase + Offline Fallback)
   
   When Supabase credentials are configured AND the CDN is loaded,
   all data operations go to the live cloud database.
   
   Otherwise, the site gracefully falls back to default-data.js
   so all sample images, texts, and content remain visible.
   ═══════════════════════════════════════════════════════════════ */

import { defaultData } from './default-data.js';

// ⚠️ ACTION REQUIRED: Enter your Supabase Project URL and Anon Key here:
const SUPABASE_URL = 'https://ooiunsbdftqsodemhmeg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_LDdIdrvKMXs-TXIpnSGXVg_ML-eV2Ex';

// Detect if Supabase is properly configured
const isConfigured = SUPABASE_URL !== 'YOUR_SUPABASE_URL_HERE' && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY_HERE';

// Create Supabase client only if CDN is loaded AND credentials are set
export const supabase = (isConfigured && window.supabase) 
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) 
  : null;

export const USE_MOCK_DATA = !supabase;

if (!supabase) {
  console.info('%c[LightCraft] Running in offline mode with sample data. Configure Supabase credentials in js/supabase.js to enable live cloud sync.', 'color: #c9a8e0; font-weight: bold;');
}

// ═══════════════════════════════════════════════════════════════
// CRUD Operations (with default-data fallback)
// ═══════════════════════════════════════════════════════════════

export const fetchSection = async (table, filters = {}) => {
  // ── OFFLINE FALLBACK: return data from default-data.js ──
  if (!supabase) {
    if (defaultData[table] !== undefined) {
      let result = defaultData[table];
      
      // Apply filters to array data
      if (Array.isArray(result) && Object.keys(filters).length > 0) {
        result = result.filter(item => {
          return Object.entries(filters).every(([k, v]) => item[k] === v);
        });
      }
      
      return result;
    }
    return ['global', 'home', 'about', 'pages', 'ceo'].includes(table) ? {} : [];
  }

  // ── LIVE SUPABASE MODE ──
  try {
    // Handling site_settings groups (home, about, global, pages)
    if (['global', 'home', 'about', 'pages'].includes(table)) {
      const { data, error } = await supabase.from('site_settings').select('*');
      if (error) throw error;
      
      let obj = {};
      data.forEach(row => {
        let key = row.key;
        if (table !== 'pages' && key.startsWith(`${table}_`)) {
           key = key.replace(`${table}_`, '');
           let val = row.value;
           try { if (row.type === 'json' && typeof val === 'string') val = JSON.parse(val); } catch(e){}
           obj[key] = val;
        } else if (table === 'pages' && !key.startsWith('global_') && !key.startsWith('home_') && !key.startsWith('about_') && !key.startsWith('ceo_')) {
           let val = row.value;
           try { if (row.type === 'json' && typeof val === 'string') val = JSON.parse(val); } catch(e){}
           obj[key] = val;
        }
      });
      
      // If DB is connected but empty, fall back to default data to prevent blank pages
      if (Object.keys(obj).length === 0 && defaultData[table] !== undefined) {
         return defaultData[table];
      }
      
      return obj;
    }

    // CEO table — read directly (not from site_settings)
    if (table === 'ceo') {
      const { data, error } = await supabase.from('ceo').select('*').limit(1).single();
      if (error) {
        // If no ceo row, fall back to default
        return defaultData['ceo'] || {};
      }
      return data || defaultData['ceo'] || {};
    }

    // Normal Tables
    let query = supabase.from(table).select('*');
    if (Object.keys(filters).length > 0) {
      Object.entries(filters).forEach(([k, v]) => { query = query.eq(k, v); });
    }
    
    // Default Ordering
    if (['team_members', 'services', 'portfolio_projects', 'testimonials', 'packages', 'package_addons'].includes(table)) {
      query = query.order('display_order', { ascending: true });
    } else if (table === 'finance_entries' || table === 'lead_notes') {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error } = await query;
    if (error) throw error;
    
    // If DB is connected but empty, fall back to default data to prevent blank pages
    if (data.length === 0 && defaultData[table] !== undefined) {
      // Small caveat: this means you can't delete the last item until you add a new one, 
      // but it prevents the entire site from breaking during initial setup.
      return defaultData[table];
    }
    
    return data;
  } catch (err) {
    console.error(`Error fetching ${table}:`, err);
    // Fallback to default data on network error
    if (defaultData[table] !== undefined) return defaultData[table];
    return ['global', 'home', 'about', 'pages', 'ceo'].includes(table) ? {} : [];
  }
};

export const fetchSingleRecord = async (table, filters = {}) => {
  const results = await fetchSection(table, filters);
  if (Array.isArray(results)) return results[0] || null;
  return results;
};

export const insertRecord = async (table, record) => {
  if (!supabase) {
    console.warn('[LightCraft] Supabase not configured. Insert operation saved locally only.');
    if (Array.isArray(defaultData[table])) {
      record.id = record.id || `local-${Date.now()}`;
      record.created_at = new Date().toISOString();
      defaultData[table].push(record);
      return [record];
    }
    return [record];
  }
  try {
    const { data, error } = await supabase.from(table).insert(record).select();
    if (error) throw error;
    
    // Log activity
    if (data && data[0]) {
      supabase.from('activity_log').insert({ action: 'INSERT', table_name: table, record_id: data[0].id }).then().catch(()=>{});
    }
    
    return data;
  } catch (err) {
    console.error("Insert failed:", err);
    throw err;
  }
};

export const updateRecord = async (table, id, updates) => {
  if (!supabase) {
    console.warn('[LightCraft] Supabase not configured. Update operation saved locally only.');
    if (['global', 'home', 'about', 'pages'].includes(table)) {
      if (defaultData[table]) Object.assign(defaultData[table], updates);
      return updates;
    }
    if (Array.isArray(defaultData[table]) || table === 'ceo') {
      const idx = Array.isArray(defaultData[table]) ? defaultData[table].findIndex(r => r.id === id) : 0;
      if (idx !== -1 && defaultData[table]) {
        if (Array.isArray(defaultData[table])) Object.assign(defaultData[table][idx], updates);
        else Object.assign(defaultData[table], updates);
      }
    }
    return updates;
  }

  try {
    // CEO: write directly to the ceo table
    if (table === 'ceo') {
      let targetId = id;
      if (!targetId) {
        const { data: existing } = await supabase.from('ceo').select('id').limit(1).single();
        targetId = existing ? existing.id : '6be633f8-4504-4e78-bad6-d184061a52ba';
      }
      const { data, error } = await supabase.from('ceo').update(updates).eq('id', targetId).select();
      if (error) throw error;
      supabase.from('activity_log').insert({ action: 'UPDATE', table_name: 'ceo', record_id: targetId }).then().catch(()=>{});
      return data;
    }

    // site_settings groups (home, about, global, pages)
    if (['global', 'home', 'about', 'pages'].includes(table)) {
      for (const [key, value] of Object.entries(updates)) {
        const dbKey = (table === 'pages' || key.startsWith(`${table}_`)) ? key : `${table}_${key}`;
        const dbType = typeof value === 'object' ? 'json' : (key.includes('image') || key.includes('url') ? 'image_url' : 'text');
        const dbValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        await supabase.from('site_settings').upsert({ key: dbKey, value: dbValue, type: dbType }, { onConflict: 'key' });
      }
      supabase.from('activity_log').insert({ action: 'UPDATE', table_name: 'site_settings', record_id: table }).then().catch(()=>{});
      return updates;
    }

    // Version snapshot for regular tables
    if (id) {
      const { data: oldData } = await supabase.from(table).select('*').eq('id', id).single();
      if (oldData) {
        supabase.from('content_versions').insert({
          table_name: table, record_id: id, data_snapshot: oldData, version: Date.now()
        }).then().catch(e => console.warn('Version history not configured', e));
      }
    }

    const { data, error } = await supabase.from(table).update(updates).eq('id', id).select();
    if (error) throw error;
    supabase.from('activity_log').insert({ action: 'UPDATE', table_name: table, record_id: id }).then().catch(()=>{});
    return data;
  } catch (err) {
    console.error("Update failed:", err);
    throw err;
  }
};

export const deleteRecord = async (table, id) => {
  if (!supabase) {
    console.warn('[LightCraft] Supabase not configured. Delete operation is local only.');
    if (Array.isArray(defaultData[table])) {
      defaultData[table] = defaultData[table].filter(r => r.id !== id);
    }
    return true;
  }
  try {
    // Attempt version snapshot before delete
    const { data: oldData } = await supabase.from(table).select('*').eq('id', id).single();
    if (oldData) {
      supabase.from('content_versions').insert({
        table_name: table,
        record_id: id,
        data_snapshot: oldData,
        version: Date.now()
      }).then().catch(()=>{});
    }

    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw error;
    
    // Log activity
    supabase.from('activity_log').insert({ action: 'DELETE', table_name: table, record_id: id }).then().catch(()=>{});
    
    return true;
  } catch (err) {
    console.error("Delete failed:", err);
    throw err;
  }
};

// ═══════════════════════════════════════════════════════════════
// MEDIA UPLOAD API (Supabase Storage + Client Compression)
// ═══════════════════════════════════════════════════════════════

const compressImage = async (file, maxWidth = 1920, quality = 0.85) => {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return file;
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          resolve(new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".webp", {
            type: 'image/webp',
            lastModified: Date.now()
          }));
        }, 'image/webp', quality);
      };
    };
  });
};

export const uploadMedia = async (rawFile, folder = 'general') => {
  const file = await compressImage(rawFile);
  
  if (!supabase) {
    // Offline fallback: create a local object URL
    const localUrl = URL.createObjectURL(file);
    console.warn('[LightCraft] Supabase not configured. Using local preview URL (not permanent).');
    return { url: localUrl, filepath: `local/${file.name}` };
  }
  
  // Ensure the bucket exists and is public in your Supabase dashboard! (Bucket name: 'media')
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
  const filePath = `${folder}/${fileName}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from('media')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) throw uploadError;

    // Get public URL
    const { data } = supabase.storage.from('media').getPublicUrl(filePath);
    
    // Log it to media_library table
    await supabase.from('media_library').insert({
      filename: fileName,
      file_url: data.publicUrl,
      file_type: 'image',
      mime_type: file.type,
      file_size: file.size,
      folder: folder
    });

    return { url: data.publicUrl, filepath: filePath };
  } catch (err) {
    console.error('Upload failed:', err);
    throw err;
  }
};

export const deleteMedia = async (filepath) => {
  if (!supabase) {
    console.warn('[LightCraft] Supabase not configured. Cannot delete media.');
    return true;
  }
  try {
    const { error } = await supabase.storage.from('media').remove([filepath]);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Delete media failed:', err);
    throw err;
  }
};

// ═══════════════════════════════════════════════════════════════
// REAL-TIME SYNC (Supabase Channels) — only when live
// ═══════════════════════════════════════════════════════════════

if (supabase) {
  const channel = supabase.channel('schema-db-changes')
    .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
      console.log('Realtime Update:', payload);
      const table = payload.table;
      
      if (table === 'site_settings') {
        window.dispatchEvent(new CustomEvent('realtime_home', { detail: { event: 'UPDATE' } }));
        window.dispatchEvent(new CustomEvent('realtime_about', { detail: { event: 'UPDATE' } }));
        window.dispatchEvent(new CustomEvent('realtime_global', { detail: { event: 'UPDATE' } }));
      } else {
        window.dispatchEvent(new CustomEvent(`realtime_${table}`, { detail: { event: payload.eventType, new: payload.new, old: payload.old } }));
      }
    })
    .subscribe();
}

// ═══════════════════════════════════════════════════════════════
// AUTH (supports both Supabase Auth and local fallback)
// ═══════════════════════════════════════════════════════════════

export const mockAuth = {
  signIn: async (accessId, password) => {
    // 1. Check Hardcoded Admin Credentials First (Bypass)
    const VALID_ID = 'Dipa@123';
    const VALID_PASS = '2066116';

    if (accessId === VALID_ID && password === VALID_PASS) {
      const session = { user: { email: accessId, id: 'admin-1' }, access_token: 'lc-secure-token' };
      sessionStorage.setItem('lc_session', JSON.stringify(session));
      return session;
    }

    // 2. If not hardcoded admin, attempt Supabase Auth
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: accessId,
        password: password
      });
      if (error) throw error;
      return data.session;
    }
    
    throw new Error('Invalid Access ID or Password. Authorization denied.');
  },
  signOut: async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    sessionStorage.removeItem('lc_session');
  },
  getSession: async () => {
    // Check local session bypass first
    const localSession = sessionStorage.getItem('lc_session');
    if (localSession) return JSON.parse(localSession);

    // Fallback to Supabase Auth
    if (supabase) {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session) return null;
      return data.session;
    }
    
    return null;
  }
};

