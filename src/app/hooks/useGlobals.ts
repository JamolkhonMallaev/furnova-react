import { createContext, useContext } from "react";
import { Customer } from "../../lib/types/member";

interface GlobalInterface {
  authMember: Customer | null;
  setAuthMember: (member: Customer | null) => void;
  orderBuilder: Date;
  setOrderBuilder: (input: Date) => void;
}

export const GlobalContext = createContext<GlobalInterface | undefined>(
  undefined,
);

export const useGlobals = () => {
  const context = useContext(GlobalContext);
  if (context === undefined) throw new Error("useGlobals withit Provider");
  return context;
};
