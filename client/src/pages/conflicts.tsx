import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Search, Filter, AlertTriangle, Clock, Users, DoorOpen, CheckCircle, XCircle, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Conflicts() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedConflict, setSelectedConflict] = useState<any>(null);
  const [showResolutionModal, setShowResolutionModal] = useState(false);
  const [resolution, setResolution] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: conflicts, isLoading } = useQuery({
    queryKey: ['/api/conflicts', selectedStatus ? { status: selectedStatus } : {}]
  });

  const resolveConflictMutation = useMutation({
    mutationFn: async ({ id, resolution }: { id: string; resolution: string }) => {
      const response = await apiRequest('PUT', `/api/conflicts/${id}`, {
        status: 'resolved',
        resolution: resolution
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Conflit résolu",
        description: "Le conflit a été marqué comme résolu",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/conflicts'] });
      setShowResolutionModal(false);
      setResolution("");
      setSelectedConflict(null);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de résoudre le conflit",
        variant: "destructive",
      });
    },
  });

  const filteredConflicts = ((conflicts as any) || []).filter((conflict: any) => {
    const matchesSearch = conflict.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !selectedStatus || conflict.status === selectedStatus;
    const matchesType = !selectedType || conflict.type === selectedType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const getConflictTypeIcon = (type: string) => {
    switch (type) {
      case 'room_double_booking':
        return <DoorOpen className="w-4 h-4" />;
      case 'teacher_overload':
        return <Users className="w-4 h-4" />;
      case 'schedule_overlap':
        return <Clock className="w-4 h-4" />;
      case 'teacher_unavailable':
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getConflictTypeLabel = (type: string) => {
    switch (type) {
      case 'room_double_booking':
        return 'Double réservation de salle';
      case 'teacher_overload':
        return 'Surcharge enseignant';
      case 'schedule_overlap':
        return 'Chevauchement horaire';
      case 'teacher_unavailable':
        return 'Enseignant indisponible';
      default:
        return type;
    }
  };

  const getConflictTypeColor = (type: string) => {
    switch (type) {
      case 'room_double_booking':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'teacher_overload':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'schedule_overlap':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'teacher_unavailable':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'destructive';
      case 'resolved':
        return 'default';
      case 'ignored':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Actif';
      case 'resolved':
        return 'Résolu';
      case 'ignored':
        return 'Ignoré';
      default:
        return status;
    }
  };

  const getPriorityLevel = (type: string) => {
    switch (type) {
      case 'room_double_booking':
        return { level: 'Élevée', color: 'text-red-600' };
      case 'teacher_overload':
        return { level: 'Moyenne', color: 'text-orange-600' };
      case 'schedule_overlap':
        return { level: 'Élevée', color: 'text-red-600' };
      case 'teacher_unavailable':
        return { level: 'Faible', color: 'text-yellow-600' };
      default:
        return { level: 'Moyenne', color: 'text-gray-600' };
    }
  };

  const handleResolve = (conflict: any) => {
    setSelectedConflict(conflict);
    setShowResolutionModal(true);
  };

  const handleSubmitResolution = () => {
    if (!selectedConflict || !resolution.trim()) return;
    
    resolveConflictMutation.mutate({
      id: selectedConflict.id,
      resolution: resolution.trim()
    });
  };

  const activeConflicts = ((conflicts as any) || []).filter((c: any) => c.status === 'active').length;
  const resolvedConflicts = ((conflicts as any) || []).filter((c: any) => c.status === 'resolved').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="ml-64">
        <Header 
          title="Gestion des Conflits"
          subtitle={`${activeConflicts} conflits actifs • ${resolvedConflicts} résolus`}
        />

        <main className="p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Conflits Actifs</p>
                    <p className="text-2xl font-bold text-gray-900">{activeConflicts}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Résolus</p>
                    <p className="text-2xl font-bold text-gray-900">{resolvedConflicts}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <DoorOpen className="w-6 h-6 text-red-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Doubles Réservations</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {((conflicts as any) || []).filter((c: any) => c.type === 'room_double_booking' && c.status === 'active').length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Users className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Surcharges</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {((conflicts as any) || []).filter((c: any) => c.type === 'teacher_overload' && c.status === 'active').length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Liste des Conflits</CardTitle>
                <div className="flex items-center space-x-3">
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filtrer par statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Tous les statuts</SelectItem>
                      <SelectItem value="active">Actifs</SelectItem>
                      <SelectItem value="resolved">Résolus</SelectItem>
                      <SelectItem value="ignored">Ignorés</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filtrer par type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Tous les types</SelectItem>
                      <SelectItem value="room_double_booking">Double réservation</SelectItem>
                      <SelectItem value="teacher_overload">Surcharge enseignant</SelectItem>
                      <SelectItem value="schedule_overlap">Chevauchement</SelectItem>
                      <SelectItem value="teacher_unavailable">Indisponibilité</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <div className="relative">
                    <Input
                      placeholder="Rechercher..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">Chargement...</div>
              ) : filteredConflicts.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun conflit trouvé</h3>
                  <p className="text-gray-500">
                    {((conflicts as any) || []).length === 0 
                      ? "Aucun conflit détecté dans le système" 
                      : "Aucun conflit ne correspond aux filtres sélectionnés"}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredConflicts.map((conflict: any) => {
                    const priority = getPriorityLevel(conflict.type);
                    return (
                      <div 
                        key={conflict.id} 
                        className={`border rounded-lg p-4 ${getConflictTypeColor(conflict.type)}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3 flex-1">
                            <div className="mt-1">
                              {getConflictTypeIcon(conflict.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="text-sm font-semibold text-gray-900">
                                  {getConflictTypeLabel(conflict.type)}
                                </h3>
                                <Badge variant={getStatusColor(conflict.status)}>
                                  {getStatusLabel(conflict.status)}
                                </Badge>
                                <span className={`text-xs font-medium ${priority.color}`}>
                                  Priorité {priority.level}
                                </span>
                              </div>
                              <p className="text-sm text-gray-700 mb-2">
                                {conflict.description}
                              </p>
                              <div className="flex items-center text-xs text-gray-500 space-x-4">
                                <span>
                                  Détecté le {new Date(conflict.detectedAt).toLocaleDateString('fr-FR')} à {new Date(conflict.detectedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {conflict.scheduleIds && (
                                  <span>
                                    {conflict.scheduleIds.length} planning(s) affecté(s)
                                  </span>
                                )}
                              </div>
                              {conflict.status === 'resolved' && conflict.resolution && (
                                <div className="mt-3 p-2 bg-green-50 rounded border border-green-200">
                                  <p className="text-xs font-medium text-green-800 mb-1">Résolution :</p>
                                  <p className="text-xs text-green-700">{conflict.resolution}</p>
                                  {conflict.resolvedAt && (
                                    <p className="text-xs text-green-600 mt-1">
                                      Résolu le {new Date(conflict.resolvedAt).toLocaleDateString('fr-FR')}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex space-x-2 ml-4">
                            {conflict.status === 'active' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleResolve(conflict)}
                                className="bg-institutional-600 hover:bg-institutional-700"
                              >
                                Résoudre
                              </Button>
                            )}
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Resolution Modal */}
      <Dialog open={showResolutionModal} onOpenChange={setShowResolutionModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Résoudre le Conflit</DialogTitle>
          </DialogHeader>
          
          {selectedConflict && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2 mb-1">
                  {getConflictTypeIcon(selectedConflict.type)}
                  <span className="font-medium text-sm">
                    {getConflictTypeLabel(selectedConflict.type)}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  {selectedConflict.description}
                </p>
              </div>
              
              <div>
                <Label htmlFor="resolution">Description de la résolution</Label>
                <Textarea
                  id="resolution"
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  placeholder="Décrivez comment ce conflit a été résolu..."
                  rows={4}
                  className="mt-1"
                />
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowResolutionModal(false)}>
                  Annuler
                </Button>
                <Button 
                  onClick={handleSubmitResolution}
                  disabled={!resolution.trim() || resolveConflictMutation.isPending}
                  className="bg-institutional-600 hover:bg-institutional-700"
                >
                  {resolveConflictMutation.isPending ? "Résolution..." : "Marquer comme résolu"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
