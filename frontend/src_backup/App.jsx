import { useEffect, useState } from "react";
import api from "./services/api";

function ConnectionTest() {
  const [status, setStatus] = useState("Checking connection...");

  useEffect(() => {
    api.get("/health")
      .then((response) => {
        setStatus(response.data.message);
      })
      .catch((error) => {
        setStatus("Connection failed: " + error.message);
      });
  }, []);

  return <h2>{status}</h2>;
}

export default ConnectionTest;