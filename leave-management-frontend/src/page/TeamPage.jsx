import { useState, useEffect } from "react";
import { getTeam, getMyNotifications } from "../services/employeeService";
import DashboardLayout from "../layouts/DashboardLayout";

const getInitials = (name) => name ? name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "?";

const RoleBadge = ({ role, isMySupervisor }) => {
    if (isMySupervisor) return <span className="inline-block px-2 py-0.5 bg-zinc-900 text-white text-[10px] font-semibold rounded uppercase tracking-wide">Your Supervisor</span>;
    if (role === "supervisor") return <span className="inline-block px-2 py-0.5 bg-zinc-100 text-zinc-700 text-[10px] font-semibold rounded uppercase tracking-wide">Supervisor</span>;
    if (role === "hr") return <span className="inline-block px-2 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-semibold rounded uppercase tracking-wide">HR</span>;
    return <span className="inline-block px-2 py-0.5 bg-zinc-50 text-zinc-500 text-[10px] font-semibold rounded uppercase tracking-wide">Employee</span>;
};

const TeamPage = () => {
    const [team, setTeam] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState("");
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
        const fetchTeam = async () => {
            try {
                const res = await getTeam();
                setTeam(res.data);
                setFiltered(res.data);
            } catch {
                setError("Failed to load team.");
            } finally {
                setLoading(false);
            }
        };
        fetchNotifications();
        fetchTeam();
    }, []);

    useEffect(() => {
        const q = search.toLowerCase();
        setFiltered(team.filter(m =>
            m.name.toLowerCase().includes(q) ||
            m.email.toLowerCase().includes(q) ||
            (m.service?.name ?? m.service ?? "").toLowerCase().includes(q)
        ));
    }, [search, team]);

    const unreadCount = notifications.filter(n => !n.read_at).length;

    if (loading) return (
        <DashboardLayout>
            <div className="flex items-center justify-center h-48">
                <div className="w-6 h-6 border-2 border-zinc-200 border-t-zinc-800 rounded-full animate-spin" />
            </div>
        </DashboardLayout>
    );

    if (error) return (
        <DashboardLayout>
            <div className="flex items-center justify-center h-48 text-sm text-red-500">{error}</div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout unreadCount={unreadCount} notifications={notifications} fetchNotifications={fetchNotifications}>
            <div className="space-y-4">
                {/* Search bar */}
                <div className="relative max-w-sm">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                    </svg>
                    <input
                        className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-zinc-300 rounded-md outline-none placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 transition"
                        placeholder="Search by name, email or department…"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <p className="text-xs text-zinc-400">{filtered.length} member{filtered.length !== 1 ? "s" : ""}</p>

                {/* Table */}
                {filtered.length === 0 ? (
                    <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-400">
                        No team members found.
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-100 bg-zinc-50">
                                    {["Name", "Role", "Department", "Email"].map(h => (
                                        <th key={h} className="px-4 py-3 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-50">
                                {filtered.map(member => (
                                    <tr key={member.id} className="hover:bg-zinc-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${member.is_my_supervisor ? "bg-zinc-900" : "bg-zinc-500"}`}>
                                                    {getInitials(member.name)}
                                                </div>
                                                <span className="text-sm font-medium text-zinc-800">{member.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <RoleBadge role={member.role} isMySupervisor={member.is_my_supervisor} />
                                        </td>
                                        <td className="px-4 py-3 text-sm text-zinc-500">
                                            {member.service?.name ?? member.service ?? "—"}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-zinc-400">{member.email}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default TeamPage;
