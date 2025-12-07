// src/utils/isAdmin.js
import { supabase } from "../supabaseClient";

/**
 * Retorna true se o userId estiver presente na tabela admins.
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
export async function isAdmin(userId) {
  if (!userId) return false;
  const { data, error } = await supabase
    .from("admins")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("isAdmin error:", error);
    return false;
  }
  return !!data;
}
