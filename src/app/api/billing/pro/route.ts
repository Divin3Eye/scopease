import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { persistentRateLimit } from "@/lib/abuse-protection";
import { createRazorpayPaymentLink } from "@/lib/razorpay";
import { supabaseServer } from "@/lib/supabase";
import { secureMutation } from "@/lib/security";

const DEFAULT_PRO_PRICE_INR = 999;

function proPrice() {
  const value = Number(process.env.SCOPEASE_PRO_PRICE_INR);
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_PRO_PRICE_INR;
}

export async function POST(req: Request) {
  try {
    const blocked = secureMutation(req, "billing:pro", 10);
    if (blocked) return blocked;
    const sb = await supabaseServer();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user?.email) return NextResponse.json({ error: "Login required" }, { status: 401 });
    const limited = await persistentRateLimit({ action: "billing:pro:user", identifier: user.id, limit: 5, windowMinutes: 60 });
    if (limited) return limited;

    await sb.from("profiles").upsert({ id: user.id, email: user.email });
    const { data: profile } = await sb.from("profiles").select("plan").eq("id", user.id).single();
    if (profile?.plan === "pro") return NextResponse.json({ message: "Pro is already active.", url: "/account/settings" });

    const link = await createRazorpayPaymentLink({
      referenceId: `pro_${user.id}`,
      amount: proPrice(),
      customer: { email: user.email },
      description: "Scopease Pro workspace",
      callbackUrl: `${process.env.NEXT_PUBLIC_APP_URL}/account/settings?upgrade=success`,
      notes: {
        kind: "pro_upgrade",
        user_id: user.id,
        email: user.email,
      },
    });

    return NextResponse.json({ message: "Redirecting to Razorpay checkout.", url: link.short_url });
  } catch (error) {
    return apiError(error);
  }
}
