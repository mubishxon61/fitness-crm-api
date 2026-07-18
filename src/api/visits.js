/**
 * Visits (Tashriflar) API (Mocked Locally)
 */

const INITIAL_VISITS = [
  {
    id: "visit-1",
    clientId: "P-1001",
    clientName: "Aliyev Toshpo'lat",
    checkInAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    checkOutAt: null // currently in gym
  },
  {
    id: "visit-2",
    clientId: "P-1002",
    clientName: "Karimova Zilola",
    checkInAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    checkOutAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  }
];

function getLocalVisits() {
  const visits = localStorage.getItem("pulse_visits");
  if (!visits) {
    localStorage.setItem("pulse_visits", JSON.stringify(INITIAL_VISITS));
    return INITIAL_VISITS;
  }
  return JSON.parse(visits);
}

export async function getVisits() {
  await new Promise((resolve) => setTimeout(resolve, 150));
  return getLocalVisits();
}

export async function getCurrentlyInGym() {
  await new Promise((resolve) => setTimeout(resolve, 100));
  const visits = getLocalVisits();
  return visits.filter((v) => v.checkOutAt === null);
}

export async function getOpenVisitForClient(clientId) {
  await new Promise((resolve) => setTimeout(resolve, 100));
  const visits = getLocalVisits();
  return visits.find((v) => v.clientId === clientId && v.checkOutAt === null) || null;
}

export async function checkIn(clientId) {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const visits = getLocalVisits();
  const clients = JSON.parse(localStorage.getItem("pulse_clients") || "[]");
  const client = clients.find((c) => c.id === clientId);
  if (!client) throw new Error("Mijoz topilmadi");
  
  const openVisit = visits.find((v) => v.clientId === clientId && v.checkOutAt === null);
  
  if (openVisit) {
    // Check out
    openVisit.checkOutAt = new Date().toISOString();
    localStorage.setItem("pulse_visits", JSON.stringify(visits));
    return { visit: openVisit, action: "checkout" };
  } else {
    // Check in
    const newVisit = {
      id: `visit-${Date.now()}`,
      clientId,
      clientName: client.fullName,
      checkInAt: new Date().toISOString(),
      checkOutAt: null
    };
    visits.push(newVisit);
    localStorage.setItem("pulse_visits", JSON.stringify(visits));
    return { visit: newVisit, action: "checkin" };
  }
}

export async function getTodayStats() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const visits = getLocalVisits();
  const clients = JSON.parse(localStorage.getItem("pulse_clients") || "[]");
  const plans = JSON.parse(localStorage.getItem("pulse_plans") || "[]");
  
  // Today's visitors (anyone checked in today)
  const todayStr = new Date().toISOString().split("T")[0];
  const todayVisitors = visits.filter((v) => v.checkInAt.startsWith(todayStr)).length;
  
  // Currently in gym
  const currentlyInGym = visits.filter((v) => v.checkOutAt === null).length;
  
  // Monthly revenue: sum of plan prices of all clients registered this month
  const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
  const monthlyRevenue = clients.reduce((sum, c) => {
    const start = c.subscriptionStart || c.subscription_end || "";
    if (start.startsWith(currentMonth)) {
      const plan = plans.find((p) => p.id === c.planId) || { price: 300000 };
      return sum + (plan.price - (c.debt || 0));
    }
    return sum;
  }, 5800000); // 5.8m base
  
  return {
    todayVisitors,
    currentlyInGym,
    monthlyRevenue
  };
}
