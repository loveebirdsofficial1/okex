/*
 * Money helpers.
 *
 * Balances are stored in USD/USDT, but every amount the user or admin types is
 * in whole rupees. Converting at the edges with different rounding rules is
 * what used to leave a small residue (e.g. withdrawing ₹1300 left ₹52).
 *
 * Rules:
 *  - INR is always a whole rupee.
 *  - USD is rounded to 8 decimals (crypto precision) only for storage.
 *  - When an INR amount is supplied it is the source of truth.
 */

const USD_PRECISION = 1e8;

export function roundUsd(value) {
  const n = Number(value) || 0;
  return Math.round((n + Number.EPSILON) * USD_PRECISION) / USD_PRECISION;
}

export function roundInr(value) {
  const n = Number(value) || 0;
  return Math.round(n);
}

/*
 * Read an amount from a request body. `amount_inr` (whole rupees) wins over
 * `amount` (USDT) when both are present.
 */
export function readAmount(payload = {}, rate = 1) {
  const safeRate = Number(rate) > 0 ? Number(rate) : 1;
  const inrSent = Number(payload.amount_inr);
  const usdSent = Number(payload.amount);

  if (Number.isFinite(inrSent) && inrSent > 0) {
    const inr = roundInr(inrSent);
    return { inr, usd: roundUsd(inr / safeRate), source: 'inr' };
  }

  if (Number.isFinite(usdSent) && usdSent > 0) {
    const usd = roundUsd(usdSent);
    return { inr: roundInr(usd * safeRate), usd, source: 'usd' };
  }

  return { inr: 0, usd: 0, source: 'none' };
}

/*
 * Snapshot of a user's balance in both units. `available` excludes the frozen
 * hold, which is the money that can actually be withdrawn/deducted/frozen.
 */
export function balanceSnapshot(user, rate = 1) {
  const safeRate = Number(rate) > 0 ? Number(rate) : 1;
  const balance = Math.max(0, Number(user?.balance) || 0);
  const frozen = Math.max(0, Number(user?.frozen_balance) || 0);
  const availableUsd = Math.max(0, roundUsd(balance - frozen));

  return {
    balance,
    frozen,
    availableUsd,
    balanceInr: roundInr(balance * safeRate),
    frozenInr: roundInr(frozen * safeRate),
    availableInr: roundInr(availableUsd * safeRate),
  };
}

/*
 * True when the requested rupee amount means "use everything that is
 * available". The client's Max button also uses the same whole-rupee value,
 * but a 1 rupee tolerance absorbs client/server float differences.
 */
export function isFullBalanceRequest(requestedInr, availableInr, tolerance = 1) {
  const requested = roundInr(requestedInr);
  const available = roundInr(availableInr);

  if (available <= 0) return false;

  return requested >= available && requested - available <= tolerance;
}
