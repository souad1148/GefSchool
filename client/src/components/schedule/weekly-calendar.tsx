import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface Schedule {
  id: string;
  subjectId: string;
  teacherId: string;
  groupId: string;
  roomId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  status: string;
}

interface WeeklyCalendarProps {
  schedules: Schedule[];
  currentWeek: Date;
  onWeekChange: (date: Date) => void;
  isLoading: boolean;
}

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', 
  '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'
];

export default function WeeklyCalendar({ schedules, currentWeek, onWeekChange, isLoading }: WeeklyCalendarProps) {
  const [view, setView] = useState<'week' | 'month'>('week');

  const goToPreviousWeek = () => {
    const prev = new Date(currentWeek);
    prev.setDate(prev.getDate() - 7);
    onWeekChange(prev);
  };

  const goToNextWeek = () => {
    const next = new Date(currentWeek);
    next.setDate(next.getDate() + 7);
    onWeekChange(next);
  };

  const goToToday = () => {
    onWeekChange(new Date());
  };

  const getDateForDay = (dayIndex: number): Date => {
    const start = getWeekStart(currentWeek);
    const date = new Date(start);
    date.setDate(date.getDate() + dayIndex);
    return date;
  };

  function getWeekStart(date: Date): Date {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(start.setDate(diff));
  }

  const getScheduleForSlot = (dayIndex: number, timeSlot: string) => {
    return schedules.find(schedule => 
      schedule.dayOfWeek === dayIndex + 1 && 
      schedule.startTime === `${timeSlot}:00`
    );
  };

  const getSubjectColor = (subjectId: string) => {
    const colors = [
      'bg-blue-100 border-blue-500 text-blue-800',
      'bg-green-100 border-green-500 text-green-800',
      'bg-purple-100 border-purple-500 text-purple-800',
      'bg-yellow-100 border-yellow-500 text-yellow-800',
      'bg-red-100 border-red-500 text-red-800',
      'bg-indigo-100 border-indigo-500 text-indigo-800',
    ];
    const index = subjectId.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-64" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <div className="grid grid-cols-8 gap-2">
              {Array.from({ length: 64 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Planning de la Semaine</h2>
          <div className="flex items-center space-x-3">
            {/* View Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Button
                variant={view === 'week' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('week')}
              >
                Semaine
              </Button>
              <Button
                variant={view === 'month' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setView('month')}
              >
                Mois
              </Button>
            </div>
            
            {/* Navigation */}
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" onClick={goToToday}>
                Aujourd'hui
              </Button>
              <Button variant="outline" size="icon" onClick={goToNextWeek}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="overflow-x-auto">
          <div className="min-w-full">
            {/* Days Header */}
            <div className="grid grid-cols-8 border-b border-gray-200">
              <div className="p-4 text-center text-sm font-medium text-gray-500">Heure</div>
              {DAYS.map((day, index) => (
                <div key={day} className="p-4 text-center text-sm font-medium text-gray-900 border-l border-gray-200">
                  <div>{day}</div>
                  <div className="text-xs text-gray-500">
                    {getDateForDay(index).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Time Slots */}
            {TIME_SLOTS.map((timeSlot) => (
              <div key={timeSlot} className="grid grid-cols-8 border-b border-gray-200">
                <div className="p-4 text-center text-sm text-gray-500 bg-gray-50">
                  {timeSlot}
                </div>
                {DAYS.map((_, dayIndex) => {
                  const schedule = getScheduleForSlot(dayIndex, timeSlot);
                  return (
                    <div
                      key={`${timeSlot}-${dayIndex}`}
                      className="p-2 border-l border-gray-200 h-16 hover:bg-gray-50 cursor-pointer"
                    >
                      {schedule && (
                        <div
                          className={`p-2 rounded-r h-full border-l-4 ${getSubjectColor(schedule.subjectId)} ${
                            schedule.status === 'conflict' ? 'border-2 border-red-300 border-dashed' : ''
                          }`}
                          draggable
                        >
                          <div className="text-xs font-semibold">Matière {schedule.subjectId.slice(-3)}</div>
                          <div className="text-xs">Prof {schedule.teacherId.slice(-3)}</div>
                          <div className="text-xs">Salle {schedule.roomId.slice(-3)}</div>
                          {schedule.status === 'conflict' && (
                            <div className="absolute top-1 right-1">
                              ⚠️
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
