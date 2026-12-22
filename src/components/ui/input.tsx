import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const CONTROL_BASE =
  "w-full rounded-control border bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-brand-500";

const CONTROL_OK = "border-subtle-strong";
const CONTROL_ERROR = "border-danger-600";

function FieldShell({
  id,
  label,
  error,
  hint,
  required,
  children,
  className,
  labelClassName,
}: {
  id: string;
  label: React.ReactNode;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className={cn("block text-sm font-medium text-ink-muted", labelClassName)}>
        {label}
        {required && (
          <span className="ml-0.5 text-danger-700" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-subtle">{hint}</p>}
      {error && (
        <p
          className="flex items-start gap-1 text-xs font-medium text-danger-700"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  wrapClassName?: string;
  labelClassName?: string;
}

export function Input({ label, error, hint, wrapClassName, labelClassName, className, id, ...props }: InputProps) {
  const control = (
    <input
      id={id}
      aria-invalid={error ? true : undefined}
      className={cn(CONTROL_BASE, "h-11", error ? CONTROL_ERROR : CONTROL_OK, className)}
      {...props}
    />
  );
  if (!label) return control;
  return (
    <FieldShell id={String(id)} label={label} error={error} hint={hint} required={props.required} className={wrapClassName} labelClassName={labelClassName}>
      {control}
    </FieldShell>
  );
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: React.ReactNode;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  wrapClassName?: string;
  labelClassName?: string;
}

export function Select({ label, error, hint, wrapClassName, labelClassName, className, id, children, ...props }: SelectProps) {
  const control = (
    <select
      id={id}
      aria-invalid={error ? true : undefined}
      className={cn(CONTROL_BASE, "h-11", error ? CONTROL_ERROR : CONTROL_OK, className)}
      {...props}
    >
      {children}
    </select>
  );
  if (!label) return control;
  return (
    <FieldShell id={String(id)} label={label} error={error} hint={hint} required={props.required} className={wrapClassName} labelClassName={labelClassName}>
      {control}
    </FieldShell>
  );
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  error?: React.ReactNode;
  hint?: React.ReactNode;
  wrapClassName?: string;
  labelClassName?: string;
}

export function Textarea({ label, error, hint, wrapClassName, labelClassName, className, id, ...props }: TextareaProps) {
  const control = (
    <textarea
      id={id}
      aria-invalid={error ? true : undefined}
      className={cn(CONTROL_BASE, "py-2.5", error ? CONTROL_ERROR : CONTROL_OK, className)}
      {...props}
    />
  );
  if (!label) return control;
  return (
    <FieldShell id={String(id)} label={label} error={error} hint={hint} required={props.required} className={wrapClassName} labelClassName={labelClassName}>
      {control}
    </FieldShell>
  );
}
