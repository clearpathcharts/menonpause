import { auth } from './firebase';

export function logVolunteerAction(type: string, minutes: number = 5) {
  const user = auth.currentUser;
  // ONLY for this specific user email
  if (!user || user.email !== 'p4fxmedia@gmail.com') return;

  const logStr = localStorage.getItem("volunteer_log") || "[]";
  let log: any[] = [];
  try {
    log = JSON.parse(logStr);
  } catch (e) {
    log = [];
  }

  const entry = {
    type: type,
    minutes: minutes,
    timestamp: new Date().toISOString()
  };

  log.push(entry);
  localStorage.setItem("volunteer_log", JSON.stringify(log));
  window.dispatchEvent(new Event('volunteer_log_updated'));
}

export function getVolunteerHours(): string {
  const logStr = localStorage.getItem("volunteer_log") || "[]";
  let log: any[] = [];
  try {
    log = JSON.parse(logStr);
  } catch (e) {
    log = [];
  }

  const totalMinutes = log.reduce((sum: number, entry: any) => sum + (entry.minutes || 0), 0);
  return (totalMinutes / 60).toFixed(2);
}

export function exportVolunteerLog() {
  const log = localStorage.getItem("volunteer_log") || "[]";
  const blob = new Blob([log], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "volunteer_log.json";
  a.click();
}
