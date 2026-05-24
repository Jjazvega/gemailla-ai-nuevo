import React, { useState } from 'react';
import { Mail, MessageSquare, MapPin, Send, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Opens mailto as a simple contact method
    const subject = encodeURIComponent(`Contacto desde GEMAILLA AI — ${form.name}`);
    const body = encodeURIComponent(`Nombre: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
    window.open(`mailto:contacto@gemailla.ai?subject=${subject}&body=${body}`, '_blank');
    setSent(true);
  };

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 animate-fade-in">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-4 h-4 text-[#D4AF37]" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">Estamos aquí para ayudarte</span>
      </div>
      <h1 className="text-3xl font-bold text-foreground mb-2">Contacto</h1>
      <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
        ¿Tienes preguntas sobre GEMAILLA AI, necesitas soporte técnico o quieres conocer nuestros planes 
        para tu empresa? Escríbenos y te respondemos en menos de 24 horas.
      </p>

      {/* Contact methods */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { icon: Mail, label: 'Email', value: 'contacto@gemailla.ai', href: 'mailto:contacto@gemailla.ai', color: 'text-[#D4AF37]', bg: 'bg-[#D4AF37]/10' },
          { icon: MessageSquare, label: 'Soporte', value: 'soporte@gemailla.ai', href: 'mailto:soporte@gemailla.ai', color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { icon: MapPin, label: 'Ubicación', value: 'Ciudad de México, México', href: null, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        ].map((item, i) => (
          <div key={i} className={`rounded-xl border border-white/5 ${item.bg} p-4`}>
            <item.icon className={`w-4 h-4 mb-2 ${item.color}`} />
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{item.label}</p>
            {item.href ? (
              <a href={item.href} className={`text-xs font-medium ${item.color} hover:underline break-all`}>{item.value}</a>
            ) : (
              <p className="text-xs font-medium text-foreground">{item.value}</p>
            )}
          </div>
        ))}
      </div>

      {/* Contact form */}
      <div className="rounded-xl border border-[#D4AF37]/20 bg-card p-6">
        <h2 className="text-sm font-bold text-foreground mb-4">Envíanos un mensaje</h2>

        {sent ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-3">
              <Send className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-sm font-semibold text-foreground mb-1">¡Mensaje preparado!</p>
            <p className="text-xs text-muted-foreground">Tu cliente de correo se abrió con el mensaje listo para enviar.</p>
            <button onClick={() => setSent(false)} className="mt-4 text-xs text-[#D4AF37] hover:underline">Enviar otro mensaje</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Nombre</label>
                <input
                  required
                  type="text"
                  placeholder="Tu nombre"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full text-sm rounded-lg border border-border bg-input px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Email</label>
                <input
                  required
                  type="email"
                  placeholder="tu@email.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className="w-full text-sm rounded-lg border border-border bg-input px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Mensaje</label>
              <textarea
                required
                rows={4}
                placeholder="¿En qué podemos ayudarte?"
                value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                className="w-full text-sm rounded-lg border border-border bg-input px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 resize-none"
              />
            </div>
            <Button type="submit" className="bg-[#D4AF37] text-black hover:bg-[#D4AF37]/90 font-bold gap-2">
              <Send className="w-4 h-4" /> Enviar mensaje
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}