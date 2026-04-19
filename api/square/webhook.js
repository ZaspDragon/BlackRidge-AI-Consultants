import { createSupabaseAdmin, readRawBody, sendJson, squareGet, toLocalSubscriptionStatus, verifySquareSignature } from "./_shared.js";

async function findBusinessIdFromSquareCustomer(customerId, supabase) {
  if (!customerId) return null;

  const customerResponse = await squareGet(`/v2/customers/${customerId}`);
  const buyerEmail = customerResponse.customer?.email_address;
  if (!buyerEmail) return null;

  const { data: userRow, error } = await supabase
    .from("users")
    .select("*")
    .ilike("email", buyerEmail)
    .maybeSingle();

  if (error) throw error;
  return userRow?.business_id || null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  try {
    const rawBody = await readRawBody(req);
    const signature = req.headers["x-square-hmacsha256-signature"];

    if (!verifySquareSignature(rawBody, signature)) {
      return sendJson(res, 401, { error: "Invalid Square webhook signature." });
    }

    const event = rawBody ? JSON.parse(rawBody) : {};
    const eventType = event.type;

    if (!["subscription.created", "subscription.updated"].includes(eventType)) {
      return sendJson(res, 200, { received: true, ignored: true });
    }

    const squareSubscription = event.data?.object?.subscription;
    if (!squareSubscription?.id) {
      return sendJson(res, 400, { error: "Missing Square subscription payload." });
    }

    const supabase = createSupabaseAdmin();
    const businessId = await findBusinessIdFromSquareCustomer(squareSubscription.customer_id, supabase);

    if (!businessId) {
      return sendJson(res, 200, { received: true, warning: "No local business matched this Square customer yet." });
    }

    const nextStatus = toLocalSubscriptionStatus(squareSubscription.status);

    const { data: localSubscription, error: subscriptionError } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subscriptionError) throw subscriptionError;
    if (!localSubscription) {
      return sendJson(res, 200, { received: true, warning: "No local subscription row matched this business." });
    }

    const { error: updateError } = await supabase
      .from("subscriptions")
      .update({
        status: nextStatus,
        square_customer_id: squareSubscription.customer_id || "",
        square_subscription_id: squareSubscription.id,
        started_at: squareSubscription.start_date ? new Date(`${squareSubscription.start_date}T00:00:00`).toISOString() : localSubscription.started_at,
      })
      .eq("id", localSubscription.id);

    if (updateError) throw updateError;

    return sendJson(res, 200, { received: true, eventType, localStatus: nextStatus });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || "Square webhook handling failed." });
  }
}
