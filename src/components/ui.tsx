import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";
import type { Tone } from "@/lib/data";
import { useApp } from "@/lib/store";

/* ------------------------------------------------------------------ */
/*  Tone system — every status also has an icon and a written label     */
/* ------------------------------------------------------------------ */

export const toneIcon: Record<Tone, LucideIcon> = {
  healthy: CircleCheck,
  attention: TriangleAlert,
  action: CircleAlert,
  info: Info,
  neutral: Info,
};

export const toneText: Record<Tone, string> = {
  healthy: "text-mint",
  attention: "text-amber",
  action: "text-coral",
  info: "text-sky",
  neutral: "text-cream/75",
};

const pillTone: Record<Tone, string> = {
  healthy: "border-mint/30 bg-mint/12 text-mint",
  attention: "border-amber/40 bg-amber/12 text-amber",
  action: "border-coral/45 bg-coral/14 text-coral",
  info: "border-sky/30 bg-sky/10 text-sky",
  neutral: "border-white/15 bg-white/6 text-cream/80",
};

const badgeTone: Record<Tone, string> = {
  healthy: "border-mint/25 bg-mint/10 text-mint",
  attention: "border-amber/30 bg-amber/10 text-amber",
  action: "border-coral/35 bg-coral/12 text-coral",
  info: "border-sky/25 bg-sky/10 text-sky",
  neutral: "border-white/12 bg-white/[0.06] text-cream/80",
};

export function glassClass(strong = false): string {
  return strong ? "glass-strong" : "glass";
}

export function GlassCard({
  className,
  children,
  strong = false,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { strong?: boolean }) {
  return (
    <div className={cn(glassClass(strong), className)} {...rest}>
      {children}
    </div>
  );
}

export function Pill({
  tone = "neutral",
  icon: Icon,
  children,
  className,
}: {
  tone?: Tone;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] leading-none font-bold",
        pillTone[tone],
        className
      )}
    >
      {Icon && <Icon aria-hidden className="size-3.5 shrink-0" strokeWidth={2} />}
      <span>{children}</span>
    </span>
  );
}

export function StatusPill({
  tone,
  label,
  className,
}: {
  tone: Tone;
  label: string;
  className?: string;
}) {
  return (
    <Pill tone={tone} icon={toneIcon[tone]} className={className}>
      {label}
    </Pill>
  );
}

const badgeSize = {
  sm: { box: "size-9 rounded-[13px]", icon: "size-[17px]" },
  md: { box: "size-11 rounded-2xl", icon: "size-5" },
  lg: { box: "size-14 rounded-[20px]", icon: "size-6" },
} as const;

export function IconBadge({
  tone = "neutral",
  icon: Icon,
  size = "md",
  className,
}: {
  tone?: Tone;
  icon: LucideIcon;
  size?: keyof typeof badgeSize;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("grid shrink-0 place-items-center border", badgeSize[size].box, badgeTone[tone], className)}
    >
      <Icon className={badgeSize[size].icon} strokeWidth={1.8} />
    </span>
  );
}

export function SectionTitle({
  title,
  hint,
  className,
}: {
  title: ReactNode;
  hint?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1", className)}>
      <h2 className="display text-[1.3rem] text-cream sm:text-[1.45rem]">{title}</h2>
      {hint ? <span className="text-xs font-medium text-cream/55">{hint}</span> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Buttons                                                            */
/* ------------------------------------------------------------------ */

export type ButtonVariant = "primary" | "secondary" | "ghost" | "attention" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-full text-center font-bold leading-tight transition duration-300 ease-out active:scale-[.97] disabled:pointer-events-none disabled:opacity-45";
const btnSize: Record<ButtonSize, string> = {
  sm: "min-h-[38px] px-4 text-[13px]",
  md: "min-h-[46px] px-5 text-sm",
  lg: "min-h-[56px] px-6 text-[15px]",
};
const btnVariant: Record<ButtonVariant, string> = {
  primary:
    "bg-mint text-pine shadow-[0_18px_36px_-18px_rgba(169,232,201,.8)] hover:bg-[#bdf0d8]",
  secondary:
    "border border-white/14 bg-white/[0.06] text-cream hover:border-mint/30 hover:bg-white/[0.1]",
  ghost: "text-cream/75 hover:bg-white/[0.07] hover:text-cream",
  attention: "border border-coral/40 bg-coral/12 text-coral hover:bg-coral/[0.18]",
  danger: "border border-coral/50 bg-coral/20 text-cream hover:bg-coral/30",
};

export function buttonClass(variant: ButtonVariant = "secondary", size: ButtonSize = "md", extra?: string): string {
  return cn(btnBase, btnSize[size], btnVariant[variant], extra);
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Brand                                                              */
/* ------------------------------------------------------------------ */

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span
        className="grid size-11 shrink-0 place-items-center rounded-[15px] shadow-[0_12px_26px_-12px_rgba(169,232,201,.85)]"
        style={{ backgroundImage: "linear-gradient(135deg, #cdf08a 0%, #a9e8c9 55%, #6fdca8 100%)" }}
      >
        <svg viewBox="0 0 44 44" aria-hidden="true" className="size-8">
          <path
            d="M21 33.5C21 24 25.5 15.5 33.5 11c.9 9.6-2.2 19-12.5 22.5Z"
            fill="#05231a"
          />
          <path
            d="M21 33.5C21 26 21 19 23.5 13.5"
            fill="none"
            stroke="#a9e8c9"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity=".7"
          />
          <path
            d="M9.5 30.5c.5-6.2 3.1-11.3 8.7-15.2-.7 6.7-2.9 12.3-8.7 15.2Z"
            fill="#05231a"
            opacity=".72"
          />
          <circle cx="34" cy="8.6" r="3.2" fill="#cdf08a" stroke="#05231a" strokeWidth="1.7" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.2rem] font-semibold tracking-[-0.01em] text-cream">Agro-field</span>
          <span className="mt-1 text-[9.5px] font-bold tracking-[0.28em] text-mint/75 uppercase">Assistant</span>
        </span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Sheets (accessible modal dialogs, portalled to <body>)              */
/* ------------------------------------------------------------------ */

function useSheetBehaviour(open: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const nodes = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0);
      if (nodes.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || active === panel) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [open]);

  return { panelRef, titleId };
}

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
}

export function Sheet({ open, onClose, title, children, footer, icon: Icon, tone = "neutral" }: SheetProps) {
  const { t } = useApp();
  const { panelRef, titleId } = useSheetBehaviour(open, onClose);
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        tabIndex={-1}
        aria-label={t("close")}
        onClick={onClose}
        className="overlay-in absolute inset-0 cursor-default bg-[#02100a]/75 backdrop-blur-md"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="sheet-in glass-strong relative z-10 flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[30px] outline-none sm:max-w-lg sm:rounded-[30px]"
      >
        <div className="flex items-start gap-3 px-6 pt-6 pb-4">
          {Icon ? <IconBadge tone={tone} icon={Icon} size="sm" className="mt-0.5" /> : null}
          <h2 id={titleId} className="font-display flex-1 text-[1.4rem] leading-tight tracking-[-0.01em] text-cream">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-white/12 bg-white/[0.05] text-cream/80 transition hover:bg-white/[0.1] hover:text-cream"
          >
            <X aria-hidden className="size-[18px]" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
          <div className="text-sm leading-relaxed text-cream/78">{children}</div>
        </div>
        {footer ? (
          <div className="flex flex-col gap-2 border-t border-white/8 bg-black/10 px-6 py-5 sm:flex-row sm:justify-end">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body
  );
}

interface ConfirmSheetProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  icon?: LucideIcon;
  tone?: Tone;
  confirmVariant?: ButtonVariant;
}

export function ConfirmSheet({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel,
  cancelLabel,
  icon,
  tone = "neutral",
  confirmVariant = "primary",
}: ConfirmSheetProps) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      icon={icon}
      tone={tone}
      footer={
        <>
          <Button variant="secondary" className="w-full sm:w-auto" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} className="w-full sm:w-auto" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Sheet>
  );
}
