"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Globe2,
  RotateCcw,
  Save,
  Settings2,
  UserCog,
} from "lucide-react";
import { PageHeader, Panel } from "@/components/admin/ui";
import { notify } from "@/lib/admin-toast";

const SETTINGS_KEY = "kb-admin-settings";

const defaultSettings = {
  siteName: "KrishiBondhu",
  tagline: "Smart agriculture for a better harvest",
  supportEmail: "support@krishibondhu.com",
  supportPhone: "+880 1700-000000",
  address: "Farmgate, Dhaka, Bangladesh",
  adminName: "Admin User",
  adminEmail: "admin@krishibondhu.com",
  adminPhone: "+880 1700-111111",
  emailAlerts: true,
  smsAlerts: false,
  orderAlerts: true,
  complaintAlerts: true,
  maintenance: false,
  autoApproveFarmers: false,
  autoApproveProducts: false,
  language: "English",
};

type AdminSettings = typeof defaultSettings;

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
      <div>
        <p className="text-sm font-bold text-slate-800">{label}</p>
        <p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-green-700" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettings>(defaultSettings);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        setSettings({ ...defaultSettings, ...JSON.parse(saved) });
      }
    } catch {}
  }, []);

  const update = <K extends keyof AdminSettings>(
    key: K,
    value: AdminSettings[K],
  ) => setSettings((prev) => ({ ...prev, [key]: value }));

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      notify("Settings saved");
    } catch {
      notify("Could not save settings in this browser", "warning");
    }
  };

  const reset = () => {
    setSettings(defaultSettings);
    try {
      localStorage.removeItem(SETTINGS_KEY);
    } catch {}
    notify("Settings reset to defaults", "info");
  };

  return (
    <form id="settings-form" onSubmit={save} className="grid gap-6">
      <PageHeader
        eyebrow="Administration"
        title="Settings"
        description="Manage website information, admin profile, notifications and platform preferences."
        action={
          <button type="submit" className="btn-primary text-sm">
            <Save size={15} /> Save changes
          </button>
        }
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Website information"
          description="Public details shown across the platform"
        >
          <div className="grid gap-4 p-5">
            <div className="flex items-center gap-2 text-green-700">
              <Globe2 size={17} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Brand & contact
              </span>
            </div>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Website name
              <input
                className="field"
                value={settings.siteName}
                onChange={(event) => update("siteName", event.target.value)}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Tagline
              <input
                className="field"
                value={settings.tagline}
                onChange={(event) => update("tagline", event.target.value)}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                Support email
                <input
                  className="field"
                  type="email"
                  value={settings.supportEmail}
                  onChange={(event) => update("supportEmail", event.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                Support phone
                <input
                  className="field"
                  value={settings.supportPhone}
                  onChange={(event) => update("supportPhone", event.target.value)}
                />
              </label>
            </div>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Office address
              <input
                className="field"
                value={settings.address}
                onChange={(event) => update("address", event.target.value)}
              />
            </label>
          </div>
        </Panel>

        <Panel
          title="Admin profile"
          description="Your administrator account details"
        >
          <div className="grid gap-4 p-5">
            <div className="flex items-center gap-2 text-green-700">
              <UserCog size={17} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Account
              </span>
            </div>
            <div className="flex items-center gap-4 rounded-2xl bg-green-50 p-4">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-green-800 text-lg font-black text-white">
                {settings.adminName
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <div>
                <p className="font-extrabold text-slate-900">{settings.adminName}</p>
                <p className="text-sm text-green-700">Super administrator</p>
              </div>
            </div>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Full name
              <input
                className="field"
                value={settings.adminName}
                onChange={(event) => update("adminName", event.target.value)}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                Email
                <input
                  className="field"
                  type="email"
                  value={settings.adminEmail}
                  onChange={(event) => update("adminEmail", event.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
                Phone
                <input
                  className="field"
                  value={settings.adminPhone}
                  onChange={(event) => update("adminPhone", event.target.value)}
                />
              </label>
            </div>
          </div>
        </Panel>

        <Panel
          title="Notifications"
          description="Choose which alerts the admin team receives"
        >
          <div className="px-5 py-2">
            <div className="flex items-center gap-2 pt-3 text-green-700">
              <Bell size={17} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Alert channels
              </span>
            </div>
            <Toggle
              checked={settings.emailAlerts}
              onChange={(value) => update("emailAlerts", value)}
              label="Email notifications"
              description="Receive important platform updates by email."
            />
            <Toggle
              checked={settings.smsAlerts}
              onChange={(value) => update("smsAlerts", value)}
              label="SMS notifications"
              description="Get urgent alerts on the admin phone number."
            />
            <Toggle
              checked={settings.orderAlerts}
              onChange={(value) => update("orderAlerts", value)}
              label="New order alerts"
              description="Notify the team when a new order is placed."
            />
            <Toggle
              checked={settings.complaintAlerts}
              onChange={(value) => update("complaintAlerts", value)}
              label="Complaint alerts"
              description="Notify the team when a new complaint arrives."
            />
          </div>
        </Panel>

        <Panel
          title="System settings"
          description="Platform behaviour and moderation rules"
        >
          <div className="px-5 py-2">
            <div className="flex items-center gap-2 pt-3 text-green-700">
              <Settings2 size={17} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Platform
              </span>
            </div>
            <Toggle
              checked={settings.maintenance}
              onChange={(value) => update("maintenance", value)}
              label="Maintenance mode"
              description="Show a maintenance notice to public visitors."
            />
            <Toggle
              checked={settings.autoApproveFarmers}
              onChange={(value) => update("autoApproveFarmers", value)}
              label="Auto-approve farmer accounts"
              description="Approve new farmer registrations automatically."
            />
            <Toggle
              checked={settings.autoApproveProducts}
              onChange={(value) => update("autoApproveProducts", value)}
              label="Auto-approve product listings"
              description="Publish new listings without manual review."
            />
            <label className="mt-4 grid gap-1.5 text-sm font-semibold text-slate-700">
              Default language
              <select
                className="field"
                value={settings.language}
                onChange={(event) => update("language", event.target.value)}
              >
                {["English", "বাংলা", "Both English & বাংলা"].map((language) => (
                  <option key={language}>{language}</option>
                ))}
              </select>
            </label>
          </div>
        </Panel>
      </div>

      <div className="flex flex-col-reverse gap-2 pb-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={reset} className="btn-light">
          <RotateCcw size={15} /> Reset defaults
        </button>
        <button type="submit" className="btn-primary">
          <Save size={15} /> Save changes
        </button>
      </div>
    </form>
  );
}
