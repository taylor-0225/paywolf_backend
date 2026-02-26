export type InvoiceStatus = "draft" | "paid";

export enum NotificationCategory {
  System = "system",
  Billing = "billing",
}

export type NotificationCategoryType = NotificationCategory.System | NotificationCategory.Billing;

export enum ScrapePlatformEnum {
  Twitter = "twitter",
  All = "all",
  Facebook = "facebook",
  LinkedIn = "linkedin",
  Telegram = "telegram",
  Instagram = "instagram",
}

export enum ScrapeStatusEnum {
  Waiting = "waiting",
  Processing = "processing",
  Completed = "completed",
  Failed = "failed",
}

export enum SearchTypeEnum {
  Person = "person",
  Job = "job",
  Company = "company",
}

export interface CountryType {
  code: string;
  label: string;
  phone: string;
  suggested?: boolean;
}

export enum CampaignStatusEnum {
  Preparing = "preparing",
  Waiting = "waiting",
  Processing = "processing",
  Completed = "completed",
  Paused = "paused",
  Failed = "failed",
}

export enum CampaignStrategy {
  Email = "email",
  LinkedinInvite = "connect_on_linkedin",
  LinkedinMessage = "message_on_linkedin",
  LinkedinFollow = "follow_on_linkedin",
}

export enum CustomerType {
  Company = "company",
  Individual = "individual",
}

export enum ScrapeTypeEnum {
  Leads,
  Company,
}

export enum PlanType {
  Free,
  Ultimate,
}

export enum PaymentMethod {
  WireTransfer = "wire",
  Card = "card",
  Crypto = "crypto",
}

export enum InvoiceState {
  InProgress = "in_progress",
  Paid = "paid",
  Canceled = "canceled",
  Failed = "failed",
}
