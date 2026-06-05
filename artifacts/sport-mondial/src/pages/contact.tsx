import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useCreateContactMessage } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Mail, Send, CheckCircle2 } from "lucide-react";

export default function Contact() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const createMessage = useCreateContactMessage();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || form.message.trim().length < 5) {
      toast({ title: t("contact.invalid"), variant: "destructive" });
      return;
    }
    createMessage.mutate(
      {
        data: {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim() || null,
          message: form.message.trim(),
        },
      },
      {
        onSuccess: () => {
          setSent(true);
          setForm({ name: "", email: "", subject: "", message: "" });
          toast({ title: t("contact.success_title"), description: t("contact.success_desc") });
        },
        onError: () => {
          toast({ title: t("common.error"), variant: "destructive" });
        },
      }
    );
  };

  const inputClass =
    "w-full bg-background border border-border rounded-md px-3 py-2.5 text-sm text-foreground focus:border-primary outline-none";

  return (
    <div className="container mx-auto px-4 py-16 min-h-screen">
      <div className="max-w-2xl mx-auto">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary mb-3">
            <Mail className="w-4 h-4" /> {t("contact.eyebrow")}
          </div>
          <h1 className="text-4xl font-display text-foreground mb-4">{t("contact.title")}</h1>
          <p className="text-muted-foreground text-lg">{t("contact.subtitle")}</p>
        </div>

        {sent ? (
          <div className="text-center py-12 bg-card border border-border rounded-xl">
            <CheckCircle2 className="w-12 h-12 mx-auto text-primary mb-4" />
            <h2 className="font-display text-2xl text-foreground mb-2">{t("contact.success_title")}</h2>
            <p className="text-muted-foreground mb-6">{t("contact.success_desc")}</p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="text-sm text-primary hover:underline"
            >
              {t("contact.send_another")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 sm:p-8 grid gap-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">{t("contact.name")} *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">{t("contact.email")} *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">{t("contact.subject")}</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">{t("contact.message")} *</label>
              <textarea
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                rows={6}
                className={`${inputClass} resize-y`}
                required
              />
            </div>

            <button
              type="submit"
              disabled={createMessage.isPending}
              className="flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-md text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 w-full sm:w-fit"
            >
              <Send size={16} /> {createMessage.isPending ? t("common.loading") : t("contact.send")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
