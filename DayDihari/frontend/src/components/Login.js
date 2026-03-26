import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { login } from '../api';

const ModalOverlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 1rem;
`;

const ModalContent = styled(motion.div)`
  background-color: var(--card);
  border-radius: 1rem;
  padding: 2.5rem 2rem;
  box-shadow: var(--shadow-strong);
  width: 100%;
  max-width: 24rem;
  border: 1px solid var(--border);
`;

const Title = styled.h2`
  font-size: 1.875rem;
  font-weight: 800;
  text-align: center;
  margin-bottom: 2rem;
  color: var(--text);
  letter-spacing: -0.025em;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.875rem 1rem;
  background-color: var(--input-bg);
  color: var(--text);
  border-radius: 0.75rem;
  border: 1px solid var(--input-border);
  font-size: 1rem;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &::placeholder {
    color: var(--muted-2);
  }

  &:focus {
    border-color: var(--primary);
    background-color: var(--card);
    outline: none;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
  }
`;

const Button = styled.button`
  width: 100%;
  font-weight: 700;
  padding: 0.95rem 1.15rem;
  border-radius: 0.9rem;
  cursor: pointer;
  border: 1px solid transparent;
  font-size: 1rem;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.35);
  }
`;

const PrimaryButton = styled(Button)`
  background: linear-gradient(135deg, var(--primary), var(--primary-strong));
  color: white;
  box-shadow: 0 12px 30px rgba(99, 102, 241, 0.25);

  &:hover {
    transform: translateY(-1px) scale(1.005);
    box-shadow: 0 14px 36px rgba(99, 102, 241, 0.28);
  }
`;

const SecondaryButton = styled(Button)`
  background: var(--input-bg);
  color: var(--text);
  border-color: var(--border);

  &:hover {
    background: var(--card);
    border-color: var(--primary);
    color: var(--text);
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1rem;
`;

const ErrorMessage = styled.p`
  color: var(--danger);
  font-size: 0.875rem;
  text-align: center;
  margin-top: 0.5rem;
  font-weight: 500;
`;

const SuccessMessage = styled.p`
  color: var(--success);
  font-size: 0.875rem;
  text-align: center;
  margin-top: 0.5rem;
  font-weight: 500;
`;

const Login = ({ isOpen, onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async () => {
    setError('');
    setSuccess('');
    try {
      const response = await login({ email, password });
      setSuccess(response.data.message);
      setTimeout(() => {
        onLoginSuccess(response.data.user);
        setEmail('');
        setPassword('');
        setError('');
        setSuccess('');
      }, 500);
    } catch (error) {
      setError(error.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <ModalOverlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <ModalContent
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            <Title>Welcome Back!</Title>
            <Form onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
              <Input
                id="email"
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                id="password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <ButtonContainer>
                <PrimaryButton type="submit">
                  Sign In
                </PrimaryButton>
                <SecondaryButton type="button" onClick={onClose}>
                  Cancel
                </SecondaryButton>
              </ButtonContainer>
              {error && <ErrorMessage>{error}</ErrorMessage>}
              {success && <SuccessMessage>{success}</SuccessMessage>}
            </Form>
          </ModalContent>
        </ModalOverlay>
      )}
    </AnimatePresence>
  );
};

export default Login;

