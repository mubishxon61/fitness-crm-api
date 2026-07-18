/**
 * Plans (Tariflar) API (Mocked Locally)
 */

const INITIAL_PLANS = [
  { id: "plan-1", name: "1 Oylik Standart", durationDays: 30, price: 300000 },
  { id: "plan-2", name: "3 Oylik Premium", durationDays: 90, price: 800000 },
  { id: "plan-3", name: "1 Yillik VIP", durationDays: 360, price: 2500000 },
];

function getLocalPlans() {
  const plans = localStorage.getItem("pulse_plans");
  if (!plans) {
    localStorage.setItem("pulse_plans", JSON.stringify(INITIAL_PLANS));
    return INITIAL_PLANS;
  }
  return JSON.parse(plans);
}

export async function getPlans() {
  await new Promise((resolve) => setTimeout(resolve, 150));
  return getLocalPlans();
}

export async function addPlan({ name, durationDays, price }) {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const plans = getLocalPlans();
  const newPlan = {
    id: `plan-${Date.now()}`,
    name,
    durationDays: Number(durationDays),
    price: Number(price)
  };
  plans.push(newPlan);
  localStorage.setItem("pulse_plans", JSON.stringify(plans));
  return newPlan;
}

export async function deletePlan(planId) {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const plans = getLocalPlans();
  const filtered = plans.filter((p) => p.id !== planId);
  localStorage.setItem("pulse_plans", JSON.stringify(filtered));
  return { success: true };
}
