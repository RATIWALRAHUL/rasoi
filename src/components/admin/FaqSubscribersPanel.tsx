"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { faqCategoryFilters, type FaqCategoryId } from "@/data/faq-content";
import type { DbFaq, DbSubscriber } from "@/lib/backend/types";

export function FaqSubscribersPanel({
  faqs,
  subscribers,
  onRefresh,
}: {
  faqs: DbFaq[];
  subscribers: DbSubscriber[];
  onRefresh: () => Promise<void>;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState<Exclude<FaqCategoryId, "all">>("orders-delivery");
  const [orderIndex, setOrderIndex] = useState("1");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openCreate = () => {
    setEditId(null);
    setQuestion("");
    setAnswer("");
    setCategory("orders-delivery");
    setOrderIndex(String(faqs.length + 1));
    setFormOpen(true);
  };

  const openEdit = (faq: DbFaq) => {
    setEditId(faq.id);
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setCategory(faq.category);
    setOrderIndex(String(faq.orderIndex));
    setFormOpen(true);
  };

  const saveFaq = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    setSaving(true);
    try {
      const url = editId ? `/api/faqs/${encodeURIComponent(editId)}` : "/api/faqs";
      const res = await fetch(url, {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          answer: answer.trim(),
          category,
          orderIndex: Number(orderIndex) || 1,
        }),
      });
      if (res.ok) {
        setFeedback(editId ? "FAQ updated." : "Added FAQ item.");
        setFormOpen(false);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (faq: DbFaq) => {
    const res = await fetch(`/api/faqs/${encodeURIComponent(faq.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !faq.isActive }),
    });
    if (res.ok) {
      setFeedback(`FAQ ${!faq.isActive ? "enabled" : "hidden"} on /faq.`);
      await onRefresh();
    }
  };

  const deleteFaq = async (faq: DbFaq) => {
    const res = await fetch(`/api/faqs/${encodeURIComponent(faq.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback("FAQ removed.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-8">
      {feedback && (
        <p
          role="status"
          className="inline-block rounded-full bg-[#e7f4e9] px-4 py-1.5 text-[12.5px] font-semibold text-[#1d6b34]"
        >
          {feedback}
        </p>
      )}

      {/* FAQ Manager */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-brand">
              FAQ Help Center ({faqs.length} Questions)
            </h2>
            <p className="text-[13px] text-muted">
              Add, reorder, hide, or update customer help answers live on /faq
            </p>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-saffron px-5 text-[12.5px] font-semibold text-brand hover:bg-saffron-hover"
          >
            <Icon name="plus" className="size-4" />
            <span>Add FAQ</span>
          </button>
        </div>

        {formOpen && (
          <form
            onSubmit={saveFaq}
            className="space-y-3 rounded-2xl border border-saffron-hover/50 bg-callout/45 p-5 shadow-card"
          >
            <div className="grid gap-3 sm:grid-cols-[1.5fr_0.8fr_0.4fr]">
              <input
                type="text"
                required
                placeholder="Question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="h-11 rounded-xl border border-border bg-surface px-4 text-sm text-brand"
              />
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<FaqCategoryId, "all">)
                }
                className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm text-brand"
              >
                {faqCategoryFilters
                  .filter((c) => c.id !== "all")
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
              </select>
              <input
                type="number"
                min={1}
                placeholder="Order"
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
                className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm text-brand"
              />
            </div>

            <textarea
              rows={3}
              required
              placeholder="Answer shown when expanded..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface p-3.5 text-sm text-brand"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="h-10 cursor-pointer rounded-full border border-border bg-surface px-5 text-xs font-semibold text-brand"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-10 cursor-pointer rounded-full bg-brand px-6 text-xs font-semibold text-white hover:bg-cocoa"
              >
                {saving ? "Saving..." : editId ? "Save Changes" : "Publish FAQ"}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {faqs.map((faq) => (
            <article
              key={faq.id}
              className="rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-[min(100%,16rem)] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-bold text-muted">
                      #{faq.orderIndex} · {faq.categoryLabel}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                        faq.isActive
                          ? "bg-[#e7f4e9] text-[#1d6b34]"
                          : "bg-canvas text-muted"
                      }`}
                    >
                      {faq.isActive ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-[15.5px] font-semibold text-brand">
                    {faq.question}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-body">{faq.answer}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleActive(faq)}
                    className="h-8 cursor-pointer rounded-full border border-border bg-canvas px-3 text-[11.5px] font-semibold text-brand hover:bg-callout"
                  >
                    {faq.isActive ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(faq)}
                    className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-canvas text-brand hover:bg-callout"
                    aria-label={`Edit FAQ ${faq.question}`}
                  >
                    <Icon name="pencil" className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteFaq(faq)}
                    className="grid size-8 cursor-pointer place-items-center rounded-full border border-[#c83e21]/25 text-[#9b2b14] hover:bg-[#fdece8]"
                    aria-label={`Delete FAQ ${faq.question}`}
                  >
                    <Icon name="trash" className="size-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Newsletter Subscribers */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-brand">
          Newsletter Subscribers ({subscribers.length})
        </h2>
        <p className="mt-0.5 text-[12.5px] text-muted">
          Guests subscribed via Blog &amp; Recipes newsletter banners
        </p>

        <ul className="mt-4 divide-y divide-border">
          {subscribers.map((sub) => (
            <li
              key={sub.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[13px]"
            >
              <span className="font-semibold text-brand">{sub.email}</span>
              <span className="text-[12px] text-muted">
                Joined{" "}
                {new Date(sub.subscribedAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
