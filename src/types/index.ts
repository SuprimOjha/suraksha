export type Contact = { id: string; name: string; relation: string; phone: string; initials: string };
export type AlertEvent = { id: string; type: string; detail: string; time: string; status: "Demo" | "Pending" | "Delivered" };
export type AppMode = "safe" | "journey" | "sos";