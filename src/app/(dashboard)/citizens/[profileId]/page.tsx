'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  User,
  HeartPulse,
  PhoneCall,
  ShieldCheck,
  FileText,
  PackageCheck,
  CreditCard,
  Activity,
  Edit2,
  Save,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

interface CitizenDetail {
  profileId: string;
  fullName: string;
  phoneNumber?: string;
  email?: string;
  bloodGroup: string;
  age?: number;
  address: string;
  allergies: string;
  medications: string;
  chronicConditions: string;
  specialInstructions: string;
  isDnr: boolean;
  emergencyContacts: Array<{ name: string; relation: string; phone: string }>;
  organPledge?: { pledgeId?: string; pledgedOrgans?: string[]; nottoVerified?: boolean };
  insuranceCompany: string;
  insurancePolicyNumber: string;
  medicalReports: Array<Record<string, unknown>>;
  isBloodDonor: boolean;
  profileCompleteness: number;
}

export default function CitizenDetailPage({ params }: { params: Promise<{ profileId: string }> }) {
  const { profileId } = use(params);

  const [citizen, setCitizen] = useState<CitizenDetail | null>(null);
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);
  const [cards, setCards] = useState<Array<Record<string, unknown>>>([]);
  const [reports, setReports] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'medical' | 'contacts' | 'organ' | 'insurance' | 'orders' | 'cards'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<CitizenDetail>>({});
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(`/api/citizens/${profileId}`);
        const data = await res.json();
        if (data.success) {
          setCitizen(data.citizen);
          setEditForm(data.citizen);
          setOrders(data.orders || []);
          setCards(data.cards || []);
          setReports(data.healthReports || []);
        }
      } catch (err) {
        console.error('Failed to load citizen details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [profileId]);

  const handleSave = async () => {
    setSaving(true);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/citizens/${profileId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (data.success) {
        setCitizen(data.citizen);
        setIsEditing(false);
        setSuccessMsg('Citizen profile updated successfully.');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Fetching citizen medical record...</p>
      </div>
    );
  }

  if (!citizen) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-lg font-bold text-slate-700">Citizen profile not found.</p>
        <Link href="/citizens" className="text-sm text-emerald-700 underline font-medium">
          Back to Citizens List
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Link
            href="/citizens"
            className="p-2.5 rounded-xl bg-white border border-emerald-100 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{citizen.fullName}</h1>
              <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                {citizen.profileId}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Registered Phone: <span className="font-mono text-slate-800 font-semibold">{citizen.phoneNumber || 'N/A'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {successMsg && (
            <span className="text-xs text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-300 flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" /> {successMsg}
            </span>
          )}
          {isEditing ? (
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Changes</span>
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer"
            >
              <Edit2 className="w-4 h-4" /> Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex items-center space-x-2 border-b border-emerald-100 overflow-x-auto pb-1">
        {[
          { id: 'profile', label: 'Core Identity', icon: User },
          { id: 'medical', label: 'Medical Profile', icon: HeartPulse },
          { id: 'contacts', label: 'Emergency Contacts', icon: PhoneCall },
          { id: 'organ', label: 'Organ Pledge', icon: ShieldCheck },
          { id: 'insurance', label: 'Insurance', icon: FileText },
          { id: 'orders', label: `Orders (${orders.length})`, icon: PackageCheck },
          { id: 'cards', label: `NFC Cards (${cards.length})`, icon: CreditCard },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-3 text-xs font-semibold rounded-t-xl transition-all duration-200 flex items-center space-x-2 whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-white text-emerald-800 border-t border-x border-emerald-200 border-b-2 border-b-emerald-600 font-bold shadow-2xs'
                  : 'text-slate-500 hover:text-emerald-700 hover:bg-emerald-50/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm">
        {/* Core Identity Tab */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Full Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.fullName || ''}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100"
                />
              ) : (
                <p className="font-semibold text-slate-100">{citizen.fullName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Blood Group
              </label>
              {isEditing ? (
                <select
                  value={editForm.bloodGroup || ''}
                  onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100"
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-300 border border-rose-500/30">
                  {citizen.bloodGroup}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Age
              </label>
              {isEditing ? (
                <input
                  type="number"
                  value={editForm.age || ''}
                  onChange={(e) => setEditForm({ ...editForm, age: parseInt(e.target.value, 10) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100"
                />
              ) : (
                <p className="text-slate-200">{citizen.age ? `${citizen.age} years` : 'Not specified'}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Address
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.address || ''}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100"
                />
              ) : (
                <p className="text-slate-200">{citizen.address || 'No home address saved'}</p>
              )}
            </div>
          </div>
        )}

        {/* Medical Profile Tab */}
        {activeTab === 'medical' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Known Allergies
              </label>
              {isEditing ? (
                <textarea
                  value={editForm.allergies || ''}
                  onChange={(e) => setEditForm({ ...editForm, allergies: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 h-24"
                />
              ) : (
                <p className="text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {citizen.allergies || 'None'}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Current Medications
              </label>
              {isEditing ? (
                <textarea
                  value={editForm.medications || ''}
                  onChange={(e) => setEditForm({ ...editForm, medications: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 h-24"
                />
              ) : (
                <p className="text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {citizen.medications || 'None'}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Chronic Conditions
              </label>
              {isEditing ? (
                <textarea
                  value={editForm.chronicConditions || ''}
                  onChange={(e) => setEditForm({ ...editForm, chronicConditions: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 h-24"
                />
              ) : (
                <p className="text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {citizen.chronicConditions || 'None'}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Special Triage Instructions
              </label>
              {isEditing ? (
                <textarea
                  value={editForm.specialInstructions || ''}
                  onChange={(e) => setEditForm({ ...editForm, specialInstructions: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 h-24"
                />
              ) : (
                <p className="text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {citizen.specialInstructions || 'None'}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Emergency Contacts Tab */}
        {activeTab === 'contacts' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Registered Emergency Contacts</h3>
            {citizen.emergencyContacts && citizen.emergencyContacts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {citizen.emergencyContacts.map((contact, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center space-x-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold">
                      <PhoneCall className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-100">{contact.name}</p>
                      <p className="text-xs text-slate-400">
                        {contact.relation} • <span className="font-mono text-cyan-300">{contact.phone}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No emergency contacts registered.</p>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Associated Card Orders</h3>
            {orders.length > 0 ? (
              <div className="divide-y divide-slate-800">
                {orders.map((order, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-cyan-400">{String(order.orderId)}</span>
                      <span className="text-slate-400 ml-2 font-medium capitalize">
                        {String(order.cardType)} Card
                      </span>
                    </div>
                    <span className="uppercase font-semibold text-[10px] bg-slate-800 px-2 py-1 rounded text-emerald-400 border border-slate-700">
                      {String(order.status)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No orders placed by this citizen.</p>
            )}
          </div>
        )}

        {/* NFC Cards Tab */}
        {activeTab === 'cards' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200">Linked NFC Cards</h3>
            {cards.length > 0 ? (
              <div className="divide-y divide-slate-800">
                {cards.map((card, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-slate-100">{String(card.publicCardId)}</span>
                      <span className="text-slate-400 ml-3">Scans: {String(card.scanCount || 0)}</span>
                    </div>
                    <span
                      className={`uppercase font-semibold text-[10px] px-2 py-1 rounded border ${
                        card.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {String(card.status)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No NFC card linked yet.</p>
            )}
          </div>
        )}

        {/* Organ Pledge & Insurance Fallbacks */}
        {(activeTab === 'organ' || activeTab === 'insurance') && (
          <div className="text-sm text-slate-400 py-4">
            <p>
              {activeTab === 'organ'
                ? citizen.organPledge
                  ? `Pledged: ${citizen.organPledge.pledgedOrgans?.join(', ') || 'All Organs'} (NOTTO Verified: ${citizen.organPledge.nottoVerified ? 'Yes' : 'Pending'})`
                  : 'No organ donation pledge signed.'
                : `Company: ${citizen.insuranceCompany || 'None'} • Policy No: ${citizen.insurancePolicyNumber || 'N/A'}`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
