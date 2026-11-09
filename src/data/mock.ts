import type { Contact, AlertEvent } from "../types";

export const initialContacts: Contact[] = [
  { id: "c1", name: "Aarati Sharma", relation: "Sister", phone: "+977 98XXXXXXXX", initials: "AS" },
  { id: "c2", name: "Maya Rai", relation: "Trusted friend", phone: "+977 97XXXXXXXX", initials: "MR" },
];

export const initialEvents: AlertEvent[] = [
  { id: "e1", type: "System check", detail: "Prototype opened · no device connected", time: "Today, 9:40 AM", status: "Demo" },
  { id: "e2", type: "Journey completed", detail: "Sample journey · simulated data", time: "Yesterday, 6:15 PM", status: "Demo" },
];