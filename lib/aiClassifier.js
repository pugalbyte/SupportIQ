export function classifyTicket(message) {
  const text = message.toLowerCase();

  let category = "General";
  let priority = "Low";
  let agent = "John";

  if (
    text.includes("payment") ||
    text.includes("money") ||
    text.includes("transaction")
  ) {
    category = "Payment";
    agent = "Sarah";
  } else if (
    text.includes("login") ||
    text.includes("password") ||
    text.includes("error")
  ) {
    category = "Technical";
    agent = "David";
  } else if (
    text.includes("refund") ||
    text.includes("return")
  ) {
    category = "Refund";
    agent = "Emma";
  }

  if (
    text.includes("urgent") ||
    text.includes("failed") ||
    text.includes("not working")
  ) {
    priority = "High";
  } else if (
    text.includes("delay") ||
    text.includes("issue")
  ) {
    priority = "Medium";
  }

  return { category, priority, agent };
}