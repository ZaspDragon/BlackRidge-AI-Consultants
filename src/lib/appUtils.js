export function cls(...items) {
  return items.filter(Boolean).join(" ");
}

export function hasUtility(className, prefix) {
  return className.split(" ").some((item) => item.startsWith(prefix));
}

export function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function getSubscriptionState(subscription) {
  if (!subscription) {
    return {
      label: "inactive",
      isTrial: false,
      isActive: false,
      isExpired: false,
      endsAt: null,
      daysLeft: 0,
    };
  }

  const endsAt = subscription.ends_at ? new Date(subscription.ends_at) : null;
  const now = new Date();
  const isTrial = subscription.status === "trialing";
  const isExpired = isTrial && endsAt ? endsAt.getTime() < now.getTime() : subscription.status === "trial_expired";
  const daysLeft = isTrial && endsAt && !isExpired ? Math.max(0, Math.ceil((endsAt.getTime() - now.getTime()) / 86400000)) : 0;

  return {
    label: isExpired ? "trial_expired" : subscription.status,
    isTrial: isTrial && !isExpired,
    isActive: subscription.status === "active" || (isTrial && !isExpired),
    isExpired,
    endsAt,
    daysLeft,
  };
}
