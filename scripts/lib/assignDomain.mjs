export const DOMAIN_ORDER = ["secure", "resilient", "high-performing", "cost-optimized"];

const DOMAIN_KEYWORDS = {
  secure: [
    "iam", "kms", "encrypt", "security group", "waf", "shield", "guardduty", "macie",
    "secrets manager", "cognito", "mfa", "network acl", "private subnet", "vpc endpoint", "least privilege",
  ],
  resilient: [
    "auto scaling", "multi-az", "multi az", "failover", "backup", "disaster recovery",
    "snapshot", "replication", "route 53", "high availability", "fault toleran", "durability",
  ],
  "high-performing": [
    "latency", "cache", "cloudfront", "read replica", "elasticache", "throughput",
    "iops", "performance", "global accelerator", "edge location", "provisioned",
  ],
  "cost-optimized": [
    "cost", "reserved instance", "savings plan", "spot instance", "lifecycle",
    "glacier", "right-siz", "budget", "cost explorer", "tiering", "on-demand",
  ],
};

export function assignDomain(text) {
  const lower = text.toLowerCase();
  let best = null;
  let bestCount = -1;
  for (const domain of DOMAIN_ORDER) {
    const count = DOMAIN_KEYWORDS[domain].reduce((sum, kw) => sum + (lower.includes(kw) ? 1 : 0), 0);
    if (count > bestCount) {
      bestCount = count;
      best = domain;
    }
  }
  return bestCount > 0 ? best : "resilient";
}
