import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { registerUser } from '../service/authService';
import AuthCard from '../common/AuthCard';
import AuthField from '../common/AuthField';
import { useFormState } from '../../hooks/useFormState';

const Register = () => {
  const navigate = useNavigate();
  const { data, onChange } = useFormState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (data.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const response = await registerUser(data);
      if (response.status === 201) {
        toast.success('Account created! Please sign in.');
        navigate('/login');
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      emoji="🍕"
      title="Create Account"
      subtitle="Join us and start ordering today"
      onSubmit={onSubmit}
      loading={loading}
      submitIcon="bi-person-plus"
      submitLabel="Create Account"
      loadingLabel="Creating account..."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </>
      }
    >
      <AuthField
        label="Full Name"
        placeholder="John Doe"
        name="name"
        value={data.name}
        onChange={onChange}
        required
      />

      <AuthField
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        name="email"
        value={data.email}
        onChange={onChange}
        required
      />

      <AuthField
        label="Password"
        type="password"
        spacingClass="mb-4"
        placeholder="Min. 6 characters"
        name="password"
        value={data.password}
        onChange={onChange}
        required
        minLength={6}
        hint={
          data.password && data.password.length < 6 ? (
            <small className="text-danger">Password must be at least 6 characters</small>
          ) : null
        }
      />
    </AuthCard>
  );
};

export default Register;
