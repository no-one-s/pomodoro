import { supabase } from "../lib/supabaseClient";

export async function signup(email, password, name) {

    const { data, error } = await supabase.auth.signUp({
        email,
        password,

        options: {
            data: {
                full_name: name
            }
        }
    });

    if (error) {
        throw error;
    }

    return data;
}

export async function login(email, password) {

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        throw error;
    }

    return data;
}

export async function logout() {

    const { error } = await supabase.auth.signOut();

    if (error) {
        throw error;
    }
}

export async function getCurrentSession() {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    return data.session;
}


export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;

    return data.user;
}