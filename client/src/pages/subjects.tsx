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
import { Search, Filter, Edit, Trash2, BookOpen, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Subjects() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>("");
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    credits: "",
    hours: "",
    type: "",
    departmentId: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: subjects, isLoading } = useQuery({
    queryKey: ['/api/subjects', selectedDepartmentId ? { departmentId: selectedDepartmentId } : {}]
  });

  const { data: departments } = useQuery({
    queryKey: ['/api/departments']
  });

  const createSubjectMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/subjects', {
        ...data,
        credits: parseInt(data.credits),
        hours: parseInt(data.hours)
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Matière créée",
        description: "La matière a été ajoutée avec succès",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subjects'] });
      setShowCreateModal(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer la matière",
        variant: "destructive",
      });
    },
  });

  const filteredSubjects = ((subjects as any) || []).filter((subject: any) =>
    subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subject.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: "",
      code: "",
      credits: "",
      hours: "",
      type: "",
      departmentId: ""
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createSubjectMutation.mutate(formData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'cours':
        return 'bg-blue-100 text-blue-800';
      case 'td':
        return 'bg-green-100 text-green-800';
      case 'tp':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'cours':
        return 'Cours Magistral';
      case 'td':
        return 'Travaux Dirigés';
      case 'tp':
        return 'Travaux Pratiques';
      default:
        return type;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="ml-64">
        <Header 
          title="Gestion des Matières"
          subtitle={`${((subjects as any) || []).length} matières disponibles`}
        />

        <main className="p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Liste des Matières</CardTitle>
                <div className="flex items-center space-x-3">
                  <Select value={selectedDepartmentId} onValueChange={setSelectedDepartmentId}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filtrer par département" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Tous les départements</SelectItem>
                      {((departments as any) || []).map((department: any) => (
                        <SelectItem key={department.id} value={department.id}>
                          {department.name}
                        </SelectItem>
                      ))}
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
                        <BookOpen className="w-4 h-4 mr-2" />
                        Ajouter Matière
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle>Ajouter une Nouvelle Matière</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <Label htmlFor="name">Nom de la matière</Label>
                          <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="ex: Algorithmique et Structures de Données"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="code">Code matière</Label>
                          <Input
                            id="code"
                            value={formData.code}
                            onChange={(e) => handleChange('code', e.target.value)}
                            placeholder="ex: INFO301"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="credits">Crédits</Label>
                            <Input
                              id="credits"
                              type="number"
                              value={formData.credits}
                              onChange={(e) => handleChange('credits', e.target.value)}
                              min="1"
                              max="10"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="hours">Heures</Label>
                            <Input
                              id="hours"
                              type="number"
                              value={formData.hours}
                              onChange={(e) => handleChange('hours', e.target.value)}
                              min="1"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="type">Type</Label>
                            <Select value={formData.type} onValueChange={(value) => handleChange('type', value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="cours">Cours Magistral</SelectItem>
                                <SelectItem value="td">Travaux Dirigés</SelectItem>
                                <SelectItem value="tp">Travaux Pratiques</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="departmentId">Département</Label>
                          <Select value={formData.departmentId} onValueChange={(value) => handleChange('departmentId', value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner un département" />
                            </SelectTrigger>
                            <SelectContent>
                              {((departments as any) || []).map((department: any) => (
                                <SelectItem key={department.id} value={department.id}>
                                  {department.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex justify-end space-x-2 pt-4">
                          <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                            Annuler
                          </Button>
                          <Button 
                            type="submit" 
                            disabled={createSubjectMutation.isPending}
                            className="bg-institutional-600 hover:bg-institutional-700"
                          >
                            {createSubjectMutation.isPending ? "Création..." : "Ajouter"}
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
                      <TableHead>Code</TableHead>
                      <TableHead>Nom de la matière</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Crédits</TableHead>
                      <TableHead>Heures</TableHead>
                      <TableHead>Département</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubjects.map((subject: any) => (
                      <TableRow key={subject.id}>
                        <TableCell className="font-medium">{subject.code}</TableCell>
                        <TableCell>{subject.name}</TableCell>
                        <TableCell>
                          <Badge className={getTypeColor(subject.type)}>
                            {getTypeLabel(subject.type)}
                          </Badge>
                        </TableCell>
                        <TableCell>{subject.credits}</TableCell>
                        <TableCell>{subject.hours}h</TableCell>
                        <TableCell>{subject.departmentId}</TableCell>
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
