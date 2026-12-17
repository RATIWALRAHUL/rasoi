import { Icon } from "@/components/ui/Icon";
import { contactPageContent } from "@/data/contact-content";

export function ContactCards() {
  const { phone, email } = contactPageContent.cards;

  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 lg:grid-cols-1">
      {/* Call Us */}
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-saffron text-brand shadow-card"
        >
          <Icon name="phone" className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold leading-tight text-brand">
            {phone.title}
          </h2>
          <a
            href={phone.telHref}
            className="mt-0.5 inline-block text-[14px] font-semibold text-brand underline-offset-2 hover:underline"
          >
            {phone.displayPhone}
          </a>
          <p className="mt-0.5 text-[12px] font-medium text-muted">{phone.hours}</p>
        </div>
      </div>

      {/* Email Us */}
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-saffron text-brand shadow-card"
        >
          <Icon name="mail" className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold leading-tight text-brand">
            {email.title}
          </h2>
          <a
            href={email.mailtoHref}
            className="mt-0.5 inline-block break-all text-[14px] font-semibold text-brand underline-offset-2 hover:underline"
          >
            {email.address}
          </a>
          <p className="mt-0.5 text-[12px] font-medium text-muted">
            {email.responseInfo}
          </p>
        </div>
      </div>
    </div>
  );
}
