import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const isValidPlaceholder = (val: string) =>
  !val ||
  val.includes('your-project-id') ||
  val.includes('your-public-anon-key') ||
  val === 'MY_SUPABASE_URL' ||
  val === 'MY_SUPABASE_ANON_KEY';

export const isSupabaseConfigured: boolean =
  Boolean(supabaseUrl && supabaseAnonKey) &&
  !isValidPlaceholder(supabaseUrl) &&
  !isValidPlaceholder(supabaseAnonKey) &&
  (supabaseUrl.startsWith('https://') || supabaseUrl.startsWith('http://'));

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== 'undefined' ? window.location.origin : 'https://sundayojum.com')
).replace(/\/$/, '');

export async function uploadImageToMediaBucket(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPEG, PNG, WebP, or AVIF).');
  }
  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('Image size must be 5 MB or smaller for fast editorial loading.');
  }

  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `articles/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('media').upload(path, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type,
    });
    if (error) {
      throw new Error(`Upload failed: ${error.message}`);
    }
    const { data } = supabase.storage.from('media').getPublicUrl(path);
    return data.publicUrl;
  }

  // Local preview mode fallback: read image as optimized data URL
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}
