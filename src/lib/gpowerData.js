import { supabase } from './supabase.js';

export async function getRows(table, ownerId, select='*') {
  const { data, error } = await supabase.from(table).select(select).eq('owner_id', ownerId).order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}
export async function insertRow(table, ownerId, values) {
  const { data, error } = await supabase.from(table).insert({ ...values, owner_id: ownerId }).select().single();
  if (error) throw error;
  return data;
}
export async function updateRow(table, ownerId, id, values) {
  const { data, error } = await supabase.from(table).update(values).eq('id', id).eq('owner_id', ownerId).select().single();
  if (error) throw error;
  return data;
}
export async function deleteRow(table, ownerId, id) {
  const { error } = await supabase.from(table).delete().eq('id', id).eq('owner_id', ownerId);
  if (error) throw error;
}
export async function getCentreSettings(ownerId) {
  const { data, error } = await supabase.from('centre_settings').select('*').eq('owner_id', ownerId).maybeSingle();
  if (error) throw error;
  return data;
}
export async function saveCentreSettings(ownerId, values) {
  const { data, error } = await supabase.from('centre_settings').upsert({ ...values, owner_id: ownerId }, { onConflict: 'owner_id' }).select().single();
  if (error) throw error;
  return data;
}
