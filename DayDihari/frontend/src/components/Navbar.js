import React from 'react';
import styled from 'styled-components';
import ThemeToggle from './ThemeToggle';

const Nav = styled.nav`
  background-color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 40;

  [data-theme='dark'] & {
    background-color: rgba(17, 24, 39, 0.75);
  }
`;

const NavContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 4.5rem;

  @media (min-width: 1440px) {
    max-width: 1400px;
  }
`;

const Title = styled.div`
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text);
  letter-spacing: -0.025em;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Button = styled.button`
  font-weight: 700;
  padding: 0.7rem 1.35rem;
  border-radius: 0.9rem;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  font-size: 0.95rem;
  border: 1px solid transparent;

  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.3);
  }
`;

const LoginButton = styled(Button)`
  background: var(--card);
  color: var(--text);
  border-color: var(--border);

  &:hover {
    background: var(--input-bg);
    border-color: var(--primary);
    color: var(--text);
  }
`;

const SignupButton = styled(Button)`
  background: linear-gradient(135deg, var(--primary), var(--primary-strong));
  color: white;
  box-shadow: 0 10px 24px rgba(99, 102, 241, 0.24);
  margin-left: 0.35rem;

  &:hover {
    transform: translateY(-1px) scale(1.005);
    box-shadow: 0 12px 28px rgba(99, 102, 241, 0.27);
  }
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
`;

const Username = styled.span`
  font-weight: 500;
  color: var(--muted);
`;

const LogoutButton = styled(Button)`
  background-color: #fef2f2;
  color: var(--danger);
  border: 1px solid #fecaca;
  padding: 0.5rem 1rem;

  &:hover {
    background-color: var(--danger);
    color: white;
    border-color: var(--danger);
  }
`;

const Navbar = ({ openLogin, openSignup, user, onLogout, theme, onToggleTheme }) => {
  return (
    <Nav>
      <NavContainer>
        <Title>
          Expense Tracker
        </Title>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          {user ? (
            <UserInfo>
              <Username>Welcome, {user.username}!</Username>
              <LogoutButton onClick={onLogout}>
                Logout
              </LogoutButton>
            </UserInfo>
          ) : (
            <>
              <LoginButton onClick={openLogin}>
                Login
              </LoginButton>
              <SignupButton onClick={openSignup}>
                Sign Up
              </SignupButton>
            </>
          )}
        </div>
      </NavContainer>
    </Nav>
  );
};

export default Navbar;

