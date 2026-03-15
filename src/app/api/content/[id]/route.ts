import { NextResponse } from "next/server";
import { contentItems, skus, brandRules, channelTemplates, reviewHistories, approvalQueueItems } from "@/lib/seed-data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const content = contentItems.find((c) => c.id === id);
  if (!content) return NextResponse.json({ error: "Content not found" }, { status: 404 });
  const sku = skus.find((s) => s.id === content.sku_id);
  const brandRule = brandRules.find((b) => b.id === content.brand_rule_id);
  const template = channelTemplates.find((t) => t.id === content.channel_template_id);
  const queueItem = approvalQueueItems.find((a) => a.content_item_id === content.id);
  const reviews = queueItem
    ? reviewHistories.filter((r) => r.approval_queue_item_id === queueItem.id).sort((a, b) => new Date(b.acted_at).getTime() - new Date(a.acted_at).getTime())
    : [];
  const violations = brandRule ? brandRule.forbidden_expressions.filter((expr) => content.body.includes(expr)) : [];

  return NextResponse.json({
    ...content,
    sku,
    brand_rule: brandRule,
    channel_template: template,
    queue_item: queueItem,
    review_history: reviews,
    violations,
  });
}
