import crypto from "node:crypto";

export function gravatarUrl(input) {
  const hash = crypto
    .createHash("sha256")
    .update(input.trim().toLowerCase())
    .digest("hex");
  return `https://www.gravatar.com/avatar/${hash}?d=identicon&s=200`;
}

export function withAvatar(user) {
  if (!user) return user;
  return { ...user, avatarUrl: user.avatarUrl ?? gravatarUrl(user.username) };
  // swap user.username for user.email if you add emails
}
