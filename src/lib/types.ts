export interface SKU {
  id: string;
  sku_code: string;
  product_name: string;
  category: string;
  brand: string;
  description: string;
  price_jpy: number;
  attributes: Record<string, string>;
  completeness_score: number;
  missing_attributes: string[];
  status: "active" | "inactive";
  imported_at: string;
  created_at: string;
  updated_at: string;
}

export interface ContentItem {
  id: string;
  sku_id: string;
  channel_template_id: string;
  brand_rule_id: string;
  title: string;
  body: string;
  generated_body: string | null;
  channel: "rakuten" | "amazon" | "own_ec";
  status: "draft" | "pending_review" | "in_review" | "approved" | "rejected" | "published";
  version: number;
  compliance_score: number | null;
  violation_count: number;
  word_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BrandRule {
  id: string;
  rule_name: string;
  brand: string;
  tone_description: string;
  preferred_expressions: string[];
  forbidden_expressions: string[];
  fixed_text_blocks: { label: string; text: string }[];
  category_scope: string | null;
  is_active: boolean;
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface ChannelTemplate {
  id: string;
  template_name: string;
  channel: "rakuten" | "amazon" | "own_ec";
  max_title_length: number;
  max_body_length: number;
  required_attributes: string[];
  forbidden_patterns: string[];
  html_allowed: boolean;
  format_template: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApprovalQueueItem {
  id: string;
  content_item_id: string;
  assignee_name: string;
  queue_status: "pending" | "in_review" | "approved" | "rejected";
  priority: "high" | "normal" | "low";
  submitted_at: string;
  reviewed_at: string | null;
  reviewer_name: string | null;
  review_comment: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewHistory {
  id: string;
  approval_queue_item_id: string;
  action: "submitted" | "approved" | "rejected" | "comment";
  actor_name: string;
  comment: string | null;
  diff_summary: string | null;
  acted_at: string;
  created_at: string;
}

export interface DashboardKPI {
  pending_count: number;
  pending_trend: number;
  publish_rate: number;
  publish_rate_trend: number;
  avg_review_hours: number;
  avg_review_trend: number;
  sku_coverage: number;
  sku_coverage_trend: number;
  rejection_rate: number;
  rejection_rate_trend: number;
}

export interface TrendDataPoint {
  date: string;
  approved_count: number;
  published_count: number;
}

export interface ChannelDistribution {
  channel: string;
  count: number;
}

export interface ActivityItem {
  id: string;
  action: "submitted" | "approved" | "rejected" | "comment";
  actor_name: string;
  content_title: string;
  acted_at: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}
