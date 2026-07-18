/**
 * Clients API (Mocked Locally)
 */

const INITIAL_CLIENTS = [
  {
    id: "P-1001",
    fullName: "Aliyev Toshpo'lat",
    phone: "+998901234567",
    photoUrl: "",
    planId: "plan-1",
    subscriptionStart: new Date().toISOString().split("T")[0],
    subscriptionEnd: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 15 days left
    debt: 0
  },
  {
    id: "P-1002",
    fullName: "Karimova Zilola",
    phone: "+998937654321",
    photoUrl: "",
    planId: "plan-2",
    subscriptionStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    subscriptionEnd: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 60 days left
    debt: 0
  },
  {
    id: "P-1003",
    fullName: "Sodiqov Dilshod",
    phone: "+998971112233",
    photoUrl: "",
    planId: "plan-1",
    subscriptionStart: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    subscriptionEnd: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // expired 5 days ago
    debt: 100000
  }
];

function getLocalClients() {
  const clients = localStorage.getItem("pulse_clients");
  if (!clients) {
    localStorage.setItem("pulse_clients", JSON.stringify(INITIAL_CLIENTS));
    return INITIAL_CLIENTS;
  }
  return JSON.parse(clients);
}

export async function getClients() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return getLocalClients();
}

export async function getClientById(id) {
  await new Promise((resolve) => setTimeout(resolve, 100));
  const clients = getLocalClients();
  return clients.find((c) => c.id === id) || null;
}

export async function searchClientByIdOrPhone(query) {
  if (!query?.trim()) return null;
  await new Promise((resolve) => setTimeout(resolve, 150));
  const q = query.trim().toLowerCase();
  const clients = getLocalClients();
  const found = clients.filter(
    (c) =>
      c.id.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.fullName || "").toLowerCase().includes(q)
  );
  return found[0] || null;
}

export async function addClient({ fullName, phone, photoUrl, planId, paid }) {
  await new Promise((resolve) => setTimeout(resolve, 250));
  const clients = getLocalClients();
  
  // Find plan duration
  const plans = JSON.parse(localStorage.getItem("pulse_plans") || "[]");
  const plan = plans.find((p) => p.id === planId) || { durationDays: 30, price: 300000 };
  
  const start = new Date();
  const end = new Date(start.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
  
  const newClient = {
    id: `P-${Math.floor(1000 + Math.random() * 9000)}`,
    fullName,
    phone,
    photoUrl: photoUrl || "",
    planId,
    subscriptionStart: start.toISOString().split("T")[0],
    subscriptionEnd: end.toISOString().split("T")[0],
    debt: paid ? 0 : plan.price
  };
  
  clients.push(newClient);
  localStorage.setItem("pulse_clients", JSON.stringify(clients));
  return newClient;
}

export async function updateClient(clientId, patch) {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const clients = getLocalClients();
  const idx = clients.findIndex((c) => c.id === clientId);
  if (idx !== -1) {
    clients[idx] = { ...clients[idx], ...patch };
    localStorage.setItem("pulse_clients", JSON.stringify(clients));
    return clients[idx];
  }
  throw new Error("Mijoz topilmadi");
}

export async function deleteClient(clientId) {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const clients = getLocalClients();
  const filtered = clients.filter((c) => c.id !== clientId);
  localStorage.setItem("pulse_clients", JSON.stringify(filtered));
  return { success: true };
}

export async function renewSubscription(clientId, planId, paid) {
  await new Promise((resolve) => setTimeout(resolve, 250));
  const clients = getLocalClients();
  const idx = clients.findIndex((c) => c.id === clientId);
  if (idx === -1) throw new Error("Mijoz topilmadi");
  
  const plans = JSON.parse(localStorage.getItem("pulse_plans") || "[]");
  const plan = plans.find((p) => p.id === planId) || { durationDays: 30, price: 300000 };
  
  const currentEnd = new Date(clients[idx].subscriptionEnd || clients[idx].subscription_end);
  const start = isNaN(currentEnd.getTime()) || currentEnd < new Date() ? new Date() : currentEnd;
  const end = new Date(start.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
  
  clients[idx].planId = planId;
  clients[idx].subscriptionStart = start.toISOString().split("T")[0];
  clients[idx].subscriptionEnd = end.toISOString().split("T")[0];
  clients[idx].debt = paid ? 0 : plan.price;
  
  localStorage.setItem("pulse_clients", JSON.stringify(clients));
  return clients[idx];
}
