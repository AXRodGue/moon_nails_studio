"use client";
import React, { useState } from "react";

const h = React.createElement;

export interface UserPayload {
  id: string;
  name: string;
  email: string;
  role: "CLIENT" | "SPECIALIST" | "ADMIN";
  loyaltyStamps: number;
  commissionPct?: number;
  breakHours?: string[];
  avatarUrl?: string | null;
}

export function AuthModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (u: UserPayload) => void;
}) {
  const [mode, setMode] = useState<"LOGIN" | "REGISTER" | "FORGOT" | "RESET">("LOGIN");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [password, setPassword] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Por favor ingresa tu correo electrónico registrado.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(API_URL + "/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudo enviar el código.");
      setInfoMsg(data.message + (data.devCode ? " (Código temporal: " + data.devCode + ")" : ""));
      setMode("RESET");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Error de conexión con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (resetCode.trim().length !== 6) {
      setErrorMsg("Ingresa el código de 6 dígitos enviado a tu correo.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(API_URL + "/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: resetCode, newPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Código inválido.");
      setInfoMsg(data.message);
      setPassword("");
      setMode("LOGIN");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Error al actualizar contraseña.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (mode === "REGISTER" && !fullName.trim()) {
      setErrorMsg("Por favor ingresa tu nombre completo.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Por favor ingresa un correo electrónico válido.");
      return;
    }
    if (mode === "REGISTER" && !phone.trim()) {
      setErrorMsg("Por favor ingresa tu número de WhatsApp.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "REGISTER" ? "/auth/register" : "/auth/login";
      const body = mode === "REGISTER" ? { fullName, email, phone, birthDate, password } : { email, password };

      const res = await fetch(API_URL + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Credenciales incorrectas.");

      onSuccess({
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role || "CLIENT",
        loyaltyStamps: data.loyaltyStamps ?? 0,
        commissionPct: data.commissionPct ?? 50,
        breakHours: data.breakHours ?? ["13:00"],
        avatarUrl: data.avatarUrl ?? null,
      });
      onClose();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "No se pudo conectar con la API.");
    } finally {
      setLoading(false);
    }
  };

  const titleText = mode === "LOGIN" ? "Iniciar Sesión" : mode === "REGISTER" ? "Crear Cuenta" : "Recuperar Acceso";

  return h(
    "div",
    { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" },
    h(
      "div",
      { className: "relative w-full max-w-md rounded-3xl border border-moon-gold/60 bg-moon-card p-6 shadow-2xl" },
      h("button", { type: "button", onClick: onClose, className: "absolute top-4 right-4 text-moon-cream/75 hover:text-moon-goldLight" }, "✕"),
      h(
        "div",
        { className: "text-center" },
        h("span", { className: "text-[11px] tracking-[0.25em] text-moon-goldLight uppercase" }, "Moon Nails Studio"),
        h("h2", { className: "mt-1 font-serif text-3xl text-moon-cream" }, titleText)
      ),
      errorMsg && h("div", { className: "mt-4 rounded-xl border border-red-300/60 bg-red-950/75 px-3.5 py-2.5 text-center text-xs text-red-100" }, errorMsg),
      infoMsg && h("div", { className: "mt-4 rounded-xl border border-moon-goldLight/60 bg-moon-sage/80 px-3.5 py-2.5 text-center text-xs text-moon-cream" }, infoMsg),
      (mode === "LOGIN" || mode === "REGISTER") &&
        h(
          "div",
          { className: "mt-4 grid grid-cols-2 rounded-full border border-moon-gold/40 bg-moon-bg p-1 text-xs" },
          h(
            "button",
            {
              type: "button",
              onClick: () => { setErrorMsg(null); setMode("LOGIN"); },
              className: mode === "LOGIN" ? "rounded-full bg-moon-gold py-1.5 font-semibold text-moon-card" : "rounded-full py-1.5 text-moon-cream/80",
            },
            "Ingresar"
          ),
          h(
            "button",
            {
              type: "button",
              onClick: () => { setErrorMsg(null); setMode("REGISTER"); },
              className: mode === "REGISTER" ? "rounded-full bg-moon-gold py-1.5 font-semibold text-moon-card" : "rounded-full py-1.5 text-moon-cream/80",
            },
            "Registrarme"
          )
        ),
      mode === "FORGOT" &&
        h(
          "form",
          { onSubmit: handleRequestReset, className: "mt-4 space-y-3 text-xs" },
          h("p", { className: "text-moon-cream/85" }, "Ingresa tu correo registrado y te enviaremos un código de recuperación."),
          h(
            "div",
            null,
            h("label", { className: "mb-1 block text-moon-cream/90" }, "Correo electrónico *"),
            h("input", {
              type: "email",
              value: email,
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value),
              placeholder: "tu@correo.com",
              className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-moon-cream",
            })
          ),
          h("button", { type: "submit", disabled: loading, className: "w-full rounded-full bg-moon-gold py-2.5 font-semibold text-moon-card hover:bg-moon-goldLight" }, loading ? "Enviando código..." : "Enviar Código de Recuperación"),
          h(
            "button",
            { type: "button", onClick: () => { setErrorMsg(null); setMode("LOGIN"); }, className: "w-full pt-1 text-center text-moon-goldLight hover:underline" },
            "← Volver a Iniciar Sesión"
          )
        ),
      mode === "RESET" &&
        h(
          "form",
          { onSubmit: handleConfirmReset, className: "mt-4 space-y-3 text-xs" },
          h(
            "div",
            null,
            h("label", { className: "mb-1 block text-moon-cream/90" }, "Código de 6 dígitos *"),
            h("input", {
              type: "text",
              maxLength: 6,
              value: resetCode,
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => setResetCode(e.target.value),
              placeholder: "123456",
              className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-center tracking-widest text-moon-cream",
            })
          ),
          h(
            "div",
            null,
            h("label", { className: "mb-1 block text-moon-cream/90" }, "Nueva contraseña *"),
            h("input", {
              type: "password",
              value: password,
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value),
              placeholder: "Mínimo 6 caracteres",
              className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-moon-cream",
            })
          ),
          h("button", { type: "submit", disabled: loading, className: "w-full rounded-full bg-moon-gold py-2.5 font-semibold text-moon-card hover:bg-moon-goldLight" }, loading ? "Actualizando..." : "Guardar Nueva Contraseña")
        ),
      (mode === "LOGIN" || mode === "REGISTER") &&
        h(
          "form",
          { onSubmit: handleSubmit, noValidate: true, className: "mt-4 space-y-3 text-xs" },
          mode === "REGISTER" &&
            h(
              "div",
{ className: "space-y-3" },
h(
"div",
null,
h("label", { className: "mb-1 block text-moon-cream/90" }, "Nombre completo *"),
h("input", {
type: "text",
value: fullName,
onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLSelectElement>) => setFullName(e.target.value),
placeholder: "Tu nombre completo",
className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-moon-cream",
})
),
h(
"div",
{ className: "grid grid-cols-2 gap-2" },
h(
"div",
null,
h("label", { className: "mb-1 block text-moon-cream/90" }, "WhatsApp *"),
h("input", {
type: "tel",
value: phone,
onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLSelectElement>) => setPhone(e.target.value),
placeholder: "300 123 4567",
className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-moon-cream",
})
),
h(
"div",
null,
h("label", { className: "mb-1 block text-moon-goldLight" }, "Cumpleaños"),
h("input", {
type: "date",
value: birthDate,
onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLSelectElement>) => setBirthDate(e.target.value),
className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-moon-cream",
})
)
)
),
h(
"div",
null,
h("label", { className: "mb-1 block text-moon-cream/90" }, "Correo electrónico *"),
h("input", {
type: "email",
value: email,
onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLSelectElement>) => setEmail(e.target.value),
placeholder: "tu@correo.com",
className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-moon-cream",
})
),
h(
"div",
null,
h(
"div",
{ className: "mb-1 flex items-center justify-between" },
h("label", { className: "text-moon-cream/90" }, "Contraseña *"),
mode === "LOGIN" &&
h(
"button",
{
type: "button",
onClick: () => { setErrorMsg(null); setInfoMsg(null); setMode("FORGOT"); },
className: "text-[11px] text-moon-goldLight hover:underline",
},
"¿Olvidaste tu contraseña?"
)
),
h("input", {
type: "password",
value: password,
onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLSelectElement>) => setPassword(e.target.value),
placeholder: "Mínimo 6 caracteres",
className: "w-full rounded-xl border border-moon-gold/45 bg-moon-bg px-3.5 py-2 text-moon-cream",
})
),
h(
"button",
{ type: "submit", disabled: loading, className: "mt-2 w-full rounded-full bg-moon-gold py-2.5 font-semibold text-moon-card hover:bg-moon-goldLight disabled:opacity-50" },
loading ? "Verificando..." : mode === "LOGIN" ? "Entrar a mi Panel" : "Crear mi Cuenta Lunar"
)
)
)
);
}
