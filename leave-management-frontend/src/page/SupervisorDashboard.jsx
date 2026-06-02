import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import SupervisorPendingTable from "../components/SupervisorPendingTable";
import { getMyNotifications } from "../services/employeeService";
import { useAuth } from "../context/AuthContext";
import HRDashboard from "./HrDashboard";

const SupervisorDashboard = () => {
    // 💡 FIX 1: Add execution parentheses () to call your hook function!
    const { user } = useAuth(); 
    
    const [notifications, setNotifications] = useState([]);
    
    const fetchNotification = async () => {
        try {
            const response = await getMyNotifications();
            setNotifications(response.data.notifications);
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        }
    };
    
    useEffect(() => {
        fetchNotification();
    }, []);
    
    const unreadCount = notifications ? notifications.filter(n => !n.read_at).length : 0;
    
    return (
        <DashboardLayout 
            unreadCount={unreadCount}
            notifications={notifications}
            fetchNotifications={fetchNotification} // Cleaned up the prop name typo too
        >
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6">
                <div className="mb-5">
                    <h2 className="text-sm font-semibold text-zinc-900">Team Leave Requests</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">Review, approve, or reject pending leave applications from your team.</p>
                </div>
                
                {/* 💡 FIX 2: Used optional chaining (user?.role) to prevent errors during boot load frames */}
                {user?.role === 'hr' ? (
                    <HRDashboard />
                ) : user?.role === 'supervisor' ? (
                    <SupervisorPendingTable />
                ) : (
                    <div className="p-4 text-xs text-gray-400 text-center">
                        Access restricted to specialized role management portals.
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default SupervisorDashboard;