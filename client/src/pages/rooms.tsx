import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Search, Filter, Edit, Trash2, DoorOpen, Plus, Monitor, Wifi, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Rooms() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("");
  const [formData, setFormData] = useState({
    name: "",
    building: "",
    capacity: "",
    type: "",
    equipment: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rooms, isLoading } = useQuery({
    queryKey: ['/api/rooms']
  });

  const createRoomMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/rooms', {
        ...data,
        capacity: parseInt(data.capacity),
        equipment: data.equipment ? data.equipment.split(',').map((eq: string) => eq.trim()) : [],
        isActive: true
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Salle créée",
        description: "La salle a été ajoutée avec succès",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/rooms'] });
      setShowCreateModal(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer la salle",
        variant: "destructive",
      });
    },
  });

  const filteredRooms = ((rooms as any) || []).filter((room: any) => {
    const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.building?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !selectedType || room.type === selectedType;
    return matchesSearch && matchesType;
  });

  const resetForm = () => {
    setFormData({
      name: "",
      building: "",
      capacity: "",
      type: "",
      equipment: ""
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createRoomMutation.mutate(formData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'amphitheater':
        return 'bg-purple-100 text-purple-800';
      case 'classroom':
        return 'bg-blue-100 text-blue-800';
      case 'lab':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'amphitheater':
        return 'Amphithéâtre';
      case 'classroom':
        return 'Salle de Cours';
      case 'lab':
        return 'Laboratoire';
      default:
        return type;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'amphitheater':
        return <Users className="w-4 h-4" />;
      case 'classroom':
        return <DoorOpen className="w-4 h-4" />;
      case 'lab':
        return <Monitor className="w-4 h-4" />;
      default:
        return <DoorOpen className="w-4 h-4" />;
    }
  };

  const renderEquipment = (equipment: string[]) => {
    if (!equipment || equipment.length === 0) return "Aucun";
    
    return (
      <div className="flex flex-wrap gap-1">
        {equipment.slice(0, 3).map((eq, index) => (
          <Badge key={index} variant="outline" className="text-xs">
            {eq}
          </Badge>
        ))}
        {equipment.length > 3 && (
          <Badge variant="outline" className="text-xs">
            +{equipment.length - 3}
          </Badge>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="ml-64">
        <Header 
          title="Gestion des Salles"
          subtitle={`${((rooms as any) || []).filter((r: any) => r.isActive).length} salles disponibles`}
        />

        <main className="p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Liste des Salles</CardTitle>
                <div className="flex items-center space-x-3">
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filtrer par type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Tous les types</SelectItem>
                      <SelectItem value="amphitheater">Amphithéâtre</SelectItem>
                      <SelectItem value="classroom">Salle de Cours</SelectItem>
                      <SelectItem value="lab">Laboratoire</SelectItem>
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
                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    Filtrer
                  </Button>
                  <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                    <DialogTrigger asChild>
                      <Button className="bg-institutional-600 hover:bg-institutional-700">
                        <DoorOpen className="w-4 h-4 mr-2" />
                        Ajouter Salle
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle>Ajouter une Nouvelle Salle</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <Label htmlFor="name">Nom de la salle</Label>
                          <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="ex: A101, Amphi 1, Lab Info"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="building">Bâtiment</Label>
                          <Input
                            id="building"
                            value={formData.building}
                            onChange={(e) => handleChange('building', e.target.value)}
                            placeholder="ex: Bâtiment A, Centre de Recherche"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="capacity">Capacité</Label>
                            <Input
                              id="capacity"
                              type="number"
                              value={formData.capacity}
                              onChange={(e) => handleChange('capacity', e.target.value)}
                              min="1"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="type">Type</Label>
                            <Select value={formData.type} onValueChange={(value) => handleChange('type', value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Type de salle" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="amphitheater">Amphithéâtre</SelectItem>
                                <SelectItem value="classroom">Salle de Cours</SelectItem>
                                <SelectItem value="lab">Laboratoire</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="equipment">Équipements</Label>
                          <Textarea
                            id="equipment"
                            value={formData.equipment}
                            onChange={(e) => handleChange('equipment', e.target.value)}
                            placeholder="Séparez les équipements par des virgules (ex: Projecteur, WiFi, Tableau interactif)"
                            rows={3}
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Listez les équipements séparés par des virgules
                          </p>
                        </div>
                        <div className="flex justify-end space-x-2 pt-4">
                          <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                            Annuler
                          </Button>
                          <Button 
                            type="submit" 
                            disabled={createRoomMutation.isPending}
                            className="bg-institutional-600 hover:bg-institutional-700"
                          >
                            {createRoomMutation.isPending ? "Création..." : "Ajouter"}
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">Chargement...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Bâtiment</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Capacité</TableHead>
                      <TableHead>Équipements</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRooms.map((room: any) => (
                      <TableRow key={room.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(room.type)}
                            <span>{room.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{room.building || 'Non spécifié'}</TableCell>
                        <TableCell>
                          <Badge className={getTypeColor(room.type)}>
                            {getTypeLabel(room.type)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Users className="w-4 h-4 text-gray-500" />
                            <span>{room.capacity}</span>
                          </div>
                        </TableCell>
                        <TableCell>{renderEquipment(room.equipment)}</TableCell>
                        <TableCell>
                          <Badge variant={room.isActive ? "default" : "secondary"}>
                            {room.isActive ? "Disponible" : "Indisponible"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="icon">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="icon">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
