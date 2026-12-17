"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { defaultProfileData, type SavedAddress } from "@/data/profile-content";
import { closedByAnyProps, useModalDialog } from "@/hooks/useModalDialog";

type AddressDraft = {
  id: string | null;
  label: string;
  recipientName: string;
  streetLine: string;
  cityPin: string;
  phone: string;
  isPrimary: boolean;
};

const blankDraft = (recipientName: string, phone: string): AddressDraft => ({
  id: null,
  label: "",
  recipientName,
  streetLine: "",
  cityPin: "Jaipur - 302017",
  phone,
  isPrimary: false,
});

export function SavedAddressesSection({
  addresses,
  defaultRecipient,
  defaultPhone,
  onSaveAddress,
  onDeleteAddress,
  onSetPrimary,
}: {
  addresses: SavedAddress[];
  defaultRecipient: string;
  defaultPhone: string;
  onSaveAddress: (address: SavedAddress) => void;
  onDeleteAddress: (id: string) => void;
  onSetPrimary: (id: string) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<AddressDraft>(() =>
    blankDraft(defaultRecipient, defaultPhone),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const dialogRef = useModalDialog(modalOpen);

  const openAddModal = () => {
    setDraft(blankDraft(defaultRecipient, defaultPhone));
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (addr: SavedAddress) => {
    setDraft({
      id: addr.id,
      label: addr.label.replace(/\s*\(Primary\)$/i, ""),
      recipientName: addr.recipientName,
      streetLine: addr.addressLines.join(", "),
      cityPin: addr.cityPin,
      phone: addr.phone ?? defaultPhone,
      isPrimary: addr.isPrimary,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const labelClean = draft.label.trim();
    const recipientClean = draft.recipientName.trim();
    const streetClean = draft.streetLine.trim();
    const cityClean = draft.cityPin.trim();
    if (!labelClean || !recipientClean || !streetClean || !cityClean) {
      setFormError("Please fill in label, recipient name, street address, and city/PIN.");
      return;
    }

    const lines = streetClean
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const saved: SavedAddress = {
      id: draft.id ?? `addr-${Date.now()}`,
      label: draft.isPrimary ? `${labelClean} (Primary)` : labelClean,
      isPrimary: draft.isPrimary,
      recipientName: recipientClean,
      addressLines: lines.length >= 2 ? [lines[0], lines.slice(1).join(", ")] : [streetClean],
      cityPin: cityClean,
      phone: draft.phone.trim() || undefined,
    };
    onSaveAddress(saved);
    setModalOpen(false);
  };

  return (
    <section aria-labelledby="saved-addresses-heading">
      <h2 id="saved-addresses-heading" className="font-display text-2xl font-bold text-brand">
        Saved Delivery Addresses
      </h2>

      <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {addresses.map((addr) => (
          <article
            key={addr.id}
            className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-card transition-all duration-200 hover:shadow-card-hover"
          >
            <div>
              <h3 className="font-display text-lg font-semibold text-brand">{addr.label}</h3>
              <p className="mt-2 text-[13px] font-semibold text-brand">{addr.recipientName}</p>
              {addr.addressLines.map((line) => (
                <p key={line} className="text-[13px] leading-[1.6] text-body">
                  {line}
                </p>
              ))}
              <p className="text-[13px] text-body">{addr.cityPin}</p>
              {addr.phone && (
                <p className="mt-1 text-[12px] font-medium text-muted">{addr.phone}</p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 pt-2 text-[12.5px] font-semibold">
              <button
                type="button"
                onClick={() => openEditModal(addr)}
                className="inline-flex cursor-pointer items-center gap-1 text-brand hover:underline"
              >
                <Icon name="pencil" className="size-3.5" />
                <span>Edit</span>
              </button>

              {!addr.isPrimary && (
                <button
                  type="button"
                  onClick={() => onSetPrimary(addr.id)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[#176332] hover:underline"
                >
                  <Icon name="check" className="size-3.5" />
                  <span>Set Primary</span>
                </button>
              )}

              {addresses.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteAddress(addr.id)}
                  aria-label={`Delete ${addr.label}`}
                  className="inline-flex cursor-pointer items-center gap-1 text-[#b9381c] hover:text-[#7f200d]"
                >
                  <Icon name="trash" className="size-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </article>
        ))}

        {/* Add New Address Card */}
        <button
          type="button"
          onClick={openAddModal}
          className="flex min-h-[58px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-brand/25 bg-surface/65 p-5 text-[13.5px] font-semibold text-brand transition-colors hover:border-brand/45 hover:bg-surface sm:col-span-full xl:col-span-1 xl:min-h-[148px]"
        >
          <Icon name="plus" className="size-4" />
          <span>Add New Address</span>
        </button>
      </div>

      {/* Add / Edit Address Dialog */}
      <dialog
        ref={dialogRef}
        {...closedByAnyProps}
        aria-labelledby="address-modal-title"
        onClose={() => setModalOpen(false)}
        className="jr-modal m-auto w-[min(92vw,460px)] rounded-3xl border border-border bg-canvas p-6 text-brand shadow-[0_24px_48px_rgb(45_22_18/0.28)] backdrop:bg-brand/45"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 id="address-modal-title" className="font-display text-lg font-semibold text-brand">
            {draft.id ? "Edit Delivery Address" : "Add Delivery Address"}
          </h3>
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            aria-label="Close address dialog"
            className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-surface text-brand hover:bg-saffron/35"
          >
            <Icon name="close" className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
          {formError && (
            <p
              role="alert"
              className="rounded-xl border border-[#c83e21]/30 bg-[#fdece8] px-3 py-2 text-xs font-medium text-[#9b2b14]"
            >
              {formError}
            </p>
          )}

          <div>
            <label htmlFor="addr-label" className="mb-1 block text-xs font-bold text-brand">
              Address Label (e.g. Home, Office)
            </label>
            <input
              id="addr-label"
              type="text"
              value={draft.label}
              onChange={(e) => setDraft((p) => ({ ...p, label: e.target.value }))}
              placeholder="e.g. Home"
              className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-recipient" className="mb-1 block text-xs font-bold text-brand">
                Recipient Name
              </label>
              <input
                id="addr-recipient"
                type="text"
                value={draft.recipientName}
                onChange={(e) => setDraft((p) => ({ ...p, recipientName: e.target.value }))}
                className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>
            <div>
              <label htmlFor="addr-phone" className="mb-1 block text-xs font-bold text-brand">
                Phone Number
              </label>
              <input
                id="addr-phone"
                type="tel"
                value={draft.phone}
                onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>
          </div>

          <div>
            <label htmlFor="addr-street" className="mb-1 block text-xs font-bold text-brand">
              House / Plot, Street &amp; Area
            </label>
            <input
              id="addr-street"
              type="text"
              value={draft.streetLine}
              onChange={(e) => setDraft((p) => ({ ...p, streetLine: e.target.value }))}
              placeholder="Plot 42, Malviya Nagar, Sector 4"
              className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
            />
          </div>

          <div>
            <label htmlFor="addr-citypin" className="mb-1 block text-xs font-bold text-brand">
              City &amp; PIN Code
            </label>
            <input
              id="addr-citypin"
              type="text"
              value={draft.cityPin}
              onChange={(e) => setDraft((p) => ({ ...p, cityPin: e.target.value }))}
              className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-brand focus:outline-none focus:ring-2 focus:ring-saffron"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-body">
            <input
              type="checkbox"
              checked={draft.isPrimary}
              onChange={(e) => setDraft((p) => ({ ...p, isPrimary: e.target.checked }))}
              className="size-4 accent-brand"
            />
            <span>Set as Primary Delivery Address</span>
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-11 cursor-pointer rounded-full border border-brand bg-transparent px-6 text-xs font-semibold text-brand transition-colors hover:bg-brand/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-11 cursor-pointer rounded-full bg-saffron px-6 text-xs font-semibold text-brand transition-all duration-200 hover:bg-saffron-hover"
            >
              Save Address
            </button>
          </div>
        </form>
      </dialog>
    </section>
  );
}

export const defaultAddressSeed = defaultProfileData.initialAddresses;
