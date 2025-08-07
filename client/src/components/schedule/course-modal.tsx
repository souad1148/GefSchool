import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface CourseModalProps {
  open: boolean;
  onClose: () => void;
}

const DAYS = [
  { value: '1', label: 'Lundi' },
  { value: '2', label: 'Mardi' },
  { value: '3', label: 'Mercredi' },
  { value: '4', label: 'Jeudi' },
  { value: '5', label: 'Vendredi' },
  { value: '6', label: 'Samedi' },
  { value: '7', label: 'Dimanche' },
];

export default function CourseModal({ open, onClose }: CourseModalProps) {
  const [formData, setFormData] = useState({
    subjectId: '',
    teacherId: '',
    groupId: '',
    roomId: '',
    dayOfWeek: '',
    startTime: '',
    endTime: '',
    startDate: '',
    endDate: '',
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: subjects } = useQuery({
    queryKey: ['/api/subjects'],
    enabled: open,
  });

  const { data: teachers } = useQuery({
    queryKey: ['/api/teachers'],
    enabled: open,
  });

  const { data: groups } = useQuery({
    queryKey: ['/api/groups'],
    enabled: open,
  });

  const { data: rooms } = useQuery({
    queryKey: ['/api/rooms'],
    enabled: open,
  });

  const createScheduleMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/schedules', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Cours créé",
        description: "Le cours a été ajouté avec succès au planning",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/schedules'] });
      onClose();
      resetForm();
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer le cours",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      subjectId: '',
      teacherId: '',
      groupId: '',
      roomId: '',
      dayOfWeek: '',
      startTime: '',
      endTime: '',
      startDate: '',
      endDate: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const scheduleData = {
      ...formData,
      dayOfWeek: parseInt(formData.dayOfWeek),
      startTime: `${formData.startTime}:00`,
      endTime: `${formData.endTime}:00`,
    };

    createScheduleMutation.mutate(scheduleData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Ajouter un Nouveau Cours</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="subjectId">Matière</Label>
            <Select value={formData.subjectId} onValueChange={(value) => handleChange('subjectId', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une matière" />
              </SelectTrigger>
              <SelectContent>
                {((subjects as any) || []).map((subject: any) => (
                  <SelectItem key={subject.id} value={subject.id}>
                    {subject.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="teacherId">Enseignant</Label>
            <Select value={formData.teacherId} onValueChange={(value) => handleChange('teacherId', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un enseignant" />
              </SelectTrigger>
              <SelectContent>
                {((teachers as any) || []).map((teacher: any) => (
                  <SelectItem key={teacher.id} value={teacher.id}>
                    {teacher.employeeId}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dayOfWeek">Jour</Label>
              <Select value={formData.dayOfWeek} onValueChange={(value) => handleChange('dayOfWeek', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Jour" />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((day) => (
                    <SelectItem key={day.value} value={day.value}>
                      {day.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="roomId">Salle</Label>
              <Select value={formData.roomId} onValueChange={(value) => handleChange('roomId', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Salle" />
                </SelectTrigger>
                <SelectContent>
                  {((rooms as any) || []).map((room: any) => (
                    <SelectItem key={room.id} value={room.id}>
                      {room.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startTime">Heure début</Label>
              <Input
                type="time"
                value={formData.startTime}
                onChange={(e) => handleChange('startTime', e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="endTime">Heure fin</Label>
              <Input
                type="time"
                value={formData.endTime}
                onChange={(e) => handleChange('endTime', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Date début</Label>
              <Input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="endDate">Date fin</Label>
              <Input
                type="date"
                value={formData.endDate}
                onChange={(e) => handleChange('endDate', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button 
              type="submit" 
              disabled={createScheduleMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {createScheduleMutation.isPending ? "Création..." : "Ajouter"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
