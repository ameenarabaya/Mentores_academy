import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import StudentForm from '../components/students/StudentForm';
import studentService from '../services/student.service';
import coachService from '../services/coach.service';
import { useAuth } from '../context/AuthContext';
import type { Coach } from '../types';

const AddStudentPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCoaches = async () => {
      if (!isSuperAdmin) return;
      try {
        const res = await coachService.getAll();
        setCoaches(res || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load coaches list');
      }
    };
    fetchCoaches();
  }, [isSuperAdmin]);

  const handleSubmit = async (formData: any) => {
    try {
      setLoading(true);
      await studentService.create(formData);
      toast.success('Student added successfully');
      navigate('/students');
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Failed to add student');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }} className="animate-fade-in-up">
      <PageHeader
        title="Add Student"
        subtitle="Register a new student to the Academy system"
        backButton
      />
      <Box sx={{ mt: 3 }}>
        <StudentForm onSubmit={handleSubmit} loading={loading} coaches={coaches} />
      </Box>
    </Container>
  );
};

export default AddStudentPage;
