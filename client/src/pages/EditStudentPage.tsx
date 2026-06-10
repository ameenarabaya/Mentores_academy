import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import StudentForm from '../components/students/StudentForm';
import studentService from '../services/student.service';
import coachService from '../services/coach.service';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { Student, Coach } from '../types';

const EditStudentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const [student, setStudent] = useState<Student | null>(null);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loadingStudent, setLoadingStudent] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  useEffect(() => {
    const fetchStudentAndCoaches = async () => {
      if (!id) return;
      try {
        setLoadingStudent(true);
        const fetchedStudent = await studentService.getById(id);
        setStudent(fetchedStudent);

        if (isSuperAdmin) {
          const fetchedCoaches = await coachService.getAll();
          setCoaches(fetchedCoaches || []);
        }
      } catch (err: any) {
        console.error(err);
        toast.error(err?.response?.data?.message || 'Failed to load student details');
        navigate('/students');
      } finally {
        setLoadingStudent(false);
      }
    };

    fetchStudentAndCoaches();
  }, [id, isSuperAdmin, navigate]);

  const handleSubmit = async (formData: any) => {
    if (!id) return;
    try {
      setLoadingSubmit(true);
      await studentService.update(id, formData);
      toast.success('Student updated successfully');
      navigate(`/students/${id}`);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Failed to update student');
    } finally {
      setLoadingSubmit(false);
    }
  };

  if (loadingStudent) {
    return <LoadingSpinner fullPage />;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }} className="animate-fade-in-up">
      <PageHeader
        title="Edit Student"
        subtitle={student ? `Modify details for ${student.fullName}` : 'Modify student details'}
        backButton
      />
      <Box sx={{ mt: 3 }}>
        {student && (
          <StudentForm
            initialData={student}
            onSubmit={handleSubmit}
            loading={loadingSubmit}
            coaches={coaches}
          />
        )}
      </Box>
    </Container>
  );
};

export default EditStudentPage;
