import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useLocation } from "react-router-dom";
import { readNotification } from "../services/employeeService";

const NavLink = ({ to, icon, label, isActive }) => (
    <Link
        to={to}
        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            isActive
                ? "bg-zinc-100 text-zinc-900"
                : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
        }`}
    >
        {icon}
        {label}
    </Link>
);

const NavGroup = ({ icon, label, isOpen, onToggle, children }) => (
    <div>
        <button
            onClick={onToggle}
            className="w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-colors"
        >
            <span className="flex items-center gap-3">{icon}{label}</span>
            <svg className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
        </button>
        {isOpen && (
            <div className="ml-9 mt-1 space-y-0.5 border-l border-zinc-200 pl-3">
                {children}
            </div>
        )}
    </div>
);

const SubLink = ({ to, label, isActive }) => (
    <Link
        to={to}
        className={`block py-1.5 px-2 text-sm rounded-md transition-colors ${
            isActive ? "text-zinc-900 font-medium" : "text-zinc-400 hover:text-zinc-700"
        }`}
    >
        {label}
    </Link>
);

const icons = {
    dashboard: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" /></svg>,
    team: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
    people: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0-6h3m4 0h-4" /></svg>,
    calendar: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    inbox: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
    bell: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>,
};

const DashboardLayout = ({ children, unreadCount, notifications, fetchNotifications }) => {
    const { user } = useAuth();
    const location = useLocation();
    const p = location.pathname;

    const [openEmployee, setOpenEmployee] = useState(() => p === "/supervisor/requests");
    const [openTimeMgmt, setOpenTimeMgmt] = useState(() => p === "/holidays");
    const [openRequests, setOpenRequests] = useState(() => p === "/my-requests");
    const [showNotifications, setShowNotifications] = useState(false);
    const notificationRef = useRef(null);

    useEffect(() => {
        if (p === "/supervisor/requests") setOpenEmployee(true);
        if (p === "/holidays") setOpenTimeMgmt(true);
        if (p === "/my-requests") setOpenRequests(true);
    }, [p]);

    useEffect(() => {
        const handler = (e) => {
            if (notificationRef.current && !notificationRef.current.contains(e.target))
                setShowNotifications(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const pageTitle = {
        "/dashboard": "Dashboard",
        "/supervisor/requests": "Leave Validations",
        "/holidays": "Company Holidays",
        "/my-requests": "My Requests",
        "/employee": "Team Directory",
        "/hr": "HR Approvals",
    }[p] ?? "HR Connect";

    return (
        <div className="flex h-screen bg-zinc-50 overflow-hidden">

            {/* ── SIDEBAR ──────────────────────────────────────────── */}
            <aside className="w-60 bg-white border-r border-zinc-200 flex flex-col shrink-0">
                {/* Brand */}
                <div className="h-14 px-4 flex items-center gap-2.5 border-b border-zinc-100">
                    <div className="w-7 h-7 bg-zinc-900 rounded-md flex items-center justify-center text-white text-xs font-bold">
                        HR
                    </div>
                    <span className="font-semibold text-zinc-900 text-sm tracking-tight">HR Connect</span>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                    <NavLink to="/dashboard" icon={icons.dashboard} label="Dashboard" isActive={p === "/dashboard"} />
                    <NavLink to="/employee" icon={icons.team} label="Team" isActive={p === "/employee"} />

                    {(user?.role === "supervisor" || user?.role === "hr") && (
                        <NavGroup
                            icon={icons.people}
                            label="Management"
                            isOpen={openEmployee || p === "/supervisor/requests"}
                            onToggle={() => setOpenEmployee(v => !v)}
                        >
                            <SubLink to="/supervisor/requests" label="Employee Requests" isActive={p === "/supervisor/requests"} />
                        </NavGroup>
                    )}

                    <NavGroup
                        icon={icons.calendar}
                        label="Time Management"
                        isOpen={openTimeMgmt || p === "/holidays"}
                        onToggle={() => setOpenTimeMgmt(v => !v)}
                    >
                        <SubLink to="/holidays" label="Company Holidays" isActive={p === "/holidays"} />
                    </NavGroup>

                    <NavGroup
                        icon={icons.inbox}
                        label="Requests"
                        isOpen={openRequests || p === "/my-requests"}
                        onToggle={() => setOpenRequests(v => !v)}
                    >
                        <SubLink to="/my-requests" label="Time Requests" isActive={p === "/my-requests"} />
                    </NavGroup>
                </nav>

                {/* User footer */}
                <div className="px-3 py-3 border-t border-zinc-100">
                    <div className="flex items-center gap-2.5 px-2 py-1.5">
                        <div className="w-7 h-7 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {user?.name?.charAt(0).toUpperCase() ?? "U"}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-zinc-800 truncate">{user?.name}</p>
                            <p className="text-[11px] text-zinc-400 truncate">{user?.email}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* ── MAIN AREA ─────────────────────────────────────────── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

                {/* Header */}
                <header className="h-14 bg-white border-b border-zinc-200 px-6 flex items-center justify-between shrink-0">
                    <h1 className="text-sm font-semibold text-zinc-900">{pageTitle}</h1>

                    <div className="flex items-center gap-3" ref={notificationRef}>
                        {/* Notifications */}
                        <div className="relative">
                            <button
                                onClick={() => setShowNotifications(v => !v)}
                                className="relative p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
                            >
                                {icons.bell}
                                {unreadCount > 0 && (
                                    <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-zinc-900 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg border border-zinc-200 shadow-lg z-50">
                                    <div className="px-4 py-3 border-b border-zinc-100">
                                        <p className="text-xs font-semibold text-zinc-900">Notifications</p>
                                    </div>
                                    <div className="max-h-72 overflow-y-auto divide-y divide-zinc-50">
                                        {!notifications?.length ? (
                                            <p className="px-4 py-6 text-center text-xs text-zinc-400">No notifications.</p>
                                        ) : notifications.map((item) => {
                                            const targetPath = user?.role === "supervisor" ? "/supervisor/requests"
                                                : user?.role === "hr" ? "/hr"
                                                : "/my-requests";
                                            return (
                                                <Link
                                                    key={item.id}
                                                    to={targetPath}
                                                    onClick={async () => {
                                                        setShowNotifications(false);
                                                        if (!item.read_at) {
                                                            try {
                                                                await readNotification(item.id);
                                                                if (typeof fetchNotifications === "function") await fetchNotifications();
                                                            } catch {}
                                                        }
                                                    }}
                                                    className="flex items-start gap-3 px-4 py-3 hover:bg-zinc-50 transition-colors"
                                                >
                                                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${item.read_at ? "bg-zinc-200" : "bg-zinc-900"}`} />
                                                    <div className="min-w-0">
                                                        <p className="text-xs text-zinc-700 leading-snug">{item.message}</p>
                                                        <p className="text-[10px] text-zinc-400 mt-0.5">{new Date(item.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="w-px h-4 bg-zinc-200" />

                        <div className="w-7 h-7 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center">
                            {user?.name?.charAt(0).toUpperCase() ?? "U"}
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
