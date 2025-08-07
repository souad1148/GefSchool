import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Conflict {
  id: string;
  type: string;
  description: string;
  scheduleIds: string[];
  status: string;
  detectedAt: string;
}

interface ConflictPanelProps {
  conflicts: Conflict[];
}

export default function ConflictPanel({ conflicts }: ConflictPanelProps) {
  const activeConflicts = conflicts.filter(c => c.status === 'active');

  const getConflictColor = (type: string) => {
    switch (type) {
      case 'room_double_booking':
        return 'bg-red-500';
      case 'teacher_overload':
        return 'bg-orange-500';
      case 'schedule_overlap':
        return 'bg-yellow-500';
      case 'teacher_unavailable':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getConflictTypeLabel = (type: string) => {
    switch (type) {
      case 'room_double_booking':
        return 'Double réservation';
      case 'teacher_overload':
        return 'Surcharge enseignant';
      case 'schedule_overlap':
        return 'Chevauchement horaire';
      case 'teacher_unavailable':
        return 'Indisponibilité';
      default:
        return type;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900">
            Conflits Détectés
          </CardTitle>
          <Badge variant="destructive">{activeConflicts.length} actifs</Badge>
        </div>
      </CardHeader>
      
      <CardContent>
        {activeConflicts.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-green-500 text-4xl mb-2">✓</div>
            <p className="text-gray-500">Aucun conflit détecté</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeConflicts.map((conflict) => (
              <div key={conflict.id} className="border-l-4 border-red-500 pl-4 py-2">
                <div className="flex items-start space-x-3">
                  <div className={`w-2 h-2 ${getConflictColor(conflict.type)} rounded-full mt-2 flex-shrink-0`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {getConflictTypeLabel(conflict.type)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {conflict.description}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Détecté {new Date(conflict.detectedAt).toLocaleString('fr-FR')}
                    </p>
                    <div className="mt-2 flex space-x-2">
                      <Button size="sm" variant="outline" className="text-xs">
                        Résoudre
                      </Button>
                      <Button size="sm" variant="ghost" className="text-xs">
                        Détails
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
