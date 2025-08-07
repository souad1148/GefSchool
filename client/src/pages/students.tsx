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
import { Search, Filter, Edit, Trash2, Plus, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Students() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    password: "",
    studentId: "",
    groupId: "",
    year: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: students, isLoading } = useQuery({
    queryKey: ['/api/students', selectedGroupId ? { groupId: selectedGroupId } : {}]
  });

  const { data: groups } = useQuery({
    queryKey: ['/api/groups']
  });

  const createStudentMutation = useMutation({
    mutationFn: async (data: any) => {
      // First create the user
      const userResponse = await apiRequest('POST', '/api/auth/register', {
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        password: data.password,
        role: 'student',
        isActive: true
      });
      const user = await userResponse.json();

      // Then create the student
      const studentResponse = await apiRequest('POST', '/api/students', {
        userId: user.user.id,
        studentId: data.studentId,
        groupId: data.groupId,
        year: parseInt(data.year),
        isActive: true
      });
      return studentResponse.json();
    },
    onSuccess: () => {
      toast({
        title: "Étudiant créé",
        description: "L'étudiant a été ajouté avec succès",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/students'] });
      setShowCreateModal(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer l'étudiant",
        variant: "destructive",
      });
    },
  });

  const filteredStudents = ((students as any) || []).filter((student: any) =>
    student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.userId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      username: "",
      email: "",
      firstName: "",
      lastName: "",
      password: "",
      studentId: "",
      groupId: "",
      year: ""
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createStudentMutation.mutate(formData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="ml-64">
        <Header 
          title="Gestion des Étudiants"
          subtitle={`${((students as any) || []).length} étudiants inscrits`}
        />

        <main className="p-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Liste des Étudiants</CardTitle>
                <div className="flex items-center space-x-3">
                  <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filtrer par groupe" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Tous les groupes</SelectItem>
                      {((groups as any) || []).map((group: any) => (
                        <SelectItem key={group.id} value={group.id}>
                          {group.name}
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
                        <UserPlus className="w-4 h-4 mr-2" />
                        Ajouter Étudiant
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle>Ajouter un Nouvel Étudiant</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="firstName">Prénom</Label>
                            <Input
                              id="firstName"
                              value={formData.firstName}
                              onChange={(e) => handleChange('firstName', e.target.value)}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="lastName">Nom</Label>
                            <Input
                              id="lastName"
                              value={formData.lastName}
                              onChange={(e) => handleChange('lastName', e.target.value)}
                              required
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="username">Nom d'utilisateur</Label>
                          <Input
                            id="username"
                            value={formData.username}
                            onChange={(e) => handleChange('username', e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="password">Mot de passe</Label>
                          <Input
                            id="password"
                            type="password"
                            value={formData.password}
                            onChange={(e) => handleChange('password', e.target.value)}
                            required
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="studentId">N° Étudiant</Label>
                            <Input
                              id="studentId"
                              value={formData.studentId}
                              onChange={(e) => handleChange('studentId', e.target.value)}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="year">Année</Label>
                            <Select value={formData.year} onValueChange={(value) => handleChange('year', value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Année" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">1ère année</SelectItem>
                                <SelectItem value="2">2ème année</SelectItem>
                                <SelectItem value="3">3ème année</SelectItem>
                                <SelectItem value="4">4ème année</SelectItem>
                                <SelectItem value="5">5ème année</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="groupId">Groupe</Label>
                          <Select value={formData.groupId} onValueChange={(value) => handleChange('groupId', value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner un groupe" />
                            </SelectTrigger>
                            <SelectContent>
                              {((groups as any) || []).map((group: any) => (
                                <SelectItem key={group.id} value={group.id}>
                                  {group.name}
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
                            disabled={createStudentMutation.isPending}
                            className="bg-institutional-600 hover:bg-institutional-700"
                          >
                            {createStudentMutation.isPending ? "Création..." : "Ajouter"}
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
                      <TableHead>N° Étudiant</TableHead>
                      <TableHead>Nom Complet</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Groupe</TableHead>
                      <TableHead>Année</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student: any) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.studentId}</TableCell>
                        <TableCell>{student.userId}</TableCell>
                        <TableCell>{student.userId}</TableCell>
                        <TableCell>{student.groupId}</TableCell>
                        <TableCell>{student.year}ème année</TableCell>
                        <TableCell>
                          <Badge variant={student.isActive ? "default" : "secondary"}>
                            {student.isActive ? "Actif" : "Inactif"}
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
