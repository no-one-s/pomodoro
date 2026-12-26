import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

import {
    signup as signupService,
    login as loginService,
    logout as logoutService
} from "../services/authService";


const AuthContext = createContext(null);


export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Listen for authentication changes
    useEffect(() => {

        const { data: { subscription } } =
            supabase.auth.onAuthStateChange((event, session) => {

                setUser(session?.user ?? null);
                setLoading(false);

            });

        supabase.auth.getSession().then(({ data }) => {
            setUser(data.session?.user ?? null)
            setLoading(false)
        }).catch(() => setLoading(false))

        return () => {
            subscription.unsubscribe();
        };

    }, []);


    // Signup
    async function signup(email, password, name) {
        return await signupService(email, password, name);
    }


    // Login
    async function login(email, password) {
        return await loginService(email, password);
    }


    // Logout
    async function logout() {
        return await logoutService();
    }


    const isAuthenticated = !!user;


    const value = {
        user,
        loading,
        isAuthenticated,
        signup,
        login,
        logout
    };


    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );

}


// Custom hook
export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}