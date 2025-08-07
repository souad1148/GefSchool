import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import WeeklyCalendar from "@/components/schedule/weekly-calendar";
import ConflictPanel from "@/components/schedule/conflict-panel";
import CourseModal from "@/components/schedule/course-modal";

export default function ScheduleManagement() {
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const { data: schedules, isLoading } = useQuery({
    queryKey: ['/api/schedules', { 
      startDate: getWeekStart(currentWeek).toISOString().split('T')[0],
      endDate: getWeekEnd(currentWeek).toISOString().split('T')[0]
    }]
  });

  const { data: conflicts } = useQuery({
    queryKey: ['/api/conflicts', { status: 'active' }]
  });

  function getWeekStart(date: Date): Date {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(start.setDate(diff));
  }

  function getWeekEnd(date: Date): Date {
    const end = getWeekStart(date);
    return new Date(end.setDate(end.getDate() + 6));
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="ml-64">
        <Header 
          title="Gestion des Emplois du Temps"
          subtitle={`Semaine du ${getWeekStart(currentWeek).toLocaleDateString('fr-FR')} - ${getWeekEnd(currentWeek).toLocaleDateString('fr-FR')}`}
          showCreateButton
          onCreateClick={() => setShowCourseModal(true)}
        />

        <main className="p-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Calendar Section */}
            <div className="xl:col-span-2">
              <WeeklyCalendar 
                schedules={(schedules as any) || []}
                currentWeek={currentWeek}
                onWeekChange={setCurrentWeek}
                isLoading={isLoading}
              />
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              <ConflictPanel conflicts={(conflicts as any) || []} />
            </div>
          </div>
        </main>
      </div>

      <CourseModal 
        open={showCourseModal}
        onClose={() => setShowCourseModal(false)}
      />
    </div>
  );
}
