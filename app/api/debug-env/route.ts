import { NextResponse } from "next/server"
export const dynamic = "force-dynamic"
export async function GET() {
  const key = process.env.ASAAS_API_KEY
  return NextResponse.json({
    hasKey: !!key,
    isPlaceholder: key === "sua_api_key_aqui",
    keyStart: (key || "VAZIA").slice(0, 12),
    sandbox: process.env.ASAAS_SANDBOX,
    allAsaasKeys: Object.keys(process.env).filter((k) => k.includes("ASAAS")),
  })
}
