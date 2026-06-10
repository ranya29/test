import React from "react";
import { AdminLayout } from "../components/layout/AdminLayout";

function SupervisorDashboard() {
  return (
    <AdminLayout title="Dashboard superviseur">
      <div className="min-h-[calc(100vh-5rem)] py-6">
        <div className="mx-auto max-w-[1600px] h-[calc(100vh-8rem)] rounded-[32px] border border-[#E8F0F7] dark:border-space-700 overflow-hidden bg-white dark:bg-space-900 shadow-sm">
          <iframe
            title="Dashboard Power BI"
            src="http://LAPTOP-1V8TDQ79/Reports/powerbi/power_bi_v_f?rs:embed=true&filterPaneEnabled=false&navContentPaneEnabled=false"
            className="w-full h-full border-0"
            allowFullScreen
          />
        </div>
      </div>
    </AdminLayout>
  );
}

export default SupervisorDashboard;