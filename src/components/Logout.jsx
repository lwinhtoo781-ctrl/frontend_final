import { useContext } from "react";
import UserContext from "../contexts/UserContext";

export default function Logout() {
  const { logout } = useContext(UserContext);

  return (
    <button className="danger" onClick={logout}>
      Logout
    </button>
  );
}