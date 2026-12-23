export function isListingAttempt(value: string) {
  return /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value);
}

export function listingVisibility(
  storefront: "PENDING" | "APPROVED" | "SUSPENDED",
  status: "DRAFT" | "PUBLISHED" | "REMOVED",
) {
  if (status === "DRAFT") return "This draft is hidden from customers until published by an approved storefront.";
  if (status === "REMOVED") return "This listing is removed from the catalogue.";
  if (storefront === "PENDING") return "Customers can see published listings once your storefront is approved.";
  if (storefront === "SUSPENDED") return "Your storefront is suspended. Customers cannot see its listings.";
  return "Published listings are eligible to appear in the public catalogue.";
}
