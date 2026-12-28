import { supabase } from '../lib/supabaseClient';

// Admin login uses Supabase Auth. Passwords are checked by Supabase and never
// stored in this code. Being signed in is not enough: the account must also be
// listed in the admin_users table, which the database checks through is_admin().

const NOT_CONNECTED = 'Admin login is unavailable because the database is not connected.';

const checkIsAdmin = async () => {
  const { data, error } = await supabase.rpc('is_admin');
  if (error) throw new Error('Could not check admin access. Please try again.');
  return data === true;
};

export const login = async (email, password) => {
  if (!supabase) throw new Error(NOT_CONNECTED);
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) {
    throw new Error(error.code === 'invalid_credentials' ? 'Incorrect email or password.' : error.message);
  }
  try {
    if (!(await checkIsAdmin())) throw new Error('This account does not have admin access.');
  } catch (err) {
    await supabase.auth.signOut({ scope: 'local' });
    throw err;
  }
};

// Returns the signed-in admin, or null. The session is verified by the server.
export const getAdmin = async () => {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return (await checkIsAdmin()) ? data.user : null;
};

export const logout = async () => {
  await supabase?.auth.signOut({ scope: 'local' });
};

export const sendPasswordReset = async (email) => {
  if (!supabase) throw new Error(NOT_CONNECTED);
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/admin/reset-password`
  });
  if (error) throw new Error(error.message);
};

export const MIN_PASSWORD_LENGTH = 12;

export const setNewPassword = async (password) => {
  if (!supabase) throw new Error(NOT_CONNECTED);
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(error.message);
};

export const changePassword = async (currentPassword, newPassword) => {
  if (!supabase) throw new Error(NOT_CONNECTED);
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error('Your login has expired. Please sign in again.');
  const { error } = await supabase.auth.signInWithPassword({ email: data.user.email, password: currentPassword });
  if (error) {
    throw new Error(error.code === 'invalid_credentials' ? 'Your current password is incorrect.' : error.message);
  }
  await setNewPassword(newPassword);
};
