export function stripeTestKey() {
  const key = process.env.STRIPE_TEST_SECRET_KEY?.trim();
  return key && /^(sk|rk)_test_[A-Za-z0-9]+$/.test(key) ? key : undefined;
}

export function stripeCheckout(path: string, key: string, body?: URLSearchParams) {
  return fetch(`https://api.stripe.com/v1/checkout/sessions${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${key}` },
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
}
