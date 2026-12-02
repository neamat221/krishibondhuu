"use client";

import { useMemo, useState } from "react";
import {
  CloudRain,
  CloudSun,
  Leaf,
  Pencil,
  Plus,
  RefreshCw,
  Thermometer,
  Trash2,
} from "lucide-react";
import {
  cropTips as initialTips,
  weatherDistricts as initialDistricts,
  type CropTip,
  type WeatherDistrict,
} from "@/data/admin";
import {
  PageHeader,
  Panel,
  StatCard,
  TableShell,
  Td,
  Th,
} from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import { confirmAction, notify } from "@/lib/admin-toast";

export default function AdminWeatherPage() {
  const [districts, setDistricts] = useState<WeatherDistrict[]>(initialDistricts);
  const [tips, setTips] = useState<CropTip[]>(initialTips);
  const [editDistrict, setEditDistrict] = useState<WeatherDistrict | null>(null);
  const [districtDraft, setDistrictDraft] = useState({
    condition: "",
    temp: "",
    rain: "",
    humidity: "",
  });
  const [showTipForm, setShowTipForm] = useState(false);
  const [editingTipId, setEditingTipId] = useState<number | null>(null);
  const [tipDraft, setTipDraft] = useState({
    title: "",
    crop: "",
    season: "",
    tip: "",
  });

  const averageTemp = useMemo(() => {
    if (districts.length === 0) return 0;
    const total = districts.reduce((sum, item) => sum + item.temp, 0);
    return Math.round(total / districts.length);
  }, [districts]);

  const heavyRain = districts.filter((item) => item.rain >= 60).length;

  const openDistrictEdit = (district: WeatherDistrict) => {
    setEditDistrict(district);
    setDistrictDraft({
      condition: district.condition,
      temp: String(district.temp),
      rain: String(district.rain),
      humidity: String(district.humidity),
    });
  };

  const saveDistrict = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editDistrict) return;
    setDistricts((prev) =>
      prev.map((district) =>
        district.id === editDistrict.id
          ? {
              ...district,
              condition: districtDraft.condition,
              temp: Number(districtDraft.temp) || district.temp,
              rain: Number(districtDraft.rain) || 0,
              humidity: Number(districtDraft.humidity) || 0,
              updated: "Just now",
            }
          : district,
      ),
    );
    notify("Weather information updated");
    setEditDistrict(null);
  };

  const refreshAll = () => {
    setDistricts((prev) =>
      prev.map((district) => ({ ...district, updated: "Just now" })),
    );
    notify("Weather data refreshed");
  };

  const openNewTip = () => {
    setEditingTipId(null);
    setTipDraft({ title: "", crop: "", season: "", tip: "" });
    setShowTipForm(true);
  };

  const openEditTip = (tip: CropTip) => {
    setEditingTipId(tip.id);
    setTipDraft({
      title: tip.title,
      crop: tip.crop,
      season: tip.season,
      tip: tip.tip,
    });
    setShowTipForm(true);
  };

  const saveTip = (event: React.FormEvent) => {
    event.preventDefault();
    if (!tipDraft.title.trim() || !tipDraft.tip.trim()) {
      notify("Tip title and details are required", "warning");
      return;
    }
    if (editingTipId !== null) {
      setTips((prev) =>
        prev.map((tip) =>
          tip.id === editingTipId ? { ...tip, ...tipDraft } : tip,
        ),
      );
      notify("Crop recommendation updated");
    } else {
      setTips((prev) => [{ id: Date.now(), ...tipDraft }, ...prev]);
      notify("Crop recommendation added");
    }
    setShowTipForm(false);
  };

  const removeTip = async (tip: CropTip) => {
    const confirmed = await confirmAction(
      "Delete crop recommendation?",
      tip.title,
      "Delete",
    );
    if (!confirmed) return;
    setTips((prev) => prev.filter((item) => item.id !== tip.id));
    notify("Recommendation deleted", "warning");
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Climate guidance"
        title="Weather & crop management"
        description="Maintain district weather information, crop recommendations and seasonal farming tips."
        action={
          <button type="button" onClick={refreshAll} className="btn-primary text-sm">
            <RefreshCw size={15} /> Refresh weather
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CloudSun} label="Districts tracked" value={districts.length} hint="Weather coverage" />
        <StatCard icon={Thermometer} label="Average temp" value={`${averageTemp}°C`} hint="Across districts" />
        <StatCard icon={CloudRain} label="Rain alerts" value={heavyRain} hint="Districts above 60%" />
        <StatCard icon={Leaf} label="Crop tips" value={tips.length} hint="Published recommendations" />
      </div>

      <Panel
        title="District weather"
        description="Update live weather values shown to farmers"
      >
        <TableShell>
          <thead>
            <tr>
              <Th>District</Th>
              <Th>Condition</Th>
              <Th>Temperature</Th>
              <Th>Rain chance</Th>
              <Th>Humidity</Th>
              <Th>Updated</Th>
              <Th>Action</Th>
            </tr>
          </thead>
          <tbody>
            {districts.map((district) => (
              <tr key={district.id} className="hover:bg-green-50/40">
                <Td className="font-bold text-slate-900">{district.district}</Td>
                <Td className="text-slate-600">{district.condition}</Td>
                <Td className="font-semibold text-slate-700">{district.temp}°C</Td>
                <Td>
                  <span className="text-slate-600">{district.rain}%</span>
                  {district.rain >= 60 && (
                    <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                      Alert
                    </span>
                  )}
                </Td>
                <Td className="text-slate-500">{district.humidity}%</Td>
                <Td className="whitespace-nowrap text-slate-400">{district.updated}</Td>
                <Td>
                  <button
                    type="button"
                    onClick={() => openDistrictEdit(district)}
                    className="admin-action admin-action-blue"
                  >
                    <Pencil size={12} /> Update
                  </button>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      </Panel>

      <Panel
        title="Crop recommendations & tips"
        description="Seasonal guidance published to farmers"
        action={
          <button type="button" onClick={openNewTip} className="btn-primary text-sm">
            <Plus size={15} /> Add tip
          </button>
        }
      >
        <div className="grid gap-4 p-5 md:grid-cols-2">
          {tips.map((tip) => (
            <article
              key={tip.id}
              className="rounded-2xl border border-slate-100 bg-slate-50/40 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-slate-900">{tip.title}</h3>
                  <p className="mt-1 text-xs font-semibold text-green-700">
                    {tip.crop} · {tip.season}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditTip(tip)}
                    className="admin-action admin-action-blue"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTip(tip)}
                    className="admin-action admin-action-red"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{tip.tip}</p>
            </article>
          ))}
        </div>
      </Panel>

      <AdminModal
        open={Boolean(editDistrict)}
        title={editDistrict ? `Update ${editDistrict.district} weather` : "Update weather"}
        description="These values are displayed on the farmer weather page"
        onClose={() => setEditDistrict(null)}
        footer={
          <>
            <button type="button" className="btn-light" onClick={() => setEditDistrict(null)}>
              Cancel
            </button>
            <button type="submit" form="district-form" className="btn-primary">
              Save weather
            </button>
          </>
        }
      >
        <form id="district-form" onSubmit={saveDistrict} className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
            Condition
            <input
              className="field"
              value={districtDraft.condition}
              onChange={(event) =>
                setDistrictDraft({ ...districtDraft, condition: event.target.value })
              }
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Temperature (°C)
            <input
              className="field"
              type="number"
              value={districtDraft.temp}
              onChange={(event) =>
                setDistrictDraft({ ...districtDraft, temp: event.target.value })
              }
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Rain chance (%)
            <input
              className="field"
              type="number"
              min="0"
              max="100"
              value={districtDraft.rain}
              onChange={(event) =>
                setDistrictDraft({ ...districtDraft, rain: event.target.value })
              }
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
            Humidity (%)
            <input
              className="field"
              type="number"
              min="0"
              max="100"
              value={districtDraft.humidity}
              onChange={(event) =>
                setDistrictDraft({ ...districtDraft, humidity: event.target.value })
              }
            />
          </label>
        </form>
      </AdminModal>

      <AdminModal
        open={showTipForm}
        title={editingTipId === null ? "Add crop recommendation" : "Edit crop recommendation"}
        description="Published on the farmer weather guidance page"
        onClose={() => setShowTipForm(false)}
        footer={
          <>
            <button type="button" className="btn-light" onClick={() => setShowTipForm(false)}>
              Cancel
            </button>
            <button type="submit" form="tip-form" className="btn-primary">
              {editingTipId === null ? "Add tip" : "Save changes"}
            </button>
          </>
        }
      >
        <form id="tip-form" onSubmit={saveTip} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Title
            <input
              className="field"
              value={tipDraft.title}
              onChange={(event) => setTipDraft({ ...tipDraft, title: event.target.value })}
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Crop
              <input
                className="field"
                value={tipDraft.crop}
                onChange={(event) => setTipDraft({ ...tipDraft, crop: event.target.value })}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Season
              <input
                className="field"
                value={tipDraft.season}
                onChange={(event) => setTipDraft({ ...tipDraft, season: event.target.value })}
              />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Recommendation
            <textarea
              className="field min-h-24 resize-y"
              value={tipDraft.tip}
              onChange={(event) => setTipDraft({ ...tipDraft, tip: event.target.value })}
              required
            />
          </label>
        </form>
      </AdminModal>
    </div>
  );
}
