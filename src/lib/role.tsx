import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Role } from "@/lib/traceability";

const ROLE_KEY = "veritrace-role";

const RoleContext = createContext<{ role: Role; setRole: (r: Role) => void }>({
  role: "admin",
  setRole: () => {},
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>("admin");
  useEffect(() => {
    const saved = window.localStorage.getItem(ROLE_KEY);
    if (
      saved === "huilerie" ||
      saved === "exploitation" ||
      saved === "production" ||
      saved === "logistique"
    )
      setRoleState(saved);
  }, []);
  const setRole = (r: Role) => {
    setRoleState(r);
    window.localStorage.setItem(ROLE_KEY, r);
  };
  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
}

export const useRole = () => useContext(RoleContext);
