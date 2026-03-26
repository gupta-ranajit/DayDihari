import React, { useState, useEffect, useMemo, useRef } from 'react';
import styled from 'styled-components';
import { getExpensesByUser, addExpense, deleteExpense } from '../api';

const Container = styled.div`
  width: min(1200px, calc(100% - 2.5rem));
  max-width: 100%;
  margin: 2.5rem auto;
  padding: 0 clamp(1rem, 3vw, 2rem);

  @media (max-width: 640px) {
    margin: 2rem auto;
    padding: 0 1rem;
  }

  @media (min-width: 1440px) {
    width: min(1400px, calc(100% - 3rem));
  }

  @media (min-width: 1680px) {
    width: min(1560px, calc(100% - 4rem));
  }
`;

const Grid = styled.div`
  display: grid;
  gap: clamp(1.25rem, 2vw, 1.9rem);

  @media (min-width: 1024px) {
    grid-template-columns: 1.05fr 0.95fr;
  }

  @media (min-width: 1280px) {
    grid-template-columns: minmax(520px, 1.1fr) minmax(460px, 0.9fr);
  }

  @media (min-width: 1440px) {
    grid-template-columns: minmax(560px, 1.1fr) minmax(500px, 0.9fr);
  }
`;

const Card = styled.div`
  background-color: var(--card);
  border-radius: 1rem;
  box-shadow: var(--shadow-soft);
  padding: 2.25rem;
  border: 1px solid var(--border);

  @media (max-width: 640px) {
    padding: 1.75rem;
  }
`;

const SplitCard = styled(Card)`
  display: grid;
  gap: 1.5rem;

  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
  
  @media (max-width: 640px) {
    gap: 1.25rem;
  }
`;

const ToastArea = styled.div`
  position: fixed;
  top: 88px;
  right: 18px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  z-index: 70;

  @media (max-width: 640px) {
    top: 72px;
    left: 0;
    right: 0;
    align-items: center;
    padding: 0 1rem;
  }
`;

const Toast = styled.div`
  min-width: 240px;
  max-width: 320px;
  background: rgba(99, 102, 241, 0.12);
  color: var(--text);
  border: 1px solid var(--primary);
  border-radius: 0.85rem;
  padding: 0.9rem 1rem;
  box-shadow: var(--shadow-soft);
  backdrop-filter: blur(8px);
  transition: opacity 0.25s ease, transform 0.25s ease;

  [data-theme='dark'] & {
    background: rgba(99, 102, 241, 0.2);
  }

  @media (max-width: 640px) {
    width: 100%;
  }
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 800;
  color: var(--text);
  margin-bottom: 2rem;
  letter-spacing: -0.025em;
  
  @media (max-width: 640px) {
    font-size: 1.75rem;
  }
`;

const SectionTitle = styled.h3`
  font-size: 1rem;
  font-weight: 700;
  color: var(--text);
  margin: 0 0 0.75rem;
`;

const InputContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  margin-bottom: 2rem;

  @media (min-width: 640px) {
    flex-direction: row;
    align-items: stretch;
  }
`;

const Input = styled.input`
  flex: 1;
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

  @media (max-width: 640px) {
    width: 100%;
  }
`;

const Button = styled.button`
  font-weight: 600;
  padding: 0.875rem 1.5rem;
  border-radius: 0.75rem;
  font-size: 1rem;
  cursor: pointer;
  border: none;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.4);
  }
`;

const PrimaryButton = styled(Button)`
  background-color: var(--primary);
  color: white;
  width: 100%;

  &:hover {
    background-color: var(--primary-strong);
    transform: translateY(-1px);
  }

  @media (min-width: 640px) {
    width: auto;
  }
`;

const ExpenseList = styled.ul`
  list-style: none;
  padding: 0;
  margin-top: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const BudgetBar = styled.div`
  width: 100%;
  height: 12px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  border-radius: 999px;
  overflow: hidden;
`;

const BudgetFill = styled.div`
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--primary-strong));
  width: ${(p) => Math.min(100, Math.max(0, p.$percent))}%;
  transition: width 0.3s ease;
`;

const BudgetMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--muted-2);
  font-size: 0.9rem;

  @media (max-width: 640px) {
    gap: 0.5rem;
    flex-wrap: wrap;
    align-items: flex-start;
  }
`;

const BudgetStatusRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin: 0.35rem 0 0.75rem;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const AlertBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  background: rgba(239, 68, 68, 0.12);
  color: var(--danger);
  border: 1px solid rgba(239, 68, 68, 0.3);
`;

const StatusText = styled.span`
  color: var(--muted-2);
  font-weight: 600;
`;

const HeatmapGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;

  @media (max-width: 900px) {
    grid-template-columns: repeat(auto-fit, minmax(48px, 1fr));
  }

  @media (max-width: 480px) {
    gap: 5px;
    grid-template-columns: repeat(auto-fit, minmax(42px, 1fr));
  }
`;

const HeatCell = styled.div`
  position: relative;
  width: 100%;
  padding-top: 100%;
  border-radius: 6px;
  background: ${(p) => p.$bg};
  border: 1px solid ${(p) => p.$border};
  transition: transform 0.1s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const HeatCellLabel = styled.span`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  color: var(--text);
  opacity: 0.8;
`;

const ExpenseItem = styled.li`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--card);
  padding: 1.25rem 1.5rem;
  border-radius: 0.75rem;
  border: 1px solid var(--border);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    border-color: #cbd5e1;
    box-shadow: var(--shadow-soft);
  }

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
`;

const ExpenseDescription = styled.span`
  font-weight: 600;
  color: var(--text);
  font-size: 1.125rem;

  @media (max-width: 640px) {
    font-size: 1rem;
  }
`;

const ExpenseAmount = styled.span`
  font-weight: 700;
  color: var(--text);
  font-size: 1.25rem;

   @media (max-width: 640px) {
    display: inline-block;
    margin-bottom: 0.25rem;
  }
`;

const DeleteButton = styled.button`
  margin-left: 1.5rem;
  background-color: #fef2f2;
  color: var(--danger);
  font-weight: 600;
  font-size: 0.875rem;
  padding: 0.6rem 1rem;
  border: 1px solid #fecaca;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    background-color: var(--danger);
    color: white;
    border-color: var(--danger);
  }

  @media (max-width: 640px) {
    margin-left: 0;
    width: 100%;
    text-align: center;
  }
`;

const SubTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 0.5rem;
`;

const MessageText = styled.p`
  text-align: center;
  color: var(--muted-2);
  font-size: 1.125rem;
  margin-top: 2rem;
  font-weight: 500;
`;

const STORAGE_KEY = 'guest_expenses';
const BUDGET_KEY = 'monthly_budget_map';

const ExpenseTracker = ({ user }) => {
  console.log("USER:", user);
  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [budgetInput, setBudgetInput] = useState('');
  const [budget, setBudget] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const isGuest = !user;
  const userKey = useMemo(() => (user ? `user_${user.id}` : 'guest'), [user]);

  const today = useMemo(() => new Date(), []);
  const monthKey = useMemo(() => {
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }, [today]);

  const daysInMonth = useMemo(() => {
    const year = today.getFullYear();
    const month = today.getMonth();
    return new Date(year, month + 1, 0).getDate();
  }, [today]);

  useEffect(() => {
    const fetchExpenses = async () => {
      if (!user) {
        const stored = localStorage.getItem(STORAGE_KEY);
        const parsed = stored ? JSON.parse(stored) : [];
        setExpenses(parsed);
        return;
      }
      try {
        const response = await getExpensesByUser(user?.id );
        const data = (response.data || []).map((e) => ({
          ...e,
          created_at: e.created_at || new Date().toISOString(),
        }));
        setExpenses(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchExpenses();
  }, [user]);

  useEffect(() => {
    const raw = localStorage.getItem(BUDGET_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const val = map?.[userKey]?.[monthKey];
    if (typeof val === 'number') {
      setBudget(val);
      setBudgetInput(val.toString());
    }
  }, [userKey, monthKey]);

  useEffect(() => {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }
    const message = isGuest
      ? 'Guest mode — data stays on this device only.'
      : 'Signed in — expenses sync to your account.';
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [isGuest]);

  const currentMonthTotal = useMemo(() => {
    const year = today.getFullYear();
    const month = today.getMonth();
    return expenses.reduce((sum, e) => {
      const d = e.created_at ? new Date(e.created_at) : today;
      if (d.getFullYear() === year && d.getMonth() === month) {
        return sum + (Number(e.amount) || 0);
      }
      return sum;
    }, 0);
  }, [expenses, today]);

  const dailyTotals = useMemo(() => {
    const totals = Array.from({ length: daysInMonth }, () => 0);
    const year = today.getFullYear();
    const month = today.getMonth();
    expenses.forEach((e) => {
      const d = e.created_at ? new Date(e.created_at) : today;
      if (d.getFullYear() === year && d.getMonth() === month) {
        const idx = d.getDate() - 1;
        totals[idx] += Number(e.amount) || 0;
      }
    });
    return totals;
  }, [expenses, daysInMonth, today]);

  const maxDaily = useMemo(() => Math.max(...dailyTotals, 0.1), [dailyTotals]);

  const handleAddExpense = async () => {
    if (!user) {
  alert("Please login first");
  return;
}
    if (description && amount) {
      try {
        const created_at = new Date().toISOString();
        if (isGuest) {
          const guestExpense = {
            id: Date.now(),
            description,
            amount: parseFloat(amount),
            created_at,
          };
          const next = [...expenses, guestExpense];
          setExpenses(next);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } else {
          const newExpense = {
            description,
            amount: parseFloat(amount),
            user_id: user?.id ,
            created_at,
          };
          const response = await addExpense({
  description,
  amount,
  user_id: user?.id   // 🔥 YE ADD KARNA HAI
});
          const payload = response.data?.created_at
            ? response.data
            : { ...response.data, created_at };
          setExpenses([...expenses, payload]);
        }
        setDescription('');
        setAmount('');
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      if (isGuest) {
        const next = expenses.filter((expense) => expense.id !== expenseId);
        setExpenses(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        await deleteExpense(expenseId);
        setExpenses(expenses.filter((expense) => expense.id !== expenseId));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSaveBudget = () => {
    const val = parseFloat(budgetInput);
    if (Number.isFinite(val) && val >= 0) {
      setBudget(val);
      const raw = localStorage.getItem(BUDGET_KEY);
      const map = raw ? JSON.parse(raw) : {};
      const userMap = map[userKey] || {};
      userMap[monthKey] = val;
      map[userKey] = userMap;
      localStorage.setItem(BUDGET_KEY, JSON.stringify(map));
    }
  };

  const budgetPercent = useMemo(() => {
    if (!budget || budget <= 0) return 0;
    return (currentMonthTotal / budget) * 100;
  }, [budget, currentMonthTotal]);

    const remainingBudget = useMemo(() => {
      if (!budget && budget !== 0) return null;
      return budget - currentMonthTotal;
    }, [budget, currentMonthTotal]);

  const heatColor = (v) => {
    if (v <= 0) return { bg: 'var(--input-bg)', border: 'var(--border)' };
    const ratio = Math.min(1, v / maxDaily);
    const alpha = 0.25 + ratio * 0.55;
    return {
      bg: `rgba(79, 70, 229, ${alpha})`,
      border: 'rgba(79, 70, 229, 0.6)',
    };
  };

  const daysArray = useMemo(() => Array.from({ length: daysInMonth }, (_, i) => i + 1), [daysInMonth]);

  return (
    <Container>
      <ToastArea>
        {toast && <Toast>{toast}</Toast>}
      </ToastArea>
      <Grid>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card>
            <Title>Expense Tracker</Title>
            <InputContainer>
              <Input
                type="text"
                placeholder="Expense Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <Input
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </InputContainer>
            <PrimaryButton onClick={handleAddExpense}>
              Add Expense
            </PrimaryButton>
          </Card>

          <SplitCard>
            <div>
              <SectionTitle>Budget Health</SectionTitle>
              <InputContainer style={{ marginBottom: '1rem', gap: '0.75rem' }}>
                <Input
                  type="number"
                  placeholder="Set budget for this month"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                />
                <PrimaryButton style={{ width: '160px' }} onClick={handleSaveBudget}>
                  Save Budget
                </PrimaryButton>
              </InputContainer>
              <BudgetStatusRow>
                <StatusText>
                  Current budget: {remainingBudget === null ? '—' : `${remainingBudget < 0 ? '-₹' : '₹'}${Math.abs(remainingBudget).toFixed(2)}`}
                </StatusText>
                {budget && remainingBudget < 0 && (
                  <AlertBadge>
                    ⚠ Over budget
                  </AlertBadge>
                )}
              </BudgetStatusRow>
              <BudgetMeta>
                <span>Spent this month</span>
                <span>
                  ₹{currentMonthTotal.toFixed(2)}
                  {budget ? ` / ₹${budget.toFixed(2)}` : ''}
                </span>
              </BudgetMeta>
              <BudgetBar>
                <BudgetFill $percent={budgetPercent} />
              </BudgetBar>
            </div>

            <div>
              <SectionTitle>This Month at a Glance</SectionTitle>
              <HeatmapGrid>
                {daysArray.map((day, idx) => {
                  const amt = dailyTotals[idx];
                  const { bg, border } = heatColor(amt);
                  return (
                    <HeatCell key={day} $bg={bg} $border={border} title={`Day ${day}: ₹${amt.toFixed(2)}`}>
                      <HeatCellLabel>{day}</HeatCellLabel>
                    </HeatCell>
                  );
                })}
              </HeatmapGrid>
              <BudgetMeta style={{ marginTop: '0.5rem' }}>
                <span>Daily intensity</span>
                <span style={{ color: 'var(--muted-2)' }}>Current month</span>
              </BudgetMeta>
            </div>
          </SplitCard>
        </div>

        <Card>
          <SubTitle>Your Expenses</SubTitle>
          {expenses.length === 0 ? (
            <MessageText>No expenses yet. Start adding some!</MessageText>
          ) : (
            <ExpenseList>
              {expenses.map((expense) => (
                <ExpenseItem key={expense.id}>
                  <ExpenseDescription>{expense.description}</ExpenseDescription>
                  <div>
                    <ExpenseAmount>₹{expense.amount.toFixed(2)}</ExpenseAmount>
                    <DeleteButton onClick={() => handleDeleteExpense(expense.id)}>
                      Delete
                    </DeleteButton>
                  </div>
                </ExpenseItem>
              ))}
            </ExpenseList>
          )}
        </Card>
      </Grid>
    </Container>
  );
};

export default ExpenseTracker;

