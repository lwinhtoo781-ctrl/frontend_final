import { useContext } from "react";
import UserContext from "../contexts/UserContext";

export default function RequireAuth({ children, roles = [] }) {
  const { user } = useContext(UserContext);

  if (!user) {
    return <p>Please login first.</p>;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return <p>403 Forbidden - You do not have permission.</p>;
  }

  return children;
}