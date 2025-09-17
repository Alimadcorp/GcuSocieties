import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

const redis = Redis.fromEnv();
const KEY = "comments";

export async function GET() {
  const raw = await redis.lrange(KEY, 0, -1);
  return NextResponse.json(raw);
}

export async function POST(req) {
  const { text, channel } = await req.json();
  if (!text?.trim()) {
    return NextResponse.json({ error: "Empty comment" }, { status: 400 });
  }
  let comment = { text: text.trim(), createdAt: Date.now() };
  if(channel) comment.channel = channel;
  await redis.lpush(KEY, JSON.stringify(comment));
  return NextResponse.json(comment);
}
