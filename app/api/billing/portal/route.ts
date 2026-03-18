import { NextResponse } from "next/server";

import { createPaddlePortalLink, isPaddleServerConfigured } from "@/lib/billing/paddle";
import { getCurrentPortfolioBundle } from "@/lib/supabase/queries";

export async function POST() {
  try {
    if (!isPaddleServerConfigured()) {
      return NextResponse.json(
        { error: "Paddle billing is not configured on the server." },
        { status: 503 }
      );
    }

    const bundle = await getCurrentPortfolioBundle();

    if (!bundle) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!bundle.user.paddle_customer_id) {
      return NextResponse.json(
        { error: "No Paddle customer is connected to this account yet." },
        { status: 400 }
      );
    }

    const url = await createPaddlePortalLink({
      customerId: bundle.user.paddle_customer_id,
      subscriptionId: bundle.user.paddle_subscription_id
    });

    return NextResponse.json({ url });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to create a billing portal session."
      },
      { status: 400 }
    );
  }
}
