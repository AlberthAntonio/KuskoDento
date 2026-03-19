
"use client";

import { useState } from 'react';
import { AuthProvider } from '@/hooks/use-auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';
import { db, User } from '@/lib/db';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft, Building2, ShieldCheck, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { addDays, format } from 'date-fns';

function RegisterContent() {
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: '',
    password: '',
    fullName: '',
    dni: '',
    address: '',
    brandName: ''
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validar si el usuario ya existe
      const allUsers = await db.getAll<User>('users');
      if (allUsers.some(u => u.username === form.username)) {
        toast({ 
          variant: "destructive", 
          title: "Usuario no disponible", 
          description: "Este ID de usuario ya está registrado en nuestra red." 
        });
        setLoading(false);
        return;
      }

      const newClinic: User = {
        id: crypto.randomUUID(),
        username: form.username,
        password: form.password,
        role: 'clinic',
        fullName: form.fullName,
        dni: form.dni,
        address: form.address,
        brandName: form.brandName || form.fullName,
        subscriptionStatus: 'active',
        subscriptionFee: 50, // Tarifa base por defecto
        nextPaymentDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'), // 30 días de prueba
        contractStartDate: format(new Date(), 'yyyy-MM-dd'),
        status: 'inactive',
        primaryColor: '#008080' // Color predeterminado KuskoDento
      };

      await db.put('users', newClinic);
      
      toast({ 
        title: "¡Bienvenido a KuskoDento!", 
        description: "Tu consultorio ha sido registrado. Ya puedes iniciar sesión." 
      });
      
      setTimeout(() => router.push('/login'), 2000);
    } catch (e) {
      toast({ 
        variant: "destructive", 
        title: "Error en el registro", 
        description: "Ocurrió un problema técnico. Inténtalo de nuevo." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 bg-[url('https://images.unsplash.com/photo-1629909613654-28e377c37b09?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center">
      <div className="absolute inset-0 bg-primary/30 backdrop-blur-md"></div>
      
      <Card className="w-full max-w-2xl relative z-10 shadow-2xl border-none rounded-[3rem] overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="h-3 bg-primary" />
        <CardHeader className="space-y-2 text-center pt-12">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-primary/10 rounded-3xl text-primary">
              <Building2 className="w-12 h-12" />
            </div>
          </div>
          <CardTitle className="text-4xl font-black tracking-tighter text-primary">Crea tu Consultorio Digital</CardTitle>
          <CardDescription className="text-lg font-bold text-slate-500">
            Únete a la red líder de odontología en Cusco
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleRegister}>
          <CardContent className="px-10 py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Información Personal */}
              <div className="space-y-6">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary border-b pb-2">Datos del Titular</h3>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nombre Completo del Responsable</Label>
                  <Input 
                    value={form.fullName} 
                    onChange={e => setForm({...form, fullName: e.target.value})} 
                    placeholder="Ej: Dr. Ricardo Palma" 
                    required 
                    className="h-12 rounded-xl bg-slate-50 border-none shadow-inner font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">DNI / RUC</Label>
                  <Input 
                    value={form.dni} 
                    onChange={e => setForm({...form, dni: e.target.value.replace(/\D/g, '').slice(0, 11)})} 
                    placeholder="12345678" 
                    required 
                    className="h-12 rounded-xl bg-slate-50 border-none shadow-inner font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nombre del Consultorio</Label>
                  <Input 
                    value={form.brandName} 
                    onChange={e => setForm({...form, brandName: e.target.value})} 
                    placeholder="Ej: Dental Cusco S.A.C." 
                    className="h-12 rounded-xl bg-slate-50 border-none shadow-inner font-bold"
                  />
                </div>
              </div>

              {/* Credenciales de Acceso */}
              <div className="space-y-6">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary border-b pb-2">Acceso al Sistema</h3>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">ID de Usuario (Único)</Label>
                  <Input 
                    value={form.username} 
                    onChange={e => setForm({...form, username: e.target.value.toLowerCase().trim()})} 
                    placeholder="ej: dentalcusco" 
                    required 
                    className="h-12 rounded-xl bg-slate-50 border-none shadow-inner font-black text-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Contraseña de Seguridad</Label>
                  <Input 
                    type="password" 
                    value={form.password} 
                    onChange={e => setForm({...form, password: e.target.value})} 
                    placeholder="••••••••" 
                    required 
                    className="h-12 rounded-xl bg-slate-50 border-none shadow-inner"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Dirección Física</Label>
                  <Input 
                    value={form.address} 
                    onChange={e => setForm({...form, address: e.target.value})} 
                    placeholder="Ej: Av. El Sol 123, Cusco" 
                    required 
                    className="h-12 rounded-xl bg-slate-50 border-none shadow-inner text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="mt-10 p-6 bg-primary/5 rounded-[2rem] border border-primary/10 flex items-center gap-4">
              <div className="p-3 bg-white rounded-2xl shadow-sm text-primary">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-black uppercase text-primary tracking-widest">Beneficio de Apertura</p>
                <p className="text-[11px] text-muted-foreground font-medium leading-relaxed">
                  Al registrarte hoy, obtienes **30 días de acceso completo** para digitalizar tu clínica sin costo inicial.
                </p>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-6 px-10 pb-12">
            <Button 
              type="submit" 
              className="w-full h-18 text-xl font-black rounded-2xl shadow-2xl shadow-primary/30 py-8 transition-transform active:scale-95" 
              disabled={loading}
            >
              {loading ? (
                <><Loader2 className="w-6 h-6 animate-spin mr-2" /> PROCESANDO ALTA...</>
              ) : (
                'ACTIVAR MI CONSULTORIO DIGITAL'
              )}
            </Button>
            
            <div className="flex justify-center">
              <Button asChild variant="ghost" className="font-black text-muted-foreground gap-2 hover:text-primary">
                <Link href="/login">
                  <ChevronLeft className="w-4 h-4" />
                  VOLVER AL INICIO DE SESIÓN
                </Link>
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <AuthProvider>
      <RegisterContent />
    </AuthProvider>
  );
}
