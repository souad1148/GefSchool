import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { StatsCard } from "@/components/ui/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DoorOpen, AlertTriangle, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['/api/dashboard/stats']
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="ml-64">
        <Header 
          title="Tableau de Bord"
          subtitle={`Département Informatique - Semaine du ${new Date().toLocaleDateString('fr-FR')}`}
        />

        <main className="p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
            {isLoading ? (
              <>
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
              </>
            ) : (
              <>
                <StatsCard
                  title="Enseignants Actifs"
                  value={(stats as any)?.activeTeachers || 0}
                  icon={Users}
                  iconColor="text-blue-600"
                  iconBgColor="bg-blue-100"
                  trend={{ value: "+3 ce mois", positive: true }}
                />
                <StatsCard
                  title="Salles Disponibles"
                  value={(stats as any)?.availableRooms || "0/0"}
                  subtitle="Taux d'occupation: 67%"
                  icon={DoorOpen}
                  iconColor="text-green-600"
                  iconBgColor="bg-green-100"
                />
                <StatsCard
                  title="Conflits Détectés"
                  value={(stats as any)?.conflicts || 0}
                  subtitle="Action requise"
                  icon={AlertTriangle}
                  iconColor="text-red-600"
                  iconBgColor="bg-red-100"
                />
                <StatsCard
                  title="Heures Programmées"
                  value={`${(stats as any)?.scheduledHours || 0}h`}
                  subtitle="Cette semaine"
                  icon={Clock}
                  iconColor="text-purple-600"
                  iconBgColor="bg-purple-100"
                />
              </>
            )}
          </div>

          {/* Quick Actions & Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions Rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <button className="w-full flex items-center justify-start p-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200">
                  <div className="w-5 h-5 mr-3 text-blue-600">+</div>
                  <span>Ajouter un Cours</span>
                </button>
                <button className="w-full flex items-center justify-start p-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200">
                  <div className="w-5 h-5 mr-3 text-blue-600">↑</div>
                  <span>Importer Planning Excel</span>
                </button>
                <button className="w-full flex items-center justify-start p-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200">
                  <div className="w-5 h-5 mr-3 text-blue-600">↓</div>
                  <span>Exporter PDF</span>
                </button>
                <button className="w-full flex items-center justify-start p-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200">
                  <DoorOpen className="w-5 h-5 mr-3 text-blue-600" />
                  <span>Gérer les Salles</span>
                </button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Activité Récente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">Prof. Idrissi</span> a confirmé sa disponibilité
                      </p>
                      <p className="text-xs text-gray-500">Il y a 5 minutes</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm text-gray-900">
                        Planning M2-IA mis à jour par <span className="font-medium">Admin</span>
                      </p>
                      <p className="text-xs text-gray-500">Il y a 12 minutes</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm text-gray-900">
                        Conflit détecté - Double réservation Salle A101
                      </p>
                      <p className="text-xs text-gray-500">Il y a 2 heures</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
