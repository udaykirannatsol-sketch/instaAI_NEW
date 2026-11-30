import { useAuth as useAuthContext } from "../context/authcontext";

export default function useAuth() {
  return useAuthContext();
}