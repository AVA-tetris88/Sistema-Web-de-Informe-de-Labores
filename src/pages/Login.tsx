import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useNavigate } from 'react-router-dom'; // <-- 1. Importar useNavigate
import { supabase } from '../lib/supabaseClient';

interface LoginFormInputs {
    email: string;
    password: string;
}

export default function Login() {
    const [authError, setAuthError] = useState<string | null>(null);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormInputs>();

    const onSubmit: SubmitHandler<LoginFormInputs> = async (formData) => {
        setAuthError(null);

        const { error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
        });

        if (error) {
        if (error.message === 'Invalid login credentials') {
            setAuthError('Correo electrónico o contraseña incorrectos.');
        } else {
            setAuthError(error.message);
        }
        return;
        }

        // 3. Redirigir a la nueva página si el login fue exitoso
        navigate('/inicio');
    };

    return (
        <div style={{ maxWidth: '400px', margin: '2rem auto' }}>
        <h2>Iniciar Sesión</h2>

        {authError && (
            <div style={{ color: 'red', marginBottom: '1rem' }}>
            {authError}
            </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="email">Correo electrónico</label>
            <input
                id="email"
                type="email"
                placeholder="profesor@tec.ac.cr"
                {...register('email', {
                required: 'El correo electrónico es obligatorio',
                pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Ingresa un formato de correo válido',
                },
                })}
            />
            {errors.email && (
                <span style={{ color: 'red', fontSize: '0.85rem' }}>
                {errors.email.message}
                </span>
            )}
            </div>

            <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="password">Contraseña</label>
            <input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password', {
                required: 'La contraseña es obligatoria',
                minLength: {
                    value: 6,
                    message: 'La contraseña debe tener al menos 6 caracteres',
                },
                })}
            />
            {errors.password && (
                <span style={{ color: 'red', fontSize: '0.85rem' }}>
                {errors.password.message}
                </span>
            )}
            </div>

            <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Ingresando...' : 'Entrar'}
            </button>
        </form>
        </div>
    );
}