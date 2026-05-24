import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const BANNER_KEY = 'gemailla_privacy_accepted';

export default function PrivacyBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem(BANNER_KEY);
    if (!accepted) setTimeout(() => setVisible(true), 1500);
  }, []);

  const accept = () => {
    localStorage.setItem(BANNER_KEY, 'true');
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 80 }}
          transition={{ type: 'spring', damping: 22, stiffness: 260 }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-lg px-4"
        >
          <div className="bg-[#080808] border border-[#D4AF37]/30 rounded-2xl p-4 shadow-2xl flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground mb-0.5">Privacidad y Seguridad de Datos</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                GEMAILLA AI protege tu información financiera con cifrado TLS 1.3 y AES-256. Tus datos nunca se venden a terceros.{' '}
                <Link to="/privacy" className="text-primary underline underline-offset-2 hover:text-primary/80" onClick={accept}>
                  Ver aviso completo
                </Link>
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" onClick={accept} className="h-7 text-xs bg-primary text-black hover:bg-primary/90 font-semibold px-3">
                Aceptar
              </Button>
              <button onClick={accept} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}