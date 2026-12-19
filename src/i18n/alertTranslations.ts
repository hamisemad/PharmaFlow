export function translateAlertMessage(
  message: string,
  t: (text: string) => string
): string {
  if (message === "No stock remaining") return t(message);

  let match = message.match(/^Only (.+) remaining$/);
  if (match) return `${t("Only")} ${translateUnitText(match[1], t)} ${t("remaining")}`;

  match = message.match(/^(.+) expired on (.+)$/);
  if (match) return `${translateUnitText(match[1], t)} ${t("expired on")} ${match[2]}`;

  match = message.match(/^(.+) expiring on (.+)$/);
  if (match) return `${translateUnitText(match[1], t)} ${t("expiring on")} ${match[2]}`;

  match = message.match(/^Outstanding balance: (.+) EGP\. Payment was due (.+) days ago\.$/);
  if (match) return `${t("Outstanding balance")}: ${match[1]} EGP. ${t("Payment was due")} ${match[2]} ${t("days ago")}.`;

  match = message.match(/^Outstanding balance: (.+) EGP\. Payment is due in (.+) days\.$/);
  if (match) return `${t("Outstanding balance")}: ${match[1]} EGP. ${t("Payment is due in")} ${match[2]} ${t("days")}.`;

  return t(message);
}

export function translateUnitText(
  text: string,
  t: (text: string) => string
): string {
  return text.replace(
    /\b(Boxes|Box|Packs|Pack|Packages|Package|Strips|Strip|Ampoules|Ampoule|Suppositories|Suppository|Sachets|Sachet|Bottles|Bottle|Tubes|Tube|Vials|Vial|Inhalers|Inhaler|Patches|Patch|Units|Unit|units|unit)\b/g,
    (unit) => t(unit)
  );
}
