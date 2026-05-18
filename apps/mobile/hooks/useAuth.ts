import { useEffect, useState } from "react";
import { db } from "@/lib/instant";

interface UseAuthReturn {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any | null;
}

/**
 * Auth state hook for the mobile app.
 * Subscribes to InstantDB auth and reports
 * whether the user is authenticated.
 */
export function useAuth(): UseAuthReturn {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any | null>(null);

  useEffect(() => {
    const unsubscribe = db.subscribeAuth((auth) => {
      if (auth.user) {
        setIsAuthenticated(true);
        setUser(auth.user);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { isAuthenticated, isLoading, user };
}
