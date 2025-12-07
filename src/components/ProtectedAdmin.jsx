// src/components/ProtectedAdmin.jsx
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import { isAdmin } from "../utils/isAdmin";

export default function ProtectedAdmin({ children }) {
  const [allowed, setAllowed] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    async function check() {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) {
        navigate("/login");
        return;
      }

      try {
        const admin = await isAdmin(user.id);
        if (mounted) {
          setAllowed(admin);
          if (!admin) {
            navigate("/dashboard");
          }
        }
      } catch (err) {
        console.error("ProtectedAdmin check error:", err);
        if (mounted) {
          setAllowed(false);
          navigate("/dashboard");
        }
      }
    }

    check();
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (allowed === null) return <p>Verificando permissões...</p>;
  if (!allowed) return null;

  return children;
}
