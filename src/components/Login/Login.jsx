import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StoreContext } from '../../context/StoreContext';
import { toast } from 'react-toastify';
import { login } from '../service/authService';
import AuthCard from '../common/AuthCard';
import AuthField from '../common/AuthField';
import { useFormState } from '../../hooks/useFormState';

const Login = () => {
  const { setToken, loadCartData } = useContext(StoreContext);
  const navigate = useNavigate();
  const { data, onChange } = useFormState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await login(data);
      if (response.status === 200) {
        setToken(response.data.token);
        localStorage.setItem('token', response.data.token);
        await loadCartData(response.data.token);
        toast.success('Welcome back!');
        navigate('/');
      }
    } catch (error) {
      const msg = error.response?.status === 401
        ? 'Incorrect email or password.'
        : 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      emoji="🍔"
      title="Welcome Back!"
      subtitle="Sign in to continue ordering"
      onSubmit={onSubmit}
      loading={loading}
      submitIcon="bi-box-arrow-in-right"
      submitLabel="Sign In"
      loadingLabel="Signing in..."
      footer={
        <>
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">Create one</Link>
        </>
      }
    >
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
        placeholder="Enter your password"
        name="password"
        value={data.password}
        onChange={onChange}
        required
      />
    </AuthCard>
  );
};

export default Login;
