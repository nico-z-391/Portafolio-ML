/* 
create context = crea un contexto para pasar datos entre componentes sin pasar props
useState = hook para manejar los estados cambiantes
useEffect = hook para ejecutar codigo cuando el componente se monte o cambie
ReactNode = tipo que significa que se renderizara cualquier cosa que sea renderizzable por react
*/
import React, {createContext, useState, useEffect} from 'react';
import type { ReactNode } from 'react';
import type {User, AuthContextType} from '../interfaces/User'

/*
createContext = crea el contexto, el tipo puede ser createContextType o indefinido
el (undefined) es el valor inicial antes de que el provider lo proporcione
con el export lo hacemos disponible para otros archivos
*/
export const AuthContext = createContext<AuthContextType | undefined > (undefined);

/*
AuthProvider es un componente que va a envolver otros componentes
React.FC significa "Functional Component"
{ children: ReactNode } — acepta componentes hijos dentro suyo
children es lo que va dentro: <AuthProvider><Login /></AuthProvider> — 
<Login /> es el children
*/
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {

    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // con [] hacemos que se ejecute solo una vez cuando el componente se monte, no de nuevo
    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            setAccessToken(token);
            const savedUser = localStorage.getItem('user');
            if (savedUser) {
                try {
                    setUser(JSON.parse(savedUser));
                } catch (error) {
                    localStorage.removeItem('user');
                }
            }
        }
    }, []);

    // con async hacems que la funcion espere la respuesta del servidor
    // con await esperamos la repsuesta antes de coninuar con los procesos
    const login = async (email: string, password:string) => {
        const response = await fetch('http://127.0.0.1:8000/auth/login/', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'}, //  le dice al servidor "voy a enviar JSON"
            body: JSON.stringify({email, password}) // convierte el objeto a texto JSON
        });
        
        const data = await response.json(); // { access: "token...", refresh: "token...", email: "..." }
        setAccessToken(data.access); // Actualizamos el estado React con el token que Django envió
        setUser(data.user); // Actualizamos el estado React con el usuario que Django envió
        localStorage.setItem('access_token', data.access); // El navegador guarda el token en su almacenamiento local (para que persista)
        localStorage.setItem('refresh_token', data.refresh); // guardamos refresh_token en localStorage
        localStorage.setItem('user', JSON.stringify(data.user)); // Guardamos el usuario en localStorage, convertido a JSON
    };

    // el register recibe estos 4 parametros y hace post a la url, no guarda token porque eso lo hace el login
    const register = async (email: string, username: string, password: string, passwordConfirm: string) => {
        await fetch('http://127.0.0.1:8000/auth/register/', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({email, username, password, password_confirm: passwordConfirm}),
        });
    };

    const logout = () => {
        setUser(null); // borra al usuario del estado
        setAccessToken(null); // borra el token del estado
        localStorage.removeItem('access_token'); // borra el token del navegador
        localStorage.removeItem('user'); // borra el usuario del navegador
    };

    // funcion que refresca el token de acceso
    const refreshAccessToken = async () => {
        // Obtiene refresh_token del localStorage
        const refreshToken = localStorage.getItem('refresh_token')

        // Si falla, desloguea
        if (!refreshToken) {
            logout();
            return false;      
        }

        // Hace POST a Django con el refresh_token
        try {
            const response = await fetch('http://127.0.0.1:8000/auth/token/refresh/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: refreshToken }),
        });

        // Recibe nuevo access_token
        const data = await response.json();

        // Guarda en estado y localStorage
        setAccessToken(data.access);
        return true;

        // Si falla, desloguea
        } catch {
            logout();
            return false;
        }
    };

    // agregando estado para que cargue el token antes de que redirija ProtectedRoute
    useEffect(() => {
        const token = localStorage.getItem('access_token');
        
        if (token) {
            setAccessToken(token);
            const savedUser = localStorage.getItem('user');

            if (savedUser) {
                try {
                    setUser(JSON.parse(savedUser));
                } catch (error) {
                    localStorage.removeItem('user');    
                }
            }
        }
        setLoading(false); 
    }, []);

    // estado para refrescar el token
    useEffect(() => {
        console.log('Intervalo de Actualización. Token:', !!accessToken);        
        if (!accessToken) return; // si no hay token, no hace nada

        let intervalId: any;
        
        // Espera 2 segundos antes de crear el intervalo
        const timeoutId = setTimeout(() => {
            intervalId = setInterval(() => {
                console.log('Refreshing token...');
                refreshAccessToken(); // renueva el token automaticamente
            }, 240000); // se ejecuta cada 240 segundos (cada 4 minutos se setea el token)
        }, 2000);  // 2 segundos de delay

        return () => {
            clearTimeout(timeoutId);
            if (intervalId) clearInterval(intervalId);
        };
    }, [accessToken]);

    /*
    Provider proporciona datos a os componentes dentro
    value contiene todos los datos y funciones
    !!accessToken convierte el token a boolean (true si hay token, false si no lo hay)
    children renderiza los componentes dentro del provider
    */
    return (
        <AuthContext.Provider value={{user, accessToken, login, register, logout, refreshAccessToken, isAuthenticated: !!accessToken, loading}}>
            {children}
        </AuthContext.Provider>
    );
};

// hook para utilizar el contexto creado
export const useAuth = () => {
    const context = React.useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe usarse dentro de AuthProvider');
    }
    return context;
};