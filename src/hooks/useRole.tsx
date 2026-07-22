import { createContext, useContext, ReactNode } from 'react';

export type UserRole = 'director' | 'admin' | 'teacher';

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  isDirector: boolean;
  isAdmin: boolean;
  roleName: string;
  roleBadgeColor: string;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  // Always grant full unrestricted director access
  const role: UserRole = 'director';
  const setRole = () => {};
  const isDirector = true;
  const isAdmin = false;
  const roleName = 'Administrator';
  const roleBadgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

  return (
    <RoleContext.Provider
      value={{
        role,
        setRole,
        isDirector,
        isAdmin,
        roleName,
        roleBadgeColor,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}
