import { useEffect, useState } from 'react';
import { dashboardData, getMyNotifications } from '../services/employeeService';
import DashboardLayout from "../layouts/DashboardLayout";

const StatRow = ({ label, value, color }) => (
    <div className="flex items-center justify-between py-3 border-b border-zinc-100 last:border-0">
        <span className="text-sm text-zinc-500">{label}</span>
        <span className={`text-sm font-semibold ${color}`}>{value}</span>
    </div>
);

const InfoRow = ({ label, value }) => (
    <div className="flex items-center justify-between py-3 border-b border-zinc-100 last:border-0">
        <span className="text-sm text-zinc-500">{label}</span>
        <span className="text-sm font-medium text-zinc-800 text-right max-w-[60%] truncate">{value}</span>
    </div>
);

const DashboardPage = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notifications, setNotifications] = useState([]);

    const fetchNotifications = async () => {
        try {
            const res = await getMyNotifications();
            setNotifications(res.data.notifications);
        } catch {}
    };

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await dashboardData();
                setData(res.data);
            } catch {
                setError("Failed to load dashboard.");
            } finally {
                setLoading(false);
            }
        };
        fetchNotifications();
        fetchDashboard();
    }, []);

    const unreadCount = notifications.filter(n => !n.read_at).length;

    if (loading) return (
        <DashboardLayout>
            <div className="flex items-center justify-center h-48 text-sm text-zinc-400">Loading…</div>
        </DashboardLayout>
    );

    if (error || !data) return (
        <DashboardLayout>
            <div className="flex items-center justify-center h-48 text-sm text-red-500">{error ?? "No data"}</div>
        </DashboardLayout>
    );

    const { general_info, time_off } = data;

    return (
        <DashboardLayout unreadCount={unreadCount} notifications={notifications} fetchNotifications={fetchNotifications}>
            <div className="flex gap-6 items-start">

                {/* ── LEFT: Profile card ───────────────────────────── */}
                <div className="w-72 shrink-0 bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                    {/* Avatar header */}
                    <div className="px-6 pt-8 pb-5 text-center border-b border-zinc-100">
                        <div className="w-14 h-14 bg-zinc-900 rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-3">
                            {general_info.name?.charAt(0).toUpperCase()}
                        </div>
                        <p className="font-semibold text-zinc-900 text-base">{general_info.name}</p>
                        <span className="inline-block mt-1.5 px-2 py-0.5 bg-zinc-100 text-zinc-600 text-xs font-medium rounded-md capitalize">
                            {general_info.role}
                        </span>
                    </div>

                    {/* Info */}
                    <div className="px-5 py-1">
                        <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider pt-3 pb-1">General Info</p>
                        <InfoRow label="Email" value={general_info.email} />
                        <InfoRow label="Department" value={general_info.service} />
                    </div>

                    {/* Time off stats */}
                    <div className="px-5 py-1 pb-4">
                        <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider pt-3 pb-1">Time Off</p>
                        <StatRow label="Days approved" value={time_off.days_approved} color="text-emerald-600" />
                        <StatRow label="Awaiting approval" value={time_off.days_awaiting_approval} color="text-amber-500" />
                        <StatRow label="Days remaining" value={time_off.days_remaining} color="text-zinc-900" />
                    </div>
                </div>

                {/* ── RIGHT: Feed cards ────────────────────────────── */}
                <div className="flex-1 flex flex-col gap-4">

                    {/* Announcements */}
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6">
                        <h3 className="text-sm font-semibold text-zinc-900 mb-4">Announcements</h3>
                        <div className="flex flex-col items-center justify-center py-8 text-zinc-400">
                            <svg className="w-8 h-8 mb-2 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                            </svg>
                            <p className="text-sm">No announcements at the moment.</p>
                        </div>
                    </div>

                    {/* Tasks */}
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6">
                        <h3 className="text-sm font-semibold text-zinc-900 mb-4">Tasks</h3>
                        <div className="flex flex-col items-center justify-center py-8 text-zinc-400">
                            <svg className="w-8 h-8 mb-2 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                            <p className="text-sm">No tasks assigned to you.</p>
                        </div>
                    </div>

                </div>
            </div>
        </DashboardLayout>
    );
};

export default DashboardPage;
