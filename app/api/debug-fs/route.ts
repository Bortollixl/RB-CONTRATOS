import { NextResponse } from "next/server"
import * as fs from "fs"
import * as path from "path"
export const dynamic = "force-dynamic"
export async function GET() {
  const candidates = [
    path.resolve(process.cwd(), ".env.local"),
    "C:\\Users\\gabriel.silva\\Downloads\\rb-contratos-nextjs\\rb-contratos\\.env.local",
  ]
  const results = candidates.map((f) => {
    let exists = false, raw = "", key = ""
    try {
      exists = fs.existsSync(f)
      raw = fs.readFileSync(f, "utf8")
      const m = raw.split("\n").find((l) => l.startsWith("ASAAS_API_KEY="))
      key = m ? m.slice("ASAAS_API_KEY=".length).trim() : ""
    } catch (e: any) { raw = "ERRO: " + e.message }
    return { file: f, exists, keyLen: key.length, keyStart: key.slice(0, 12) }
  })
  return NextResponse.json({ cwd: process.cwd(), results })
}
