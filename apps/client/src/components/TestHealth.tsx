import { useEffect, useState } from "react";

interface HealthResponse {
  status: string
}

const TestHealth = () => {
  const [status, setStatus] = useState<string>("loading...");

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const response = await fetch("/api/health");
        const data: HealthResponse = await response.json();
        setStatus(data.status);
      } catch {
        setStatus("error");
      }
    };

    fetchHealth();
  }, [])
  
  return(
    <h2>
      Health: {status}
    </h2>
  )
}

export default TestHealth;
