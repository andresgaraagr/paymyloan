"use client";
import { useState } from "react";
import { apiFetch } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { useSite } from "@/app/components/layout/SiteShell";
import { apiErrorMessage, throwIfNotOk } from "@/app/lib/apiErrors";
import { rules, validate, validationMessage, hasErrors, type Rule, type ValidationError } from "@/app/lib/validation";

type U = { name?: string; email?: string; phone?: string | null };
type Field = "name" | "phone" | "email" | "currentPassword" | "newPassword";

// Edicion inline de nombre/telefono via PATCH /api/auth/me.
// Email exige currentPassword (el back revoca los refresh tokens); contraseña va por /borrowers/me/password.
// Los errores salen del diccionario (t.validation / t.apiErrors), nunca el texto crudo del back.
export function useProfileEdit<T extends U>(user: T | null, setUser: (u: T) => void) {
  const { t } = useSite();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", currentPassword: "", newPassword: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errorKeys, setErrorKeys] = useState<Partial<Record<Field, ValidationError>>>({});
  const [saved, setSaved] = useState(false);

  const start = () => {
    setForm({ name: user?.name || "", phone: user?.phone || "", email: user?.email || "", currentPassword: "", newPassword: "" });
    setError("");
    setErrorKeys({});
    setSaved(false);
    setEditing(true);
  };

  const save = async () => {
    const body: Record<string, string> = {};
    if (form.name.trim() && form.name.trim() !== user?.name) body.name = form.name.trim();
    if (form.phone.trim() && form.phone.trim() !== user?.phone) body.phone = form.phone.trim();
    if (form.email.trim() && form.email.trim() !== user?.email) body.email = form.email.trim();
    const pwd = form.newPassword;

    // Solo se validan los campos que se van a enviar (mismas reglas que el back).
    const schema: Partial<Record<Field, Rule[]>> = {};
    if (body.phone) schema.phone = [rules.phone];
    if (body.email) schema.email = [rules.email];
    if (pwd) schema.newPassword = [rules.password];
    if (body.email || pwd) schema.currentPassword = [rules.required];
    const errs = validate({ ...form, phone: form.phone.trim(), email: form.email.trim() }, schema);
    setErrorKeys(errs);
    if (hasErrors(errs)) return;

    if (body.email) body.currentPassword = form.currentPassword;
    if (!Object.keys(body).length && !pwd) return setEditing(false);
    setSaving(true);
    setError("");
    try {
      let next = user;
      if (Object.keys(body).length) {
        const res = await apiFetch(API_ROUTES.auth.me, { method: "PATCH", body: JSON.stringify(body) });
        await throwIfNotOk(res);
        const json = await res.json();
        next = { ...user, ...(json.data.user ?? body) } as T;
        delete (next as U & { currentPassword?: string }).currentPassword;
        setUser(next as T);
      }
      if (pwd) {
        const res = await apiFetch(API_ROUTES.borrowers.mePassword, {
          method: "POST",
          body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: pwd }),
        });
        await throwIfNotOk(res);
      }
      setEditing(false);
      setSaved(true);
    } catch (e) {
      setError(apiErrorMessage(t.apiErrors, e, { INVALID_CREDENTIALS: t.forms.profile.wrongPassword }));
    } finally {
      setSaving(false);
    }
  };

  // La contraseña actual solo se pide al tocar email o contraseña.
  const needsCurrent = editing && (form.newPassword !== "" || form.email.trim() !== (user?.email || ""));

  // Mensaje del diccionario para un campo (undefined si no hay error).
  const fieldError = (k: Field) => validationMessage(t.validation, errorKeys[k]);

  return {
    needsCurrent, editing, form, setForm, saving, error, saved, fieldError, start, save,
    cancel: () => { setEditing(false); setErrorKeys({}); setError(""); },
  };
}
