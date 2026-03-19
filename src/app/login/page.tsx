
"use client";

import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';
import { AlertCircle, Lock, UserPlus } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';

function LoginContent() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const { login, lockoutUntil } = useAuth();
  const router = useRouter();

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const checkLockout = () => {
      const now = Date.now();
      if (lockoutUntil > now) {
        setRemainingSeconds(Math.ceil((lockoutUntil - now) / 1000));
        timer = setTimeout(checkLockout, 1000);
      } else {
        setRemainingSeconds(0);
      }
    };

    checkLockout();
    return () => clearTimeout(timer);
  }, [lockoutUntil]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (remainingSeconds > 0) return;
    
    setError('');
    const result = await login(username, password);
    if (result.success) {
      router.push('/dashboard');
    } else {
      setError(result.message || 'Credenciales incorrectas');
    }
  };

  const isLocked = remainingSeconds > 0;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 bg-[url('https://images.unsplash.com/photo-1598256989800-fe5f95da9787?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center">
      <div className="absolute inset-0 bg-primary/40 backdrop-blur-sm"></div>
      
      <Card className="w-full max-w-md relative z-10 shadow-2xl border-none rounded-[2.5rem] overflow-hidden animate-in fade-in zoom-in duration-500">
        <div className="h-2 bg-primary" />
        <CardHeader className="space-y-1 text-center pt-10">
          <div className="w-20 h-20 bg-primary rounded-3xl mx-auto mb-6 flex items-center justify-center text-primary-foreground shadow-xl ring-4 ring-primary/10">
             <span className="text-4xl font-black">K</span>
          </div>
          <CardTitle className="text-4xl font-black tracking-tighter text-primary">KuskoDento</CardTitle>
          <CardDescription className="text-base font-bold text-slate-500 uppercase tracking-widest pt-2">
            Gestión Odontológica Profesional
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-6 px-8 py-6">
            {error && !isLocked && (
              <Alert variant="destructive" className="rounded-2xl border-none bg-red-50 text-red-800">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <AlertDescription className="font-bold">{error}</AlertDescription>
              </Alert>
            )}

            {isLocked && (
              <Alert variant="destructive" className="rounded-2xl border-none bg-amber-50 text-amber-800 animate-pulse">
                <Lock className="h-5 w-5 text-amber-600" />
                <AlertTitle className="font-black uppercase tracking-widest text-[10px]">Acceso Bloqueado</AlertTitle>
                <AlertDescription className="font-bold">
                  Por seguridad, el sistema está bloqueado. Reintente en {remainingSeconds} segundos.
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-3">
              <Label htmlFor="username" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Usuario</Label>
              <Input 
                id="username" 
                type="text" 
                placeholder="Ingresa tu ID de usuario" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={isLocked}
                className="h-14 rounded-2xl bg-slate-50 border-none shadow-inner text-lg focus:bg-white transition-all"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Contraseña</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLocked}
                className="h-14 rounded-2xl bg-slate-50 border-none shadow-inner text-lg focus:bg-white transition-all"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 px-8 pb-10">
            <Button 
              className="w-full text-xl font-black h-16 rounded-2xl shadow-2xl shadow-primary/20 transition-transform active:scale-95" 
              type="submit"
              disabled={isLocked}
            >
              {isLocked ? `BLOQUEADO (${remainingSeconds}s)` : 'INICIAR SESIÓN'}
            </Button>
            
            <div className="relative w-full flex items-center justify-center py-2">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200" /></div>
              <span className="relative bg-white px-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">¿Nuevo consultorio?</span>
            </div>

            <Button asChild variant="outline" className="w-full h-14 rounded-2xl border-2 font-black gap-2 hover:bg-primary/5 hover:text-primary transition-all">
              <Link href="/register">
                <UserPlus className="w-5 h-5" />
                SOLICITAR ACCESO / REGISTRO
              </Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
      
      <p className="mt-8 text-white/60 text-xs font-bold uppercase tracking-[0.3em] relative z-10">
        © {new Date().getFullYear()} KuskoDento • Cusco, Perú
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginContent />
    </AuthProvider>
  );
}
