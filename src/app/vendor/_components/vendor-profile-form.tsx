"use client";

import { useActionState } from "react";
import { updateVendorProfileAction, type VendorActionState } from "@/actions/vendor";
import { Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

const initialState: VendorActionState = {};

export function VendorProfileForm({
  initialName,
  initialDescription,
}: {
  initialName: string;
  initialDescription: string;
}) {
  const [state, formAction, isPending] = useActionState(
    updateVendorProfileAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <Input
        id="vendor-name"
        name="name"
        type="text"
        defaultValue={initialName}
        required
        minLength={2}
        maxLength={80}
        label="Storefront name"
      />

      <Textarea
        id="vendor-desc"
        name="description"
        rows={3}
        defaultValue={initialDescription}
        required
        minLength={10}
        maxLength={1000}
        label="Description"
      />

      {state.error && (
        <Alert variant="danger" title="Update failed">
          {state.error}
        </Alert>
      )}
      {state.ok && state.message && (
        <Alert variant="success" title="Saved">
          {state.message}
        </Alert>
      )}

      <div>
        <Button type="submit" variant="secondary" disabled={isPending}>
          {isPending ? "Saving..." : "Update storefront"}
        </Button>
      </div>
    </form>
  );
}
