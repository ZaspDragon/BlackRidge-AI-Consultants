import crypto from "node:crypto";
import { createSupabaseAdmin, createSupabaseUserClient, findBusinessContextBySubscription, getAppUrl, requireEnv, sendJson, squareRequest, readJsonBody } from "./_shared.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  try {
    requireEnv("SQUARE_ACCESS_TOKEN");
    requireEnv("SQUARE_LOCATION_ID");

    const body = await readJsonBody(req);
    const subscriptionId = body.subscriptionId;
    const accessToken = body.accessToken;

    if (!subscriptionId) {
      return sendJson(res, 400, { error: "Missing subscriptionId." });
    }

    const supabase = accessToken ? createSupabaseUserClient(accessToken) : createSupabaseAdmin();
    const { localSubscription, business, plan, userRow } = await findBusinessContextBySubscription(subscriptionId, supabase);

    if (!plan.square_variation_id) {
      return sendJson(res, 400, {
        error: `Square variation ID is missing for the ${plan.name} plan. Add square_variation_id in public.plans before starting checkout.`,
      });
    }

    const redirectUrl = `${getAppUrl()}/?square=success&subscription_id=${localSubscription.id}`;
    const idempotencyKey = crypto.randomUUID();

    const payload = {
      idempotency_key: idempotencyKey,
      quick_pay: {
        name: `${plan.name} for ${business.name}`,
        price_money: {
          amount: Number(plan.price_monthly) * 100,
          currency: "USD",
        },
        location_id: requireEnv("SQUARE_LOCATION_ID"),
      },
      checkout_options: {
        redirect_url: redirectUrl,
        subscription_plan_id: plan.square_variation_id,
        merchant_support_email: userRow?.email || "",
      },
      pre_populated_data: {
        buyer_email: userRow?.email || "",
      },
      description: `${plan.name} subscription checkout for ${business.name}`,
      payment_note: `BlackRidge AI subscription for ${business.name}. Setup fees can be invoiced separately.`,
    };

    const squareResponse = await squareRequest("/v2/online-checkout/payment-links", payload);
    const paymentLink = squareResponse.payment_link;

    const updateClient = createSupabaseAdmin();
    const { error: updateError } = await updateClient
      .from("subscriptions")
      .update({
        square_checkout_id: paymentLink?.id || "",
        status: localSubscription.status === "trialing" ? "trialing" : "pending_checkout",
      })
      .eq("id", localSubscription.id);

    if (updateError) throw updateError;

    return sendJson(res, 200, {
      url: paymentLink?.url,
      paymentLinkId: paymentLink?.id,
      orderId: paymentLink?.order_id || "",
      note: "Square subscription checkout created. Monthly billing is handled by Square. Setup fees can be invoiced separately.",
    });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || "Could not create Square checkout." });
  }
}
