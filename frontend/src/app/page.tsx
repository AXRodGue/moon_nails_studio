"use client";

import React, { useState, useEffect } from "react";
import { LunarLoyaltyCard } from "@/components/LunarLoyaltyCard";
import { TwinMoonCard } from "@/components/TwinMoonCard";
import { AuthModal, UserPayload } from "@/components/AuthModal";
import { ClientPortal } from "@/components/ClientPortal";
import { SpecialistPortal } from "@/components/SpecialistPortal";
import { AdminDashboard } from "@/components/AdminDashboard";
import { MoonFooter } from "@/components/MoonFooter";
import { InstallPwaBanner } from "@/components/InstallPwaBanner";

const h = React.createElement;

export default function HomePage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserPayload | null>(null);
  const [previewUser, setPreviewUser] = useState<{
    id: string;
    fullName: string;
    role: "SPECIALIST" | "CLIENT";
    loyaltyStamps?: number;
    commissionPct?: number;
  } | null>(null);

  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    tiktok: "https://tiktok.com",
    whatsapp: "https://wa.me",
  });

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

  const loadSocialLinks = async () => {
    try {
      const res = await fetch(API_URL + "/appointments/schedule-config", { cache: "no-store" });
      if (res.ok) {
        const cfg = await res.json();
        setSocialLinks({
          instagram: cfg.instagramUrl || "https://instagram.com",
          facebook: cfg.facebookUrl || "https://facebook.com",
          tiktok: cfg.tiktokUrl || "https://tiktok.com",
          whatsapp: cfg.whatsappUrl || "https://wa.me",
        });
      }
    } catch {}
  };

  useEffect(() => {
    loadSocialLinks();
  }, [currentUser]);

  return h(
    "div",
    { className: "min-h-screen bg-moon-bg text-moon-cream selection:bg-moon-gold selection:text-moon-card" },
    h(
      "header",
      { className: "sticky top-0 z-40 border-b border-moon-gold/35 bg-moon-card/95 backdrop-blur-md" },
      h(
        "div",
        { className: "mx-auto flex max-w-5xl items-center justify-between px-4 py-3" },
        h(
          "div",
          { className: "flex items-center gap-3" },
          h("img", {
            src: "/moon-logo-hero.png",
            alt: "Logo Moon Nails Studio",
            className: "h-10 w-10 rounded-full border border-moon-gold/70 object-cover",
          }),
          h(
            "div",
            null,
            h("h1", { className: "font-serif text-xl font-semibold tracking-wider text-moon-goldLight" }, "Moon Nails Studio"),
            h("p", { className: "text-[10px] tracking-[0.25em] text-moon-cream/85 uppercase" }, "Manicure · Pedicure · Spa")
          )
        ),
        h(
          "div",
          { className: "flex items-center gap-2.5" },
          currentUser
            ? [
                h("span", { key: "u", className: "hidden text-xs text-moon-goldLight sm:inline" }, "☾ " + currentUser.name + " (" + currentUser.role + ")"),
                h(
                  "button",
                  {
                    key: "out",
                    onClick: () => {
                      setPreviewUser(null);
                      setCurrentUser(null);
                    },
                    className: "rounded-full border border-moon-goldLight/60 px-4 py-1.5 text-xs text-moon-cream transition hover:bg-moon-sage",
                  },
                  "Salir"
                ),
              ]
            : [
                h(
                  "button",
                  {
                    key: "acc",
                    onClick: () => setIsAuthModalOpen(true),
                    className: "rounded-full border border-moon-goldLight/60 bg-moon-bg/70 px-4 py-2 text-xs font-medium text-moon-goldLight transition hover:bg-moon-sage",
                  },
                  "Mi Cuenta"
                ),
                h(
                  "button",
                  {
                    key: "res",
                    onClick: () => setIsAuthModalOpen(true),
                    className: "inline-flex items-center gap-1.5 rounded-full border border-moon-goldLight bg-gradient-to-r from-moon-gold via-moon-goldLight to-moon-gold px-5 py-2 text-xs font-bold tracking-wider text-moon-card uppercase shadow-[0_0_20px_rgba(247,230,181,0.6)] transition hover:scale-105",
                  },
                  "✦ Reserva Ahora"
                ),
              ]
        )
      )
    ),
    h(
      "main",
      { className: "mx-auto max-w-5xl space-y-12 px-4 py-8" },
      currentUser
        ? currentUser.role === "ADMIN"
          ? previewUser
            ? h(
                "div",
                { className: "space-y-4" },
                h(
                  "div",
                  { className: "flex items-center justify-between rounded-2xl border border-moon-goldLight bg-moon-sage/90 px-5 py-3 text-xs text-moon-cream" },
                  h("span", null, "Vista previa administrativa del portal de: " + previewUser.fullName),
                  h(
                    "button",
                    {
                      type: "button",
                      onClick: () => setPreviewUser(null),
                      className: "rounded-full bg-moon-gold px-4 py-1.5 font-semibold text-moon-card hover:bg-moon-goldLight",
                    },
                    "← Volver al Panel Admin"
                  )
                ),
                previewUser.role === "SPECIALIST"
                  ? h(SpecialistPortal, {
                      specialistId: previewUser.id,
                      specialistName: previewUser.fullName,
                      commissionPct: previewUser.commissionPct ?? 50,
                    })
                  : h(ClientPortal, {
                      userId: previewUser.id,
                      userName: previewUser.fullName,
                      loyaltyStamps: previewUser.loyaltyStamps ?? 0,
                    })
              )
            : h(AdminDashboard, {
                onSelectPreviewUser: (u) => setPreviewUser(u),
                onConfigUpdated: loadSocialLinks,
              })
          : currentUser.role === "SPECIALIST"
          ? h(SpecialistPortal, {
              specialistId: currentUser.id,
              specialistName: currentUser.name,
              commissionPct: currentUser.commissionPct ?? 50,
              initialBreaks: Array.isArray(currentUser.breakHours) ? currentUser.breakHours : ["13:00"],
            })
          : h(ClientPortal, {
              userId: currentUser.id,
              userName: currentUser.name,
              loyaltyStamps: currentUser.loyaltyStamps,
            })
        : [
            h(
              "section",
              { key: "hero", className: "overflow-hidden rounded-3xl border border-moon-gold/60 bg-moon-card shadow-[0_20px_50px_rgba(0,0,0,0.4)]" },
              h("img", {
                src: "/moon-logo-hero.png",
                alt: "Moon Nails Studio",
                className: "h-[340px] w-full object-cover sm:h-[460px]",
              })
            ),
            h(
              "section",
              { key: "welcome", className: "rounded-3xl border border-moon-gold/40 bg-moon-card/90 px-6 py-9 text-center shadow-xl sm:px-12" },
              h("span", { className: "text-xs tracking-[0.3em] text-moon-goldLight uppercase" }, "Ritual de Belleza & Arte"),
              h("h2", { className: "mx-auto mt-2 max-w-2xl font-serif text-3xl leading-tight text-moon-cream sm:text-4xl" }, "El brillo de tus manos en cada fase lunar"),
              h("p", { className: "mx-auto mt-3 max-w-xl text-sm leading-relaxed text-moon-cream/90" }, "Disfruta una experiencia personalizada de cuidado y diseño. Ingresa a tu espacio lunar para agendar tu cita y activar nuestros beneficios exclusivos:"),
              h(
                "div",
                { className: "mt-7 grid gap-4 sm:grid-cols-3" },
                h(
                  "div",
                  { className: "rounded-2xl border border-moon-gold/40 bg-moon-bg/80 p-4" },
                  h("span", { className: "text-lg text-moon-goldLight" }, "🌕"),
                  h("h3", { className: "mt-1 font-serif text-lg text-moon-goldLight" }, "40% en tu Luna Llena"),
                  h("p", { className: "mt-1 text-xs text-moon-cream/85" }, "Completa las 10 fases lunares en tus visitas y recibe 40% de descuento.")
                ),
                h(
                  "div",
                  { className: "rounded-2xl border border-moon-gold/40 bg-moon-bg/80 p-4" },
                  h("span", { className: "text-lg text-moon-goldLight" }, "☾☽"),
                  h("h3", { className: "mt-1 font-serif text-lg text-moon-goldLight" }, "20% Luna Gemela"),
                  h("p", { className: "mt-1 text-xs text-moon-cream/85" }, "Ven acompañada de tu amiga o familiar y ambas obtienen 20% de descuento.")
                ),
                h(
                  "div",
                  { className: "rounded-2xl border border-moon-gold/40 bg-moon-bg/80 p-4" },
                  h("span", { className: "text-lg text-moon-goldLight" }, "✨"),
                  h("h3", { className: "mt-1 font-serif text-lg text-moon-goldLight" }, "20% Cumpleaños"),
                  h("p", { className: "mt-1 text-xs text-moon-cream/85" }, "Celebra tu vuelta al sol con un 20% especial durante tu mes de cumpleaños.")
                )
              )
            ),
            h(LunarLoyaltyCard, { key: "loyalty", showProgress: false }),
            h(TwinMoonCard, { key: "twin", onApplyTwinPromo: () => setIsAuthModalOpen(true) }),
          ]
    ),
    h(MoonFooter, { socialLinks }),
    h(AuthModal, {
isOpen: isAuthModalOpen,
onClose: () => setIsAuthModalOpen(false),
onSuccess: (u: UserPayload) => setCurrentUser(u),
}),
h(InstallPwaBanner)
);
}